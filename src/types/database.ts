export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      user_profiles: {
        Row: {
          id: string
          full_name: string | null
          username: string | null
          avatar_url: string | null
          company: string | null
          role: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          username?: string | null
          avatar_url?: string | null
          company?: string | null
          role?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          username?: string | null
          avatar_url?: string | null
          company?: string | null
          role?: string
          created_at?: string
          updated_at?: string
        }
      }
      posts: {
        Row: {
          id: string
          user_id: string
          content: string
          platforms: string[]
          media_urls: string[]
          status: string
          scheduled_at: string | null
          published_at: string | null
          ayrshare_id: string | null
          analytics: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          content: string
          platforms: string[]
          media_urls?: string[]
          status?: string
          scheduled_at?: string | null
          published_at?: string | null
          ayrshare_id?: string | null
          analytics?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          content?: string
          platforms?: string[]
          media_urls?: string[]
          status?: string
          scheduled_at?: string | null
          published_at?: string | null
          ayrshare_id?: string | null
          analytics?: Json
          created_at?: string
          updated_at?: string
        }
      }
      social_accounts: {
        Row: {
          id: string
          user_id: string
          platform: string
          account_id: string
          username: string
          access_token: string | null
          refresh_token: string | null
          profile_image: string | null
          is_active: boolean
          last_sync: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          platform: string
          account_id: string
          username: string
          access_token?: string | null
          refresh_token?: string | null
          profile_image?: string | null
          is_active?: boolean
          last_sync?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          platform?: string
          account_id?: string
          username?: string
          access_token?: string | null
          refresh_token?: string | null
          profile_image?: string | null
          is_active?: boolean
          last_sync?: string
          created_at?: string
          updated_at?: string
        }
      }
      calendar_events: {
        Row: {
          id: string
          user_id: string
          post_id: string | null
          title: string
          description: string | null
          event_date: string
          event_time: string | null
          type: string
          platforms: string[]
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          post_id?: string | null
          title: string
          description?: string | null
          event_date: string
          event_time?: string | null
          type?: string
          platforms?: string[]
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          post_id?: string | null
          title?: string
          description?: string | null
          event_date?: string
          event_time?: string | null
          type?: string
          platforms?: string[]
          status?: string
          created_at?: string
          updated_at?: string
        }
      }
      content_pillars: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          color: string
          target_percentage: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          color?: string
          target_percentage?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          color?: string
          target_percentage?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      post_pillars: {
        Row: {
          id: string
          post_id: string
          pillar_id: string
          created_at: string
        }
        Insert: {
          id?: string
          post_id: string
          pillar_id: string
          created_at?: string
        }
        Update: {
          id?: string
          post_id?: string
          pillar_id?: string
          created_at?: string
        }
      }
      media_assets: {
        Row: {
          id: string
          user_id: string
          filename: string
          original_name: string
          file_type: string
          file_size: number
          storage_path: string
          public_url: string | null
          alt_text: string | null
          tags: string[]
          is_favorite: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          filename: string
          original_name: string
          file_type: string
          file_size: number
          storage_path: string
          public_url?: string | null
          alt_text?: string | null
          tags?: string[]
          is_favorite?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          filename?: string
          original_name?: string
          file_type?: string
          file_size?: number
          storage_path?: string
          public_url?: string | null
          alt_text?: string | null
          tags?: string[]
          is_favorite?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      team_members: {
        Row: {
          id: string
          team_owner_id: string
          member_id: string
          role: string
          permissions: Json
          invited_at: string
          accepted_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          team_owner_id: string
          member_id: string
          role?: string
          permissions?: Json
          invited_at?: string
          accepted_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          team_owner_id?: string
          member_id?: string
          role?: string
          permissions?: Json
          invited_at?: string
          accepted_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      activity_feed: {
        Row: {
          id: string
          user_id: string
          actor_id: string
          action: string
          resource_type: string
          resource_id: string
          metadata: Json
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          actor_id: string
          action: string
          resource_type: string
          resource_id: string
          metadata?: Json
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          actor_id?: string
          action?: string
          resource_type?: string
          resource_id?: string
          metadata?: Json
          created_at?: string
        }
      }
      health_check: {
        Row: {
          id: number
          status: string | null
          last_check: string
        }
        Insert: {
          id?: number
          status?: string | null
          last_check?: string
        }
        Update: {
          id?: number
          status?: string | null
          last_check?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
