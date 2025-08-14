# 🔐 Google OAuth Setup Guide

## Step 1: Configure Google OAuth in Supabase Dashboard

### **Extracted OAuth Credentials:**

From your `client_secret_1006207237989-mh5mb08s398uhmi3c2nmstoorr4s0l8k.apps.googleusercontent.com.json`:

```json
{
  "client_id": "1006207237989-mh5mb08s398uhmi3c2nmstoorr4s0l8k.apps.googleusercontent.com",
  "client_secret": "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",
  "project_id": "turnkey-thought-454405-b4"
}
```

### **Supabase Configuration Steps:**

1. **Open Supabase Dashboard**
   - Go to: https://app.supabase.com/project/ljtuzwiokiupxnqxlkxk
   - Navigate to: **Authentication** > **Providers**

2. **Enable Google Provider**
   - Find **Google** in the provider list
   - Toggle **Enable sign in with Google** to ON

3. **Add OAuth Credentials**
   ```
   Client ID: 1006207237989-mh5mb08s398uhmi3c2nmstoorr4s0l8k.apps.googleusercontent.com
   Client Secret: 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
   ```

4. **Configure Redirect URLs**
   - The redirect URL should be: `https://ljtuzwiokiupxnqxlkxk.supabase.co/auth/v1/callback`
   - This is already configured in your Google OAuth app

5. **Save Configuration**
   - Click **Save** to apply the settings

## Step 2: Update Application OAuth Configuration

The OAuth URLs are already correctly configured in your Google app:

### **Authorized Redirect URIs:**
- ✅ `https://ljtuzwiokiupxnqxlkxk.supabase.co/auth/v1/callback` (Production)
- ✅ `https://localhost:5173/auth/v1/callback` (Development)

### **Authorized JavaScript Origins:**
- ✅ `https://localhost:5173` (Development)
- ✅ `https://ljtuzwiokiupxnqxlkxk.supabase.co` (Production)

## Step 3: Test Google OAuth Flow

### **Testing Process:**

1. **Access Your App**
   - Go to your development app (localhost:5174)
   - Navigate to Sign In page

2. **Test Google Sign In**
   - Click **Sign in with Google** button
   - Should redirect to Google authentication
   - After approval, redirects back to your app

3. **Verify User Creation**
   - Check Supabase Dashboard > Authentication > Users
   - New Google users should appear automatically
   - User profiles should be created with Google data

## Step 4: Verify OAuth Integration

### **Check Application Integration:**

Your app already has Google OAuth configured in:

**`src/components/auth/OAuthButtons.tsx`**
- Google OAuth button component ready
- Proper styling and branding

**`src/config/oauthConfig.ts`**
- OAuth configuration management
- Automatic URL detection

**`src/services/authService.ts`**
- OAuth flow handling
- User profile creation for OAuth users

### **OAuth Flow Overview:**

```
User clicks "Sign in with Google"
        ↓
App calls authService.signInWithOAuth('google')
        ↓
Redirects to Google OAuth consent screen
        ↓
User approves permissions
        ↓
Google redirects to Supabase callback URL
        ↓
Supabase handles OAuth and creates session
        ↓
App receives authenticated user
        ↓
authService creates/updates user profile
        ↓
User is signed in and redirected to dashboard
```

## Step 5: OAuth Button Configuration

Your app includes the OAuth buttons in the sign-in form:

```typescript
// In AuthPages.tsx, the OAuthButtons component renders:
<OAuthButtons />

// Which includes:
- Google Sign In button
- GitHub Sign In button (if configured)
- Facebook Sign In button (if configured)
- LinkedIn Sign In button (if configured)
- Twitter Sign In button (if configured)
```

## ✅ OAuth Setup Checklist

- [ ] Google OAuth enabled in Supabase Dashboard
- [ ] Client ID and Secret configured
- [ ] Redirect URLs verified
- [ ] Test Google sign-in flow
- [ ] Verify user creation in Supabase
- [ ] Check user profile data population

## 🔧 Troubleshooting

### **Common Issues:**

**1. "Invalid redirect URI"**
- Verify redirect URI exactly matches: `https://ljtuzwiokiupxnqxlkxk.supabase.co/auth/v1/callback`

**2. "OAuth consent screen not configured"**
- Go to Google Cloud Console > OAuth consent screen
- Configure app information and scopes

**3. "Client ID mismatch"**
- Double-check Client ID in Supabase matches Google OAuth app

**4. "User profile not created"**
- Check `handleOAuthUserProfile` function in authService.ts
- Verify user_profiles table has correct permissions

### **Development vs Production**

**Development (localhost:5174):**
- Uses development redirect URI
- Same OAuth app works for both environments

**Production (when deployed):**
- Update JavaScript origins to your production domain
- Verify production redirect URI is configured

## 🎉 Google OAuth Ready!

Once configured, users can:
- ✅ Sign in with their Google accounts
- ✅ Skip manual registration process
- ✅ Auto-populate profile with Google data
- ✅ Seamless authentication experience

Your CSM Smart Connect platform now supports enterprise-grade Google authentication! 🚀
