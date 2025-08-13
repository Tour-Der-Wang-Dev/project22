import { supabase } from './supabaseClient';

export interface ContentIdea {
  id?: string;
  title: string;
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high';
  status: 'research' | 'outline' | 'draft' | 'review' | 'published';
  tags: string[];
  created_at?: string;
  updated_at?: string;
  user_id?: string;
}

export interface CalendarEvent {
  id?: string;
  title: string;
  description?: string;
  start_date: string;
  end_date?: string;
  type: 'content' | 'meeting' | 'deadline' | 'campaign';
  content_id?: string;
  created_at?: string;
  updated_at?: string;
  user_id?: string;
}

export interface ContentBrief {
  id?: string;
  title: string;
  objective: string;
  target_audience: string;
  key_messages: string[];
  content_type: string;
  deadline?: string;
  status: 'planning' | 'in_progress' | 'review' | 'approved';
  created_at?: string;
  updated_at?: string;
  user_id?: string;
}

class DatabaseService {
  // Content Ideas CRUD
  async createIdea(idea: Omit<ContentIdea, 'id' | 'created_at' | 'updated_at'>): Promise<ContentIdea | null> {
    try {
      const { data, error } = await supabase
        .from('content_ideas')
        .insert([idea])
        .select()
        .single();

      if (error) {
        console.error('Error creating idea:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Database error:', error);
      return null;
    }
  }

  async getIdeas(filters?: { category?: string; status?: string }): Promise<ContentIdea[]> {
    try {
      let query = supabase.from('content_ideas').select('*');

      if (filters?.category) {
        query = query.eq('category', filters.category);
      }
      if (filters?.status) {
        query = query.eq('status', filters.status);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching ideas:', error);
        return this.getMockIdeas(); // Fallback to mock data
      }

      return data || [];
    } catch (error) {
      console.error('Database error:', error);
      return this.getMockIdeas(); // Fallback to mock data
    }
  }

  async updateIdea(id: string, updates: Partial<ContentIdea>): Promise<ContentIdea | null> {
    try {
      const { data, error } = await supabase
        .from('content_ideas')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Error updating idea:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Database error:', error);
      return null;
    }
  }

  async deleteIdea(id: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('content_ideas')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting idea:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Database error:', error);
      return false;
    }
  }

  // Calendar Events CRUD
  async createEvent(event: Omit<CalendarEvent, 'id' | 'created_at' | 'updated_at'>): Promise<CalendarEvent | null> {
    try {
      const { data, error } = await supabase
        .from('calendar_events')
        .insert([event])
        .select()
        .single();

      if (error) {
        console.error('Error creating event:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Database error:', error);
      return null;
    }
  }

  async getEvents(startDate?: string, endDate?: string): Promise<CalendarEvent[]> {
    try {
      let query = supabase.from('calendar_events').select('*');

      if (startDate) {
        query = query.gte('start_date', startDate);
      }
      if (endDate) {
        query = query.lte('start_date', endDate);
      }

      const { data, error } = await query.order('start_date', { ascending: true });

      if (error) {
        console.error('Error fetching events:', error);
        return this.getMockEvents(); // Fallback to mock data
      }

      return data || [];
    } catch (error) {
      console.error('Database error:', error);
      return this.getMockEvents(); // Fallback to mock data
    }
  }

  async updateEvent(id: string, updates: Partial<CalendarEvent>): Promise<CalendarEvent | null> {
    try {
      const { data, error } = await supabase
        .from('calendar_events')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Error updating event:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Database error:', error);
      return null;
    }
  }

  async deleteEvent(id: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('calendar_events')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting event:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Database error:', error);
      return false;
    }
  }

  // Content Briefs CRUD
  async createBrief(brief: Omit<ContentBrief, 'id' | 'created_at' | 'updated_at'>): Promise<ContentBrief | null> {
    try {
      const { data, error } = await supabase
        .from('content_briefs')
        .insert([brief])
        .select()
        .single();

      if (error) {
        console.error('Error creating brief:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Database error:', error);
      return null;
    }
  }

  async getBriefs(): Promise<ContentBrief[]> {
    try {
      const { data, error } = await supabase
        .from('content_briefs')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching briefs:', error);
        return this.getMockBriefs(); // Fallback to mock data
      }

      return data || [];
    } catch (error) {
      console.error('Database error:', error);
      return this.getMockBriefs(); // Fallback to mock data
    }
  }

  // Mock data fallbacks
  private getMockIdeas(): ContentIdea[] {
    return [
      {
        id: '1',
        title: 'AI-Powered Content Strategy',
        description: 'Explore how AI can revolutionize content planning and execution',
        category: 'Technology',
        priority: 'high',
        status: 'research',
        tags: ['AI', 'Strategy', 'Innovation'],
        created_at: new Date().toISOString(),
      },
      {
        id: '2',
        title: 'Sustainable Marketing Practices',
        description: 'Guide to environmentally conscious marketing approaches',
        category: 'Marketing',
        priority: 'medium',
        status: 'outline',
        tags: ['Sustainability', 'Marketing', 'Environment'],
        created_at: new Date().toISOString(),
      },
      {
        id: '3',
        title: 'Remote Team Collaboration',
        description: 'Best practices for distributed team productivity',
        category: 'Productivity',
        priority: 'medium',
        status: 'draft',
        tags: ['Remote Work', 'Teams', 'Productivity'],
        created_at: new Date().toISOString(),
      }
    ];
  }

  private getMockEvents(): CalendarEvent[] {
    const today = new Date();
    return [
      {
        id: '1',
        title: 'Content Strategy Meeting',
        description: 'Review Q1 content calendar and strategy',
        start_date: new Date(today.getTime() + 24 * 60 * 60 * 1000).toISOString(),
        type: 'meeting',
        created_at: new Date().toISOString(),
      },
      {
        id: '2',
        title: 'Blog Post: AI in Marketing',
        description: 'Publish comprehensive guide on AI applications',
        start_date: new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        type: 'content',
        created_at: new Date().toISOString(),
      },
      {
        id: '3',
        title: 'Social Media Campaign Launch',
        description: 'Launch sustainability campaign across platforms',
        start_date: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        type: 'campaign',
        created_at: new Date().toISOString(),
      }
    ];
  }

  private getMockBriefs(): ContentBrief[] {
    return [
      {
        id: '1',
        title: 'Q1 Marketing Campaign',
        objective: 'Increase brand awareness and lead generation',
        target_audience: 'B2B marketing professionals',
        key_messages: ['Innovation', 'Efficiency', 'ROI'],
        content_type: 'Multi-channel campaign',
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'planning',
        created_at: new Date().toISOString(),
      }
    ];
  }

  // Database health check
  async testConnection(): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('content_ideas')
        .select('count', { count: 'exact', head: true });

      if (error) {
        console.warn('Database connection test failed:', error.message);
        return false;
      }

      console.log('Database connection successful');
      return true;
    } catch (error) {
      console.warn('Database connection error:', error);
      return false;
    }
  }
}

export const databaseService = new DatabaseService();
