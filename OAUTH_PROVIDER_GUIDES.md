# OAuth Provider Setup Guides

Detailed step-by-step instructions for configuring each OAuth provider with your CSM Smart Connect application.

## 📋 Quick Setup Checklist

Before starting, gather these details:
- **Application URL**: `${window.location.origin}` (your current deployment)
- **Supabase Callback URL**: `https://your-project-id.supabase.co/auth/v1/callback`
- **Application Name**: "CSM Smart Connect"

---

## 🔵 Google OAuth Setup

### Step 1: Create Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click **Select Project** → **New Project**
3. Enter project name: "CSM Smart Connect"
4. Click **Create**

### Step 2: Enable Google+ API
1. In the Google Cloud Console, go to **APIs & Services** → **Library**
2. Search for "Google+ API"
3. Click on it and press **Enable**

### Step 3: Configure OAuth Consent Screen
1. Go to **APIs & Services** → **OAuth consent screen**
2. Choose **External** user type → **Create**
3. Fill in required information:
   - **App name**: CSM Smart Connect
   - **User support email**: [your email]
   - **App logo**: [optional]
   - **App domain**: [your domain]
   - **Developer contact information**: [your email]
4. Click **Save and Continue** through all steps

### Step 4: Create OAuth Credentials
1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth 2.0 Client IDs**
3. Choose **Web application**
4. Configure settings:
   - **Name**: CSM Smart Connect Web Client
   - **Authorized JavaScript origins**: 
     ```
     https://your-domain.com
     http://localhost:5173  (for development)
     ```
   - **Authorized redirect URIs**:
     ```
     https://your-project-id.supabase.co/auth/v1/callback
     ```
5. Click **Create**
6. **Copy the Client ID and Client Secret**

### Step 5: Configure in Supabase
1. Go to your [Supabase Dashboard](https://app.supabase.com/)
2. Select your project
3. Go to **Authentication** → **Providers**
4. Find **Google** and toggle it **ON**
5. Enter your **Client ID** and **Client Secret**
6. Click **Save**

---

## ⚫ GitHub OAuth Setup

### Step 1: Create GitHub OAuth App
1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Click **New OAuth App**
3. Fill in the application details:
   - **Application name**: CSM Smart Connect
   - **Homepage URL**: `https://your-domain.com`
   - **Application description**: Content and social media management platform
   - **Authorization callback URL**: `https://your-project-id.supabase.co/auth/v1/callback`
4. Click **Register application**

### Step 2: Generate Client Secret
1. In your new OAuth app, click **Generate a new client secret**
2. **Copy the Client ID and Client Secret**

### Step 3: Configure in Supabase
1. Go to your [Supabase Dashboard](https://app.supabase.com/)
2. Select your project
3. Go to **Authentication** → **Providers**
4. Find **GitHub** and toggle it **ON**
5. Enter your **Client ID** and **Client Secret**
6. Click **Save**

---

## 🔵 Facebook OAuth Setup

### Step 1: Create Facebook App
1. Go to [Facebook for Developers](https://developers.facebook.com/)
2. Click **My Apps** → **Create App**
3. Choose **Consumer** → **Next**
4. Fill in app details:
   - **App name**: CSM Smart Connect
   - **Contact email**: [your email]
5. Click **Create App**

### Step 2: Add Facebook Login
1. In your app dashboard, click **Add Product**
2. Find **Facebook Login** and click **Set Up**
3. Choose **Web** platform
4. Skip the quickstart for now

### Step 3: Configure OAuth Settings
1. Go to **Facebook Login** → **Settings**
2. In **Valid OAuth Redirect URIs**, add:
   ```
   https://your-project-id.supabase.co/auth/v1/callback
   ```
3. Click **Save Changes**

### Step 4: Get App Credentials
1. Go to **Settings** → **Basic**
2. **Copy the App ID and App Secret**

### Step 5: Configure in Supabase
1. Go to your [Supabase Dashboard](https://app.supabase.com/)
2. Select your project
3. Go to **Authentication** → **Providers**
4. Find **Facebook** and toggle it **ON**
5. Enter your **App ID** as Client ID and **App Secret** as Client Secret
6. Click **Save**

---

## 🔗 LinkedIn OAuth Setup

### Step 1: Create LinkedIn App
1. Go to [LinkedIn Developer Portal](https://www.linkedin.com/developers/)
2. Click **Create App**
3. Fill in app information:
   - **App name**: CSM Smart Connect
   - **LinkedIn Page**: [your company page or personal profile]
   - **Privacy policy URL**: [your privacy policy]
   - **App logo**: [optional]
4. Click **Create app**

### Step 2: Request Sign In with LinkedIn
1. In your app dashboard, go to the **Products** tab
2. Find **Sign In with LinkedIn using OpenID Connect**
3. Click **Request access**
4. Wait for approval (usually instant)

### Step 3: Configure Redirect URLs
1. Go to the **Auth** tab
2. In **Authorized redirect URLs for your app**, add:
   ```
   https://your-project-id.supabase.co/auth/v1/callback
   ```
3. Click **Update**

### Step 4: Get App Credentials
1. In the **Auth** tab, find your **Client ID** and **Client Secret**
2. **Copy both values**

### Step 5: Configure in Supabase
1. Go to your [Supabase Dashboard](https://app.supabase.com/)
2. Select your project
3. Go to **Authentication** → **Providers**
4. Find **LinkedIn (OIDC)** and toggle it **ON**
5. Enter your **Client ID** and **Client Secret**
6. Click **Save**

---

## 🔵 Twitter/X OAuth Setup

### Step 1: Create Twitter Developer Account
1. Go to [Twitter Developer Portal](https://developer.twitter.com/)
2. Sign up for a developer account if you haven't already
3. Complete the application process

### Step 2: Create a Project and App
1. In the developer portal, click **Create Project**
2. Fill in project details:
   - **Project name**: CSM Smart Connect
   - **Use case**: Building a social media management tool
3. Create an app within the project:
   - **App name**: CSM Smart Connect
   - **App environment**: Production

### Step 3: Configure OAuth 2.0
1. In your app dashboard, go to **Settings**
2. Scroll to **User authentication settings**
3. Click **Set up**
4. Configure OAuth 2.0 settings:
   - **OAuth 2.0**: ON
   - **Request email from users**: ON
   - **Type of App**: Web App
   - **Callback URLs**: `https://your-project-id.supabase.co/auth/v1/callback`
   - **Website URL**: `https://your-domain.com`
5. Click **Save**

### Step 4: Get App Credentials
1. Go to **Keys and tokens** tab
2. **Copy the Client ID and Client Secret**

### Step 5: Configure in Supabase
1. Go to your [Supabase Dashboard](https://app.supabase.com/)
2. Select your project
3. Go to **Authentication** → **Providers**
4. Find **Twitter** and toggle it **ON**
5. Enter your **Client ID** and **Client Secret**
6. Click **Save**

---

## 🧪 Testing Your OAuth Setup

After configuring each provider:

1. **Use the OAuth Setup Dashboard**:
   - Visit `/oauth-setup` in your application
   - Run the automated tests for each provider
   - Check for any configuration issues

2. **Manual Testing**:
   - Go to your sign-in page
   - Click each OAuth provider button
   - Complete the OAuth flow
   - Verify you're signed in successfully

3. **Common Issues**:
   - **Invalid redirect URI**: Double-check your Supabase callback URL
   - **App not verified**: Some providers require app review for production
   - **Scope issues**: Ensure you're requesting appropriate permissions

---

## 🔧 Troubleshooting Common Issues

### Google OAuth Issues
- **Error: redirect_uri_mismatch**
  - Verify authorized redirect URIs in Google Cloud Console
  - Ensure no trailing slashes in URLs
  - Check that you're using the correct Supabase project URL

- **Error: access_denied**
  - Check OAuth consent screen configuration
  - Verify app is not restricted to specific users

### GitHub OAuth Issues
- **Error: The redirect_uri MUST match**
  - Verify callback URL in GitHub OAuth app settings
  - Ensure URL is exactly: `https://your-project.supabase.co/auth/v1/callback`

### Facebook OAuth Issues
- **Error: Can't Load URL**
  - Check Valid OAuth Redirect URIs in Facebook app settings
  - Ensure app is in development or live mode as appropriate

### LinkedIn OAuth Issues
- **Error: invalid_redirect_uri**
  - Verify redirect URLs in LinkedIn app auth settings
  - Check that Sign In with LinkedIn product is approved

### Twitter OAuth Issues
- **Error: Forbidden**
  - Ensure OAuth 2.0 is enabled in app settings
  - Verify callback URLs are configured correctly
  - Check that app has appropriate permissions

---

## 📊 Production Deployment Considerations

### Security Best Practices
1. **Use HTTPS**: All OAuth providers require HTTPS in production
2. **Validate domains**: Update provider apps with production domains
3. **Review permissions**: Only request necessary OAuth scopes
4. **Monitor usage**: Set up logging for OAuth flows

### Environment-Specific Configuration
1. **Development**: Use localhost URLs for testing
2. **Staging**: Use staging domain URLs
3. **Production**: Use production domain URLs
4. **Multiple environments**: Consider separate OAuth apps per environment

### Compliance and Privacy
1. **Privacy policies**: Ensure your privacy policy covers OAuth data usage
2. **Terms of service**: Update terms to cover third-party authentication
3. **Data retention**: Implement appropriate data retention policies
4. **User consent**: Clearly communicate what data you're accessing

---

## ✅ Setup Completion Checklist

For each provider, ensure:
- [ ] Provider app created and configured
- [ ] Client ID and Secret added to Supabase
- [ ] Callback URLs properly configured
- [ ] OAuth flow tested and working
- [ ] Error handling tested
- [ ] Production URLs updated (for deployment)

**Once all providers are configured, your users can sign in with their preferred social media accounts!**
