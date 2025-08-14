// OAuth Configuration for Current Deployment
export const OAUTH_CONFIG = {
  // Current deployment URL (automatically detected)
  baseUrl: window.location.origin,
  
  // Supabase OAuth redirect URL (replace with your actual Supabase project ID)
  supabaseCallbackUrl: 'https://your-project-id.supabase.co/auth/v1/callback',
  
  // Application callback URL for OAuth flows
  appCallbackUrl: `${window.location.origin}/auth/callback`,
  
  // Provider configurations
  providers: {
    google: {
      name: 'Google',
      scopes: 'openid email profile',
      additionalParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
    },
    github: {
      name: 'GitHub', 
      scopes: 'user:email',
      additionalParams: {},
    },
    facebook: {
      name: 'Facebook',
      scopes: 'email',
      additionalParams: {},
    },
    linkedin_oidc: {
      name: 'LinkedIn',
      scopes: 'openid profile email',
      additionalParams: {},
    },
    twitter: {
      name: 'Twitter',
      scopes: 'tweet.read users.read',
      additionalParams: {},
    },
  },
};

export function getOAuthRedirectUrl(): string {
  // Check if we have a custom Supabase URL from environment
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  
  if (supabaseUrl && !supabaseUrl.includes('placeholder') && !supabaseUrl.includes('your-project')) {
    return `${supabaseUrl}/auth/v1/callback`;
  }
  
  // Fallback to placeholder for documentation
  return OAUTH_CONFIG.supabaseCallbackUrl;
}

export function getCurrentDeploymentInfo() {
  return {
    origin: window.location.origin,
    hostname: window.location.hostname,
    protocol: window.location.protocol,
    isLocalhost: window.location.hostname === 'localhost',
    isHttps: window.location.protocol === 'https:',
    callbackUrl: OAUTH_CONFIG.appCallbackUrl,
    supabaseCallbackUrl: getOAuthRedirectUrl(),
  };
}

// OAuth URLs for provider app configuration
export function getProviderSetupUrls() {
  return {
    google: 'https://console.cloud.google.com/',
    github: 'https://github.com/settings/developers',
    facebook: 'https://developers.facebook.com/',
    linkedin: 'https://www.linkedin.com/developers/',
    twitter: 'https://developer.twitter.com/',
  };
}

// Generate configuration for each provider
export function generateProviderConfig(provider: string) {
  const info = getCurrentDeploymentInfo();
  const supabaseCallbackUrl = getOAuthRedirectUrl();
  
  const configs = {
    google: {
      name: 'CSM Smart Connect',
      authorizedOrigins: [info.origin],
      authorizedRedirectUris: [supabaseCallbackUrl],
      setupUrl: 'https://console.cloud.google.com/',
      steps: [
        'Create new project or select existing',
        'Enable Google+ API',
        'Configure OAuth consent screen',
        'Create OAuth 2.0 credentials',
        'Add authorized origins and redirect URIs',
      ],
    },
    github: {
      name: 'CSM Smart Connect',
      homepageUrl: info.origin,
      callbackUrl: supabaseCallbackUrl,
      setupUrl: 'https://github.com/settings/developers',
      steps: [
        'Create new OAuth App',
        'Set application name',
        'Set homepage URL',
        'Set authorization callback URL',
      ],
    },
    facebook: {
      name: 'CSM Smart Connect',
      redirectUris: [supabaseCallbackUrl],
      setupUrl: 'https://developers.facebook.com/',
      steps: [
        'Create new app',
        'Add Facebook Login product',
        'Configure OAuth redirect URIs',
        'Review app settings',
      ],
    },
    linkedin: {
      name: 'CSM Smart Connect',
      redirectUris: [supabaseCallbackUrl],
      setupUrl: 'https://www.linkedin.com/developers/',
      steps: [
        'Create new app',
        'Add Sign In with LinkedIn product',
        'Configure redirect URLs',
        'Request permissions',
      ],
    },
    twitter: {
      name: 'CSM Smart Connect',
      callbackUrls: [supabaseCallbackUrl],
      setupUrl: 'https://developer.twitter.com/',
      steps: [
        'Create new project and app',
        'Configure OAuth 2.0 settings',
        'Add callback URLs',
        'Enable required permissions',
      ],
    },
  };
  
  return configs[provider as keyof typeof configs];
}
