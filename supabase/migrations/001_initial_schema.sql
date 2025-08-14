-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- User profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  username TEXT UNIQUE,
  avatar_url TEXT,
  company TEXT,
  role TEXT DEFAULT 'user',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT username_length CHECK (char_length(username) >= 3),
  CONSTRAINT role_check CHECK (role IN ('user', 'admin', 'manager'))
);

-- Posts table for social media content
CREATE TABLE IF NOT EXISTS public.posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  platforms TEXT[] NOT NULL DEFAULT '{}',
  media_urls TEXT[] DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'draft',
  scheduled_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  ayrshare_id TEXT,
  analytics JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT posts_status_check CHECK (status IN ('draft', 'scheduled', 'published', 'failed')),
  CONSTRAINT posts_content_length CHECK (char_length(content) <= 5000),
  CONSTRAINT posts_platforms_not_empty CHECK (array_length(platforms, 1) > 0)
);

-- Social accounts table for connected platforms
CREATE TABLE IF NOT EXISTS public.social_accounts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  platform TEXT NOT NULL,
  account_id TEXT NOT NULL,
  username TEXT NOT NULL,
  access_token TEXT,
  refresh_token TEXT,
  profile_image TEXT,
  is_active BOOLEAN DEFAULT true,
  last_sync TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT social_accounts_platform_check CHECK (platform IN ('twitter', 'linkedin', 'instagram', 'facebook', 'youtube', 'tiktok')),
  UNIQUE(user_id, platform, account_id)
);

-- Content calendar events
CREATE TABLE IF NOT EXISTS public.calendar_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  event_date DATE NOT NULL,
  event_time TIME,
  type TEXT NOT NULL DEFAULT 'post',
  platforms TEXT[] DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'planned',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT calendar_events_type_check CHECK (type IN ('post', 'campaign', 'meeting', 'deadline', 'review')),
  CONSTRAINT calendar_events_status_check CHECK (status IN ('planned', 'in_progress', 'completed', 'cancelled'))
);

-- Content categories/pillars
CREATE TABLE IF NOT EXISTS public.content_pillars (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  color TEXT DEFAULT '#6B8CAE',
  target_percentage INTEGER DEFAULT 25,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT content_pillars_name_length CHECK (char_length(name) >= 2),
  CONSTRAINT content_pillars_percentage_range CHECK (target_percentage >= 0 AND target_percentage <= 100),
  UNIQUE(user_id, name)
);

-- Link posts to content pillars
CREATE TABLE IF NOT EXISTS public.post_pillars (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE NOT NULL,
  pillar_id UUID REFERENCES public.content_pillars(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(post_id, pillar_id)
);

-- Media assets library
CREATE TABLE IF NOT EXISTS public.media_assets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  filename TEXT NOT NULL,
  original_name TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  storage_path TEXT NOT NULL,
  public_url TEXT,
  alt_text TEXT,
  tags TEXT[] DEFAULT '{}',
  is_favorite BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT media_assets_file_size_check CHECK (file_size > 0),
  CONSTRAINT media_assets_file_type_check CHECK (file_type IN ('image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm'))
);

-- Collaboration features - team members
CREATE TABLE IF NOT EXISTS public.team_members (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  team_owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  member_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role TEXT NOT NULL DEFAULT 'viewer',
  permissions JSONB DEFAULT '{"can_view": true, "can_edit": false, "can_publish": false}',
  invited_at TIMESTAMPTZ DEFAULT NOW(),
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT team_members_role_check CHECK (role IN ('viewer', 'editor', 'manager', 'admin')),
  CONSTRAINT team_members_no_self_invite CHECK (team_owner_id != member_id),
  UNIQUE(team_owner_id, member_id)
);

-- Activity feed for collaboration
CREATE TABLE IF NOT EXISTS public.activity_feed (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  actor_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id UUID NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT activity_feed_action_check CHECK (action IN ('created', 'updated', 'deleted', 'published', 'scheduled', 'shared', 'commented')),
  CONSTRAINT activity_feed_resource_type_check CHECK (resource_type IN ('post', 'calendar_event', 'media_asset', 'content_pillar', 'team_member'))
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_posts_user_id ON public.posts(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_status ON public.posts(status);
CREATE INDEX IF NOT EXISTS idx_posts_scheduled_at ON public.posts(scheduled_at) WHERE scheduled_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON public.posts(created_at);

CREATE INDEX IF NOT EXISTS idx_social_accounts_user_id ON public.social_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_social_accounts_platform ON public.social_accounts(platform);
CREATE INDEX IF NOT EXISTS idx_social_accounts_is_active ON public.social_accounts(is_active);

CREATE INDEX IF NOT EXISTS idx_calendar_events_user_id ON public.calendar_events(user_id);
CREATE INDEX IF NOT EXISTS idx_calendar_events_event_date ON public.calendar_events(event_date);
CREATE INDEX IF NOT EXISTS idx_calendar_events_status ON public.calendar_events(status);

CREATE INDEX IF NOT EXISTS idx_content_pillars_user_id ON public.content_pillars(user_id);
CREATE INDEX IF NOT EXISTS idx_content_pillars_is_active ON public.content_pillars(is_active);

CREATE INDEX IF NOT EXISTS idx_media_assets_user_id ON public.media_assets(user_id);
CREATE INDEX IF NOT EXISTS idx_media_assets_file_type ON public.media_assets(file_type);
CREATE INDEX IF NOT EXISTS idx_media_assets_is_favorite ON public.media_assets(is_favorite);

CREATE INDEX IF NOT EXISTS idx_team_members_team_owner_id ON public.team_members(team_owner_id);
CREATE INDEX IF NOT EXISTS idx_team_members_member_id ON public.team_members(member_id);

CREATE INDEX IF NOT EXISTS idx_activity_feed_user_id ON public.activity_feed(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_feed_created_at ON public.activity_feed(created_at);

-- Enable Row Level Security on all tables
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_pillars ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_pillars ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_feed ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- User profiles: Users can only access their own profile
CREATE POLICY "Users can view their own profile" ON public.user_profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.user_profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile" ON public.user_profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Posts: Users can manage their own posts + team members can view based on permissions
CREATE POLICY "Users can manage their own posts" ON public.posts
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Team members can view posts" ON public.posts
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.team_members tm
      WHERE tm.team_owner_id = user_id
      AND tm.member_id = auth.uid()
      AND tm.accepted_at IS NOT NULL
    )
  );

-- Social accounts: Users can only access their own accounts
CREATE POLICY "Users can manage their own social accounts" ON public.social_accounts
  FOR ALL USING (auth.uid() = user_id);

-- Calendar events: Users can manage their own events + team access
CREATE POLICY "Users can manage their own calendar events" ON public.calendar_events
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Team members can view calendar events" ON public.calendar_events
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.team_members tm
      WHERE tm.team_owner_id = user_id
      AND tm.member_id = auth.uid()
      AND tm.accepted_at IS NOT NULL
    )
  );

-- Content pillars: Users can manage their own pillars + team access
CREATE POLICY "Users can manage their own content pillars" ON public.content_pillars
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Team members can view content pillars" ON public.content_pillars
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.team_members tm
      WHERE tm.team_owner_id = user_id
      AND tm.member_id = auth.uid()
      AND tm.accepted_at IS NOT NULL
    )
  );

-- Post pillars: Access through post access
CREATE POLICY "Post pillar access through post access" ON public.post_pillars
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.posts p
      WHERE p.id = post_id
      AND (p.user_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.team_members tm
        WHERE tm.team_owner_id = p.user_id
        AND tm.member_id = auth.uid()
        AND tm.accepted_at IS NOT NULL
      ))
    )
  );

-- Media assets: Users can manage their own assets + team access
CREATE POLICY "Users can manage their own media assets" ON public.media_assets
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Team members can view media assets" ON public.media_assets
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.team_members tm
      WHERE tm.team_owner_id = user_id
      AND tm.member_id = auth.uid()
      AND tm.accepted_at IS NOT NULL
    )
  );

-- Team members: Team owners can manage, members can view
CREATE POLICY "Team owners can manage team members" ON public.team_members
  FOR ALL USING (auth.uid() = team_owner_id);

CREATE POLICY "Members can view their team membership" ON public.team_members
  FOR SELECT USING (auth.uid() = member_id);

-- Activity feed: Users can view activities related to their content or teams
CREATE POLICY "Users can view relevant activity feed" ON public.activity_feed
  FOR SELECT USING (
    auth.uid() = user_id OR
    auth.uid() = actor_id OR
    EXISTS (
      SELECT 1 FROM public.team_members tm
      WHERE tm.team_owner_id = user_id
      AND tm.member_id = auth.uid()
      AND tm.accepted_at IS NOT NULL
    )
  );

CREATE POLICY "Users can create activity feed entries" ON public.activity_feed
  FOR INSERT WITH CHECK (auth.uid() = actor_id);

-- Functions for updated_at timestamps
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add updated_at triggers
CREATE TRIGGER handle_user_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_posts_updated_at
  BEFORE UPDATE ON public.posts
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_social_accounts_updated_at
  BEFORE UPDATE ON public.social_accounts
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_calendar_events_updated_at
  BEFORE UPDATE ON public.calendar_events
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_content_pillars_updated_at
  BEFORE UPDATE ON public.content_pillars
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_media_assets_updated_at
  BEFORE UPDATE ON public.media_assets
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_team_members_updated_at
  BEFORE UPDATE ON public.team_members
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Health check table (for connection testing)
CREATE TABLE IF NOT EXISTS public.health_check (
  id SERIAL PRIMARY KEY,
  status TEXT DEFAULT 'healthy',
  last_check TIMESTAMPTZ DEFAULT NOW()
);

-- Insert initial health check record
INSERT INTO public.health_check (status) VALUES ('healthy')
ON CONFLICT DO NOTHING;

-- Allow public read access to health check (for monitoring)
ALTER TABLE public.health_check ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read health check" ON public.health_check
  FOR SELECT USING (true);
