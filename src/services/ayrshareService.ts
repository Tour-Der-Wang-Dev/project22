import { apiStatusManager } from '../utils/apiStatus';

class AyrshareService {
  private apiKey: string;
  private baseUrl = 'https://app.ayrshare.com/api';

  constructor() {
    this.apiKey = import.meta.env.VITE_AYRSHARE_API_KEY || '';
    if (!this.apiKey) {
      console.warn('Ayrshare API key not found. Social media features will be limited.');
    }
  }

  private async makeRequest(endpoint: string, options: RequestInit = {}, allowGracefulFail: boolean = false) {
    const url = `${this.baseUrl}${endpoint}`;

    // Validate endpoint to prevent SSRF attacks
    if (!endpoint.startsWith('/')) {
      throw new Error('Invalid endpoint: must start with /');
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
          'X-Requested-With': 'XMLHttpRequest', // CSRF protection
          ...options.headers,
        },
      });

      if (!response.ok) {
        let errorMessage = `Ayrshare API error: ${response.status}`;

        // Provide more specific error messages
        switch (response.status) {
          case 401:
            errorMessage = 'Ayrshare API authentication failed - check your API key';
            break;
          case 403:
            errorMessage = 'Ayrshare API access forbidden - this feature may not be available in your plan';
            break;
          case 404:
            errorMessage = 'Ayrshare API endpoint not found - this feature may not be supported';
            break;
          case 429:
            errorMessage = 'Ayrshare API rate limit exceeded - please try again later';
            break;
          case 500:
            errorMessage = 'Ayrshare API server error - service temporarily unavailable';
            break;
          default:
            errorMessage = `Ayrshare API error: ${response.status} ${response.statusText}`;
        }

        const error = new Error(errorMessage);
        error.status = response.status;
        throw error;
      }

      return await response.json();
    } catch (error) {
      // For non-critical endpoints that can gracefully fail, return null instead of throwing
      if (allowGracefulFail && error instanceof Error) {
        const status = (error as any).status;
        if (status === 403 || status === 404 || status === 500) {
          console.warn('Ayrshare API request not available (graceful fail):', error.message);
          // Update API status for this endpoint
          apiStatusManager.updateAyrshareStatus(endpoint, false, error.message);
          return null;
        }
      }

      // Don't log as error for expected scenarios (403, 404)
      if (error instanceof Error && (error.message.includes('403') || error.message.includes('404'))) {
        console.warn('Ayrshare API request not available:', error.message);
      } else {
        console.error('Ayrshare API request failed:', error);
      }
      throw error;
    }
  }

  async publishPost(postData: {
    post: string;
    platforms: string[];
    mediaUrls?: string[];
    scheduleDate?: string;
  }) {
    const payload: any = {
      post: postData.post,
      platforms: postData.platforms,
    };

    if (postData.mediaUrls && postData.mediaUrls.length > 0) {
      payload.mediaUrls = postData.mediaUrls;
    }

    if (postData.scheduleDate) {
      payload.scheduleDate = postData.scheduleDate;
    }

    return this.makeRequest('/post', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getPostAnalytics(postId: string) {
    return this.makeRequest(`/analytics/post/${postId}`);
  }

  async getAccountAnalytics(platform?: string) {
    const endpoint = platform ? `/analytics/social?platform=${platform}` : '/analytics/social';
    return this.makeRequest(endpoint);
  }

  async getConnectedAccounts() {
    try {
      const response = await this.makeRequest('/profiles', {}, true);
      // If graceful fail returned null, return empty array
      return response || [];
    } catch (error: any) {
      console.warn('Ayrshare connected accounts not available:', error.message);
      // Return empty array instead of throwing - let the service handle fallback
      return [];
    }
  }

  async deletePost(postId: string) {
    return this.makeRequest(`/delete/${postId}`, {
      method: 'DELETE',
    });
  }

  async getPostHistory(limit = 50) {
    try {
      const response = await this.makeRequest(`/history?limit=${limit}`, {}, true);
      // If graceful fail returned null, return empty array
      return response || [];
    } catch (error: any) {
      console.warn('Ayrshare post history not available:', error.message);
      // Return empty array instead of throwing
      return [];
    }
  }

  async uploadMedia(file: File) {
    const formData = new FormData();
    formData.append('file', file);

    return this.makeRequest('/upload', {
      method: 'POST',
      body: formData,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
      },
    });
  }

  async getTrendingTopics(platform?: string) {
    // Note: This would depend on Ayrshare's actual trending topics endpoint
    // Many Ayrshare plans don't include trending topics, so we fallback to mock data
    const endpoint = platform ? `/trending?platform=${platform}` : '/trending';

    // If no API key, immediately return mock data
    if (!this.apiKey) {
      console.warn('Ayrshare API key not configured, using mock trending topics');
      return this.getMockTrendingTopics(platform);
    }

    try {
      // Use graceful fail for trending topics since it's a non-critical feature
      const response = await this.makeRequest(endpoint, {}, true);

      // If graceful fail returned null, use mock data
      if (response === null) {
        console.warn('Ayrshare trending topics not available in plan, using mock data');
        return this.getMockTrendingTopics(platform);
      }

      return response;
    } catch (error: any) {
      console.warn('Ayrshare trending topics not available, using mock data:', error.message);
      return this.getMockTrendingTopics(platform);
    }
  }

  private getMockTrendingTopics(platform?: string) {
    const mockTopics = [
      {
        keyword: 'AI Technology',
        platform: platform || 'twitter',
        volume: 15420,
        sentiment: 'positive',
        growth: 23.5,
        relatedHashtags: ['#AI', '#Technology', '#Innovation'],
      },
      {
        keyword: 'Remote Work',
        platform: platform || 'linkedin',
        volume: 8930,
        sentiment: 'neutral',
        growth: 12.3,
        relatedHashtags: ['#RemoteWork', '#WorkFromHome', '#Productivity'],
      },
      {
        keyword: 'Sustainability',
        platform: platform || 'instagram',
        volume: 12650,
        sentiment: 'positive',
        growth: 18.7,
        relatedHashtags: ['#Sustainability', '#EcoFriendly', '#GreenLiving'],
      },
      {
        keyword: 'Content Marketing',
        platform: platform || 'twitter',
        volume: 9840,
        sentiment: 'positive',
        growth: 15.2,
        relatedHashtags: ['#ContentMarketing', '#DigitalMarketing', '#SocialMedia'],
      },
      {
        keyword: 'Productivity Tools',
        platform: platform || 'linkedin',
        volume: 7320,
        sentiment: 'positive',
        growth: 28.4,
        relatedHashtags: ['#Productivity', '#Tools', '#Efficiency'],
      },
    ];

    return { trends: mockTopics };
  }
}

export const ayrshareService = new AyrshareService();
