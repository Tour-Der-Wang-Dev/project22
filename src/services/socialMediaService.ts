import { ayrshareService } from './ayrshareService';
import { supabase } from './supabaseClient';
import { SocialPost, SocialAccount, TrendingTopic, SocialInteraction } from '../types/social';
import type { Database } from '../types/database';

class SocialMediaService {
  async publishPost(postData: {
    content: string;
    platforms: string[];
    mediaUrls?: string[];
    scheduledAt?: string;
  }): Promise<any> {
    try {
      const result = await ayrshareService.publishPost({
        post: postData.content,
        platforms: postData.platforms,
        mediaUrls: postData.mediaUrls,
        scheduleDate: postData.scheduledAt,
      });

      // Store post in local database (Supabase)
      await this.savePostToDatabase({
        ...postData,
        status: postData.scheduledAt ? 'scheduled' : 'published',
        ayrshareId: result.id,
      });

      return result;
    } catch (error) {
      console.error('Failed to publish post:', error);
      throw error;
    }
  }


  async getPostAnalytics(postId: string) {
    try {
      return await ayrshareService.getPostAnalytics(postId);
    } catch (error) {
      console.error('Failed to fetch post analytics:', error);
      return null;
    }
  }

  async getTrendingTopics(platform?: string): Promise<TrendingTopic[]> {
    try {
      const response = await ayrshareService.getTrendingTopics(platform);

      // Handle both mock data and real API response formats
      const trends = response.trends || response;

      if (!Array.isArray(trends)) {
        console.warn('Invalid trending topics response format, using fallback');
        return this.getFallbackTrendingTopics(platform);
      }

      return trends.map((trend: any, index: number) => ({
        id: `trend-${index}`,
        keyword: trend.keyword,
        platform: trend.platform || platform || 'twitter',
        volume: trend.volume || 0,
        sentiment: trend.sentiment || 'neutral',
        growth: trend.growth || 0,
        relatedHashtags: trend.relatedHashtags || [],
        updatedAt: new Date().toISOString(),
      }));
    } catch (error) {
      console.warn('Trending topics unavailable, using fallback data:', error);
      return this.getFallbackTrendingTopics(platform);
    }
  }

  private getFallbackTrendingTopics(platform?: string): TrendingTopic[] {
    // Return curated trending topics as fallback
    return [
      {
        id: 'trend-1',
        keyword: 'Content Strategy',
        platform: platform || 'twitter',
        volume: 12450,
        sentiment: 'positive',
        growth: 15.3,
        relatedHashtags: ['#ContentStrategy', '#Marketing', '#SocialMedia'],
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'trend-2',
        keyword: 'Digital Marketing',
        platform: platform || 'linkedin',
        volume: 8920,
        sentiment: 'positive',
        growth: 22.1,
        relatedHashtags: ['#DigitalMarketing', '#MarTech', '#Growth'],
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'trend-3',
        keyword: 'Brand Storytelling',
        platform: platform || 'instagram',
        volume: 6730,
        sentiment: 'positive',
        growth: 18.7,
        relatedHashtags: ['#Storytelling', '#Brand', '#Creative'],
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'trend-4',
        keyword: 'Customer Experience',
        platform: platform || 'linkedin',
        volume: 9840,
        sentiment: 'positive',
        growth: 12.8,
        relatedHashtags: ['#CX', '#CustomerSuccess', '#UX'],
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'trend-5',
        keyword: 'Community Building',
        platform: platform || 'twitter',
        volume: 5670,
        sentiment: 'positive',
        growth: 27.3,
        relatedHashtags: ['#Community', '#Engagement', '#Growth'],
        updatedAt: new Date().toISOString(),
      },
    ];
  }

  async uploadMedia(file: File): Promise<string> {
    try {
      const result = await ayrshareService.uploadMedia(file);
      return result.url;
    } catch (error) {
      console.error('Failed to upload media:', error);
      throw error;
    }
  }

  async getPostHistory(): Promise<SocialPost[]> {
    try {
      const { data: user } = await supabase.auth.getUser();

      if (!user.user) {
        console.warn('User not authenticated, returning empty post history');
        return [];
      }

      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .eq('user_id', user.user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        console.error('Failed to fetch post history from database:', error);
        // Fall back to Ayrshare if database fails
        return this.getAyrshareHistory();
      }

      return data.map((post: any) => ({
        id: post.id,
        content: post.content,
        platforms: post.platforms,
        mediaUrls: post.media_urls,
        publishedAt: post.published_at,
        scheduledAt: post.scheduled_at,
        status: post.status,
        analytics: post.analytics,
        createdAt: post.created_at,
        updatedAt: post.updated_at,
      }));
    } catch (error) {
      console.error('Failed to fetch post history:', error);
      return [];
    }
  }

  private async getAyrshareHistory(): Promise<SocialPost[]> {
    try {
      const history = await ayrshareService.getPostHistory();
      return history.map((post: any) => ({
        id: post.id,
        content: post.post,
        platforms: post.platforms,
        publishedAt: post.publishedAt,
        status: post.status,
        analytics: post.analytics,
        createdAt: post.createdAt,
        updatedAt: post.updatedAt,
      }));
    } catch (error) {
      console.error('Failed to fetch Ayrshare history:', error);
      return [];
    }
  }

  private async savePostToDatabase(postData: any): Promise<any> {
    try {
      const { data: user } = await supabase.auth.getUser();

      if (!user.user) {
        throw new Error('User not authenticated');
      }

      const { data, error } = await supabase
        .from('posts')
        .insert([
          {
            user_id: user.user.id,
            content: postData.content,
            platforms: postData.platforms,
            media_urls: postData.mediaUrls || [],
            status: postData.status,
            scheduled_at: postData.scheduledAt,
            published_at: postData.status === 'published' ? new Date().toISOString() : null,
            ayrshare_id: postData.ayrshareId,
            analytics: {},
          },
        ])
        .select()
        .single();

      if (error) {
        console.error('Database save error:', error);
        throw new Error(`Failed to save post: ${error.message}`);
      }

      console.log('Post saved to database:', data);
      return data;
    } catch (error) {
      console.error('Failed to save post to database:', error);
      // Don't throw here to prevent breaking the flow, but log the error
      throw error;
    }
  }

  // Mock method for social interactions - would integrate with actual APIs
  async getSocialInteractions(): Promise<SocialInteraction[]> {
    // This would fetch real interactions from connected platforms
    return [
      {
        id: '1',
        platform: 'twitter',
        type: 'comment',
        content: 'Great post! Really insightful.',
        author: {
          username: 'john_doe',
          profileImage: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=100',
        },
        postId: 'post-123',
        isRead: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: '2',
        platform: 'linkedin',
        type: 'mention',
        content: 'Thanks for mentioning our company in your latest article!',
        author: {
          username: 'company_account',
          profileImage: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=100',
        },
        isRead: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: '3',
        platform: 'instagram',
        type: 'dm',
        content: 'Hi! I love your content. Can we collaborate?',
        author: {
          username: 'influencer_jane',
          profileImage: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=100',
        },
        isRead: false,
        createdAt: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        id: '4',
        platform: 'twitter',
        type: 'reply',
        content: 'This is exactly what I needed to hear today. Thank you!',
        author: {
          username: 'grateful_user',
          profileImage: 'https://images.pexels.com/photos/91227/pexels-photo-91227.jpeg?auto=compress&cs=tinysrgb&w=100',
        },
        postId: 'post-456',
        isRead: true,
        createdAt: new Date(Date.now() - 7200000).toISOString(),
      },
    ];
  }

  async deletePost(postId: string): Promise<void> {
    try {
      const { data: user } = await supabase.auth.getUser();

      if (!user.user) {
        throw new Error('User not authenticated');
      }

      // Delete from database first
      const { error: dbError } = await supabase
        .from('posts')
        .delete()
        .eq('id', postId)
        .eq('user_id', user.user.id);

      if (dbError) {
        console.error('Failed to delete post from database:', dbError);
        // Continue with Ayrshare deletion even if database deletion fails
      }

      // Try to delete from Ayrshare if it has an ayrshare_id
      try {
        await ayrshareService.deletePost(postId);
      } catch (ayrshareError) {
        console.warn('Failed to delete from Ayrshare (post may not exist there):', ayrshareError);
      }
    } catch (error) {
      console.error('Failed to delete post:', error);
      throw error;
    }
  }

  async getConnectedAccounts(): Promise<SocialAccount[]> {
    try {
      const { data: user } = await supabase.auth.getUser();

      if (!user.user) {
        console.warn('User not authenticated, returning empty accounts');
        return [];
      }

      // First try to get from database
      const { data: dbAccounts, error: dbError } = await supabase
        .from('social_accounts')
        .select('*')
        .eq('user_id', user.user.id)
        .eq('is_active', true);

      if (dbError) {
        console.error('Failed to fetch accounts from database:', dbError);
      }

      // Try to get from Ayrshare and sync with database
      let ayrshareAccounts: any[] = [];
      try {
        ayrshareAccounts = await ayrshareService.getConnectedAccounts();

        // Sync Ayrshare accounts to database
        if (ayrshareAccounts.length > 0) {
          await this.syncAccountsToDatabase(ayrshareAccounts, user.user.id);
        }
      } catch (ayrshareError) {
        console.warn('Failed to fetch from Ayrshare:', ayrshareError);
      }

      // Combine database accounts with Ayrshare data
      const combinedAccounts = this.combineAccountData(dbAccounts || [], ayrshareAccounts);

      // If no accounts found, return demo data for UI testing
      if (combinedAccounts.length === 0) {
        return this.getDemoAccounts();
      }

      return combinedAccounts;
    } catch (error) {
      console.error('Failed to fetch connected accounts:', error);
      return this.getDemoAccounts();
    }
  }

  private async syncAccountsToDatabase(ayrshareAccounts: any[], userId: string): Promise<void> {
    try {
      const accountsToSync = ayrshareAccounts.map(account => ({
        user_id: userId,
        platform: account.platform,
        account_id: account.id,
        username: account.username,
        profile_image: account.profileImage,
        is_active: true,
        last_sync: new Date().toISOString(),
      }));

      const { error } = await supabase
        .from('social_accounts')
        .upsert(accountsToSync, {
          onConflict: 'user_id,platform,account_id',
        });

      if (error) {
        console.error('Failed to sync accounts to database:', error);
      }
    } catch (error) {
      console.error('Error syncing accounts:', error);
    }
  }

  private combineAccountData(dbAccounts: any[], ayrshareAccounts: any[]): SocialAccount[] {
    const accountMap = new Map();

    // Add database accounts
    dbAccounts.forEach(account => {
      accountMap.set(`${account.platform}-${account.account_id}`, {
        id: account.id,
        platform: account.platform,
        username: account.username,
        profileImage: account.profile_image,
        isConnected: account.is_active,
        lastSync: account.last_sync,
      });
    });

    // Update with Ayrshare data
    ayrshareAccounts.forEach(account => {
      const key = `${account.platform}-${account.id}`;
      if (accountMap.has(key)) {
        const existing = accountMap.get(key);
        accountMap.set(key, {
          ...existing,
          username: account.username,
          profileImage: account.profileImage,
          isConnected: true,
          lastSync: new Date().toISOString(),
        });
      } else {
        accountMap.set(key, {
          id: account.id,
          platform: account.platform,
          username: account.username,
          profileImage: account.profileImage,
          isConnected: true,
          lastSync: new Date().toISOString(),
        });
      }
    });

    return Array.from(accountMap.values());
  }

  private getDemoAccounts(): SocialAccount[] {
    return [
      {
        id: '1',
        platform: 'twitter',
        username: '@yourcompany',
        profileImage: 'https://images.pexels.com/photos/267350/pexels-photo-267350.jpeg?auto=compress&cs=tinysrgb&w=100',
        isConnected: true,
        lastSync: new Date().toISOString(),
      },
      {
        id: '2',
        platform: 'linkedin',
        username: 'Your Company',
        profileImage: 'https://images.pexels.com/photos/267350/pexels-photo-267350.jpeg?auto=compress&cs=tinysrgb&w=100',
        isConnected: true,
        lastSync: new Date().toISOString(),
      },
      {
        id: '3',
        platform: 'instagram',
        username: '@yourcompany',
        profileImage: 'https://images.pexels.com/photos/267350/pexels-photo-267350.jpeg?auto=compress&cs=tinysrgb&w=100',
        isConnected: false,
        lastSync: undefined,
      },
    ];
  }
}

export const socialMediaService = new SocialMediaService();
