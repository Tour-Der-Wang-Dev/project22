# OAuth Social Media Login Setup Guide

This guide will help you configure OAuth providers (Google, GitHub, Facebook, LinkedIn, Twitter) for your Supabase project.

## 🔧 Prerequisites

1. Active Supabase project
2. OAuth provider accounts (Google, GitHub, etc.)
3. Access to your domain/deployment URL

## 📋 Provider Setup Instructions

### 1. Google OAuth Setup

#### Step 1: Create Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google+ API

#### Step 2: Configure OAuth Consent Screen
1. Go to **APIs & Services** → **OAuth consent screen**
2. Choose **External** user type
3. Fill in required information:
   - App name: "CSM Smart Connect"
   - User support email: your email
   - Developer contact email: your email

#### Step 3: Create OAuth Credentials
1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth 2.0 Client IDs**
3. Choose **Web application**
4. Configure:
   - Name: "CSM Smart Connect Web Client"
   - Authorized JavaScript origins: `https://your-domain.com`
   - Authorized redirect URIs: `https://your-project.supabase.co/auth/v1/callback`

#### Step 4: Configure in Supabase
1. Go to your Supabase dashboard
2. Navigate to **Authentication** → **Providers**
3. Enable **Google** provider
4. Enter your **Client ID** and **Client Secret**

### 2. GitHub OAuth Setup

#### Step 1: Create GitHub OAuth App
1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Click **New OAuth App**
3. Configure:
   - Application name: "CSM Smart Connect"
   - Homepage URL: `https://your-domain.com`
   - Authorization callback URL: `https://your-project.supabase.co/auth/v1/callback`

#### Step 2: Configure in Supabase
1. In Supabase dashboard → **Authentication** → **Providers**
2. Enable **GitHub** provider
3. Enter your **Client ID** and **Client Secret**

### 3. Facebook OAuth Setup

#### Step 1: Create Facebook App
1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Create a new app
3. Add **Facebook Login** product
4. Configure:
   - Valid OAuth Redirect URIs: `https://your-project.supabase.co/auth/v1/callback`

#### Step 2: Configure in Supabase
1. In Supabase dashboard → **Authentication** → **Providers**
2. Enable **Facebook** provider
3. Enter your **App ID** and **App Secret**

### 4. LinkedIn OAuth Setup

#### Step 1: Create LinkedIn App
1. Go to [LinkedIn Developer Portal](https://www.linkedin.com/developers/)
2. Create a new app
3. Add **Sign In with LinkedIn** product
4. Configure:
   - Redirect URLs: `https://your-project.supabase.co/auth/v1/callback`

#### Step 2: Configure in Supabase
1. In Supabase dashboard → **Authentication** → **Providers**
2. Enable **LinkedIn (OIDC)** provider
3. Enter your **Client ID** and **Client Secret**

### 5. Twitter/X OAuth Setup

#### Step 1: Create Twitter App
1. Go to [Twitter Developer Portal](https://developer.twitter.com/)
2. Create a new project and app
3. Configure OAuth 2.0:
   - Callback URLs: `https://your-project.supabase.co/auth/v1/callback`

#### Step 2: Configure in Supabase
1. In Supabase dashboard → **Authentication** → **Providers**
2. Enable **Twitter** provider
3. Enter your **Client ID** and **Client Secret**

## 🔧 Application Configuration

### Environment Variables

No additional environment variables needed! The OAuth configuration is handled entirely through your Supabase dashboard.

### Redirect URL Setup

All OAuth providers should use this redirect URL:
```
https://your-project-id.supabase.co/auth/v1/callback
```

Replace `your-project-id` with your actual Supabase project ID.

## 🧪 Testing OAuth Integration

### Local Development
1. Start your dev server: `npm run dev`
2. Navigate to `/auth/signin`
3. Click on any OAuth provider button
4. Complete the OAuth flow
5. You should be redirected back and signed in

### Production Deployment
1. Update all OAuth provider configurations with your production domain
2. Update redirect URLs to use your production domain
3. Test each provider thoroughly

## 🛡️ Security Best Practices

### Redirect URL Security
- Always use HTTPS in production
- Use exact redirect URLs (avoid wildcards)
- Validate redirect URLs in your OAuth provider settings

### Scopes and Permissions
- Request minimal necessary scopes
- Review permissions requested by each provider
- Inform users about data access

### User Data Handling
- Store minimal user data from OAuth providers
- Respect user privacy and data protection laws
- Implement proper data retention policies

## 🔍 Common Issues & Troubleshooting

### "Invalid Redirect URI" Error
- Verify redirect URL exactly matches in provider settings
- Check for trailing slashes, HTTP vs HTTPS
- Ensure URL is properly encoded

### "App Not Verified" Error (Google)
- Submit app for verification if needed
- Use test users during development
- Configure OAuth consent screen properly

### "Client Secret Mismatch" Error
- Verify Client ID and Secret are correct
- Check for extra spaces or characters
- Regenerate credentials if necessary

### OAuth Flow Stuck or Failing
- Check browser console for errors
- Verify Supabase project is properly configured
- Test with different browsers/incognito mode

## 📊 User Experience Considerations

### Loading States
- Show loading indicators during OAuth process
- Provide clear feedback to users
- Handle network timeouts gracefully

### Error Handling
- Display user-friendly error messages
- Provide fallback to email/password login
- Log errors for debugging

### Mobile Compatibility
- Test OAuth flows on mobile devices
- Ensure proper mobile app deep linking
- Consider mobile-specific OAuth flows

## 🚀 Advanced Configuration

### Custom OAuth Scopes
```typescript
// Request additional scopes (example for Google)
const { error } = await signInWithOAuth('google', {
  scopes: 'openid email profile https://www.googleapis.com/auth/calendar.readonly'
});
```

### Custom Redirect Handling
```typescript
// Custom redirect after OAuth
const { error } = await signInWithOAuth('google', {
  redirectTo: `${window.location.origin}/dashboard?welcome=true`
});
```

### Provider-Specific Metadata
User metadata varies by provider:
- **Google**: `user_metadata.picture`, `user_metadata.email_verified`
- **GitHub**: `user_metadata.avatar_url`, `user_metadata.login`
- **Facebook**: `user_metadata.picture.data.url`
- **LinkedIn**: `user_metadata.picture`

## 📝 Next Steps

1. **Configure OAuth providers** in your Supabase dashboard
2. **Test each provider** thoroughly
3. **Update production settings** when deploying
4. **Monitor authentication metrics** in Supabase
5. **Consider additional providers** as needed

## 🆘 Support

If you encounter issues:
1. Check Supabase documentation
2. Review provider-specific OAuth documentation
3. Check Supabase dashboard logs
4. Test with different browsers/devices

---

**✅ OAuth Integration Complete!**

Your users can now sign in with Google, GitHub, Facebook, LinkedIn, and Twitter in addition to email/password authentication.
