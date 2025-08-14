# Environment Setup Guide
## CSM Smart Connect - Complete Configuration

### 🚀 Quick Start (Required Variables)

To get your application running, you **MUST** configure these essential variables:

#### 1. Supabase Configuration (REQUIRED)
```bash
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

**How to get these:**
1. Go to [Supabase Dashboard](https://app.supabase.com/)
2. Select your project
3. Go to Settings > API
4. Copy the URL and anon key

#### 2. Ayrshare Configuration (REQUIRED for Social Media)
```bash
VITE_AYRSHARE_API_KEY=your_ayrshare_api_key_here
```

**How to get this:**
1. Sign up at [Ayrshare](https://www.ayrshare.com/)
2. Go to your dashboard
3. Copy your API key

### 🔧 Step-by-Step Setup

#### Step 1: Copy the Environment File
```bash
# The .env file has been created for you with all necessary variables
# Just update the placeholder values with your actual credentials
```

#### Step 2: Configure Supabase
1. **Create/Access Supabase Project:**
   - Visit [supabase.com](https://supabase.com)
   - Create new project or select existing
   - Wait for database initialization

2. **Get Configuration Values:**
   - Go to Settings > API
   - Copy Project URL and anon/public key
   - Update `.env` file with these values

3. **Run Database Migration:**
   ```bash
   # Your database schema is already defined in supabase/migrations/
   # Apply it using Supabase CLI or dashboard
   ```

#### Step 3: Configure Ayrshare
1. **Create Ayrshare Account:**
   - Visit [ayrshare.com](https://www.ayrshare.com)
   - Sign up for account
   - Choose appropriate plan

2. **Get API Key:**
   - Access dashboard
   - Copy API key
   - Add to `.env` file

#### Step 4: OAuth Setup (Optional but Recommended)
The application includes comprehensive OAuth support. To enable:

1. **Access OAuth Setup Dashboard:**
   - Start your development server
   - Navigate to `/oauth-setup`
   - Follow the automated setup assistant

2. **Configure Providers in Supabase:**
   - Go to Supabase Dashboard > Authentication > Providers
   - Enable desired providers (Google, GitHub, Facebook, LinkedIn, Twitter)
   - Use the OAuth Setup Dashboard for provider-specific configuration

### 🎯 Environment Variable Reference

#### Core Application
- `VITE_APP_NAME`: Application display name
- `VITE_APP_ENV`: Environment (development/production)
- `VITE_APP_VERSION`: Application version

#### Feature Flags
Control which features are enabled:
- `VITE_ENABLE_OAUTH=true`: OAuth authentication
- `VITE_ENABLE_SOCIAL_MEDIA=true`: Social media integration
- `VITE_ENABLE_ANALYTICS=true`: Analytics dashboard
- `VITE_ENABLE_COLLABORATION=true`: Team collaboration features
- `VITE_ENABLE_AI_FEATURES=false`: AI-powered insights (requires Gemini)
- `VITE_ENABLE_PAYMENTS=false`: Payment processing (requires Stripe)

#### Development Settings
- `VITE_DEBUG_MODE=true`: Enable debug logging
- `VITE_LOG_LEVEL=info`: Logging level (debug/info/warn/error)
- `VITE_ENABLE_MOCK_DATA=false`: Use mock data instead of APIs

### 🔒 Security Best Practices

#### Environment Variables
- **Never commit `.env` to version control**
- Use different `.env` files for different environments
- For production, use proper secret management

#### API Keys
- Keep API keys secure and rotate regularly
- Use environment-specific keys (dev/staging/prod)
- Monitor API usage and set up alerts

#### Supabase Security
- Enable Row Level Security (RLS) - already configured
- Review authentication policies regularly
- Use proper database permissions

### 🚀 Production Deployment

#### Environment Setup
1. **Create Production Environment Variables:**
   ```bash
   VITE_APP_ENV=production
   VITE_DEBUG_MODE=false
   VITE_LOG_LEVEL=error
   ```

2. **Configure Production URLs:**
   - Update OAuth redirect URLs in provider consoles
   - Set proper CORS origins
   - Configure production API endpoints

3. **Use Secure Environment Management:**
   - Use platform-specific environment variable management
   - Enable SSL/HTTPS
   - Set up monitoring and alerting

### 🛠 Troubleshooting

#### Common Issues

**Supabase Connection Errors:**
- Verify URL format: `https://project-id.supabase.co`
- Check anon key is correct and has proper permissions
- Ensure database is running and accessible

**Ayrshare API Errors:**
- Verify API key is valid and not expired
- Check account limits and usage
- Ensure proper permissions for social accounts

**OAuth Issues:**
- Use OAuth Setup Dashboard at `/oauth-setup`
- Verify redirect URLs match exactly
- Check provider app configuration

#### Testing Your Configuration
1. **Start Development Server:**
   ```bash
   npm run dev
   ```

2. **Check Application Health:**
   - Visit `/oauth-setup` for OAuth testing
   - Check browser console for errors
   - Verify all features load correctly

3. **Test Authentication:**
   - Try signing up/signing in
   - Test OAuth providers
   - Verify database operations

### 📞 Support Resources

- **OAuth Setup Dashboard:** `/oauth-setup` (automated configuration)
- **Implementation Status:** Check `OAUTH_IMPLEMENTATION_COMPLETE.md`
- **Production Checklist:** Review `OAUTH_PRODUCTION_CHECKLIST.md`
- **Provider Guides:** See `OAUTH_PROVIDER_GUIDES.md`

### 🎉 Next Steps

Once your environment is configured:
1. Start the development server: `npm run dev`
2. Visit the OAuth setup dashboard: `/oauth-setup`
3. Configure your preferred OAuth providers
4. Test all authentication flows
5. Begin using the application features

Your CSM Smart Connect application is now ready for development and testing!
