# 🗄️ Database Setup Guide

## Step 1: Apply Database Schema to Supabase

### **Quick Setup (Recommended)**

1. **Open Supabase Dashboard**
   - Go to: https://app.supabase.com/project/ljtuzwiokiupxnqxlkxk
   - Navigate to: **SQL Editor**

2. **Run Migration Script**
   - Copy the entire contents of `supabase/migrations/001_initial_schema.sql`
   - Paste into SQL Editor
   - Click **Run** to execute

### **What This Creates:**

**📊 Core Tables:**
- `user_profiles` - Extended user information
- `posts` - Social media content management
- `social_accounts` - Connected platform accounts
- `calendar_events` - Content scheduling
- `content_pillars` - Content categorization

**🤝 Collaboration:**
- `team_members` - Team access management
- `activity_feed` - Collaboration tracking

**📁 Asset Management:**
- `media_assets` - File and image library
- `post_pillars` - Content-pillar relationships

**🔒 Security Features:**
- Row Level Security (RLS) enabled on all tables
- Comprehensive access policies
- Team-based permissions

### **Verification Steps:**

After running the migration:

1. **Check Tables Created**
   - Go to: **Table Editor**
   - Verify all 9 tables are present
   - Check that RLS is enabled (green shield icons)

2. **Test Authentication**
   - Go to: **Authentication** > **Users**
   - Verify you can see user management interface

3. **Verify Policies**
   - Go to: **Authentication** > **Policies**
   - Check that RLS policies are active

## Step 2: Initial Data Setup (Optional)

### **Create Default Content Pillars**

Run this SQL to create starter content categories:

```sql
-- Insert default content pillars (run after creating your first user)
INSERT INTO public.content_pillars (user_id, name, description, color, target_percentage) VALUES
  ((SELECT id FROM auth.users LIMIT 1), 'Educational', 'How-to guides and industry insights', '#3B82F6', 30),
  ((SELECT id FROM auth.users LIMIT 1), 'Behind the Scenes', 'Company culture and team stories', '#10B981', 25),
  ((SELECT id FROM auth.users LIMIT 1), 'Product Updates', 'Feature announcements and news', '#8B5CF6', 20),
  ((SELECT id FROM auth.users LIMIT 1), 'Industry News', 'Trending topics and commentary', '#F59E0B', 25);
```

### **Test Health Check**

```sql
-- Verify database health
SELECT * FROM public.health_check;
```

## 🎯 Database Schema Overview

### **User Management**
```sql
user_profiles
├── id (UUID, references auth.users)
├── full_name, username, avatar_url
├── company, role
└── timestamps
```

### **Content Management**
```sql
posts
├── id, user_id, content, platforms[]
├── media_urls[], status, scheduled_at
├── ayrshare_id, analytics (JSONB)
└── timestamps

calendar_events
├── id, user_id, post_id (optional)
├── title, description, event_date/time
├── type, platforms[], status
└── timestamps
```

### **Social Integration**
```sql
social_accounts
├── id, user_id, platform, account_id
├── username, access_token, refresh_token
├── profile_image, is_active, last_sync
└── timestamps
```

### **Organization**
```sql
content_pillars
├── id, user_id, name, description
├── color, target_percentage, is_active
└── timestamps

post_pillars (junction table)
├── post_id, pillar_id
└── created_at
```

### **Team Collaboration**
```sql
team_members
├── id, team_owner_id, member_id
├── role, permissions (JSONB)
├── invited_at, accepted_at
└── timestamps

activity_feed
├── id, user_id, actor_id
├── action, resource_type, resource_id
├── metadata (JSONB)
└── created_at
```

### **Asset Management**
```sql
media_assets
├── id, user_id, filename, original_name
├── file_type, file_size, storage_path
├── public_url, alt_text, tags[]
├── is_favorite
└── timestamps
```

## 🔐 Security Model

### **Row Level Security (RLS)**
- **Users** can only access their own data
- **Team members** can view shared content based on permissions
- **Admins** have full access to their team's data

### **Permission Levels**
- `viewer` - Read-only access
- `editor` - Can create and edit content
- `manager` - Can manage team members
- `admin` - Full access including settings

### **API Access**
- All database operations go through Supabase RLS
- No direct database access from frontend
- Secure API calls with JWT authentication

## ✅ Migration Complete Checklist

- [ ] SQL migration executed successfully
- [ ] All 9 tables created
- [ ] RLS policies active
- [ ] Health check table accessible
- [ ] User authentication working
- [ ] Ready for application testing

Your database is now fully configured for enterprise-grade CSM operations! 🚀
