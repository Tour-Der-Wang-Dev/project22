import React, { useState } from 'react';
import { getCurrentDeploymentInfo, generateProviderConfig, getProviderSetupUrls, getOAuthRedirectUrl } from '../../config/oauthConfig';
import { CheckCircle, ExternalLink, Copy, AlertCircle, Settings, Globe } from 'lucide-react';
import OAuthTestingComponent from './OAuthTester';

interface ProviderStatus {
  configured: boolean;
  tested: boolean;
  issues: string[];
}

export default function OAuthSetupDashboard() {
  const [activeProvider, setActiveProvider] = useState<string>('google');
  const [copied, setCopied] = useState<string>('');
  const [providerStatus, setProviderStatus] = useState<Record<string, ProviderStatus>>({
    google: { configured: false, tested: false, issues: [] },
    github: { configured: false, tested: false, issues: [] },
    facebook: { configured: false, tested: false, issues: [] },
    linkedin: { configured: false, tested: false, issues: [] },
    twitter: { configured: false, tested: false, issues: [] },
  });

  const deploymentInfo = getCurrentDeploymentInfo();
  const setupUrls = getProviderSetupUrls();
  const supabaseCallbackUrl = getOAuthRedirectUrl();

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(type);
      setTimeout(() => setCopied(''), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const providers = [
    { id: 'google', name: 'Google', color: 'text-blue-600', bg: 'bg-blue-50' },
    { id: 'github', name: 'GitHub', color: 'text-gray-800', bg: 'bg-gray-50' },
    { id: 'facebook', name: 'Facebook', color: 'text-blue-700', bg: 'bg-blue-50' },
    { id: 'linkedin', name: 'LinkedIn', color: 'text-blue-800', bg: 'bg-blue-50' },
    { id: 'twitter', name: 'Twitter', color: 'text-blue-500', bg: 'bg-blue-50' },
  ];

  const activeProviderConfig = generateProviderConfig(activeProvider);

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-soft p-6">
        <div className="flex items-center gap-3 mb-4">
          <Settings className="w-6 h-6 text-sage" />
          <h1 className="text-2xl font-bold text-sage">OAuth Provider Setup Dashboard</h1>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h3 className="font-medium text-gray-700">Current Deployment</h3>
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-warm-blue" />
              <span className="text-sm text-warm-neutral">{deploymentInfo.origin}</span>
              <button
                onClick={() => copyToClipboard(deploymentInfo.origin, 'origin')}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <Copy className="w-3 h-3" />
              </button>
              {copied === 'origin' && <span className="text-xs text-soft-emerald">Copied!</span>}
            </div>
          </div>
          
          <div className="space-y-2">
            <h3 className="font-medium text-gray-700">Supabase Callback URL</h3>
            <div className="flex items-center gap-2">
              <ExternalLink className="w-4 h-4 text-warm-blue" />
              <span className="text-sm text-warm-neutral truncate">{supabaseCallbackUrl}</span>
              <button
                onClick={() => copyToClipboard(supabaseCallbackUrl, 'callback')}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <Copy className="w-3 h-3" />
              </button>
              {copied === 'callback' && <span className="text-xs text-soft-emerald">Copied!</span>}
            </div>
          </div>
        </div>

        {deploymentInfo.isLocalhost && (
          <div className="mt-4 p-3 bg-warm-amber/10 rounded-lg">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-warm-amber" />
              <span className="text-sm text-warm-amber font-medium">
                Local Development Mode - Update URLs for production deployment
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Provider Selection */}
        <div className="bg-white rounded-xl shadow-soft p-6">
          <h2 className="text-lg font-semibold text-sage mb-4">OAuth Providers</h2>
          <div className="space-y-2">
            {providers.map((provider) => {
              const status = providerStatus[provider.id];
              return (
                <button
                  key={provider.id}
                  onClick={() => setActiveProvider(provider.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    activeProvider === provider.id
                      ? 'border-sage bg-sage/5'
                      : 'border-gray-200 hover:border-sage/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${provider.bg} ${provider.color}`}></div>
                      <span className="font-medium">{provider.name}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {status.configured && (
                        <CheckCircle className="w-4 h-4 text-soft-emerald" />
                      )}
                      {status.issues.length > 0 && (
                        <AlertCircle className="w-4 h-4 text-muted-rose" />
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Provider Configuration */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-soft p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-sage">
              {activeProviderConfig?.name} Configuration
            </h2>
            <a
              href={setupUrls[activeProvider as keyof typeof setupUrls]}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-sage text-white rounded-lg hover:bg-sage/90 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              Open {activeProviderConfig?.name} Console
            </a>
          </div>

          {/* Configuration Steps */}
          <div className="space-y-4">
            <div>
              <h3 className="font-medium text-gray-700 mb-2">Setup Steps</h3>
              <ol className="space-y-2">
                {activeProviderConfig?.steps.map((step, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-sage/10 text-sage rounded-full flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </span>
                    <span className="text-sm text-warm-neutral">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Configuration Values */}
            <div className="space-y-4">
              <h3 className="font-medium text-gray-700">Configuration Values</h3>
              
              {activeProvider === 'google' && (
                <div className="space-y-3">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Authorized JavaScript Origins
                    </label>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 text-sm bg-white p-2 rounded border">
                        {deploymentInfo.origin}
                      </code>
                      <button
                        onClick={() => copyToClipboard(deploymentInfo.origin, 'google-origin')}
                        className="p-2 hover:bg-gray-200 rounded"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Authorized Redirect URIs
                    </label>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 text-sm bg-white p-2 rounded border">
                        {supabaseCallbackUrl}
                      </code>
                      <button
                        onClick={() => copyToClipboard(supabaseCallbackUrl, 'google-redirect')}
                        className="p-2 hover:bg-gray-200 rounded"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeProvider === 'github' && (
                <div className="space-y-3">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Homepage URL
                    </label>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 text-sm bg-white p-2 rounded border">
                        {deploymentInfo.origin}
                      </code>
                      <button
                        onClick={() => copyToClipboard(deploymentInfo.origin, 'github-homepage')}
                        className="p-2 hover:bg-gray-200 rounded"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Authorization Callback URL
                    </label>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 text-sm bg-white p-2 rounded border">
                        {supabaseCallbackUrl}
                      </code>
                      <button
                        onClick={() => copyToClipboard(supabaseCallbackUrl, 'github-callback')}
                        className="p-2 hover:bg-gray-200 rounded"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {(activeProvider === 'facebook' || activeProvider === 'linkedin' || activeProvider === 'twitter') && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {activeProvider === 'facebook' && 'Valid OAuth Redirect URIs'}
                    {activeProvider === 'linkedin' && 'Redirect URLs'}
                    {activeProvider === 'twitter' && 'Callback URLs'}
                  </label>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 text-sm bg-white p-2 rounded border">
                      {supabaseCallbackUrl}
                    </code>
                    <button
                      onClick={() => copyToClipboard(supabaseCallbackUrl, `${activeProvider}-callback`)}
                      className="p-2 hover:bg-gray-200 rounded"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Next Steps */}
            <div className="mt-6 p-4 bg-soft-emerald/10 rounded-lg">
              <h4 className="font-medium text-soft-emerald mb-2">Next Steps</h4>
              <ol className="text-sm text-soft-emerald space-y-1">
                <li>1. Configure the provider app using the values above</li>
                <li>2. Copy the Client ID and Client Secret</li>
                <li>3. Add them to your Supabase Authentication settings</li>
                <li>4. Test the OAuth flow using the buttons on the sign-in page</li>
              </ol>
            </div>
          </div>
        </div>
      </div>

      {/* OAuth Testing Section */}
      <div className="bg-white rounded-xl shadow-soft p-6">
        <OAuthTestingComponent />
      </div>
    </div>
  );
}
