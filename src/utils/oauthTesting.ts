import { supabase } from '../services/supabaseClient';
import { OAuthProvider } from '../services/authService';

export interface OAuthTestResult {
  provider: OAuthProvider;
  status: 'success' | 'error' | 'not_configured';
  message: string;
  details?: any;
  timestamp: string;
}

export interface OAuthProviderConfig {
  enabled: boolean;
  clientId?: string;
  configured: boolean;
}

export class OAuthTester {
  private testResults: OAuthTestResult[] = [];

  async testAllProviders(): Promise<OAuthTestResult[]> {
    const providers: OAuthProvider[] = ['google', 'github', 'facebook', 'linkedin_oidc', 'twitter'];
    const results: OAuthTestResult[] = [];

    for (const provider of providers) {
      const result = await this.testProvider(provider);
      results.push(result);
    }

    this.testResults = results;
    return results;
  }

  async testProvider(provider: OAuthProvider): Promise<OAuthTestResult> {
    const timestamp = new Date().toISOString();

    try {
      // Test 1: Check if provider is configured in Supabase
      const configStatus = await this.checkProviderConfiguration(provider);
      
      if (!configStatus.configured) {
        return {
          provider,
          status: 'not_configured',
          message: `${provider} is not configured in Supabase`,
          details: configStatus,
          timestamp,
        };
      }

      // Test 2: Test OAuth initialization (without actual redirect)
      const initStatus = await this.testOAuthInitialization(provider);
      
      if (!initStatus.success) {
        return {
          provider,
          status: 'error',
          message: `${provider} OAuth initialization failed: ${initStatus.error}`,
          details: initStatus,
          timestamp,
        };
      }

      return {
        provider,
        status: 'success',
        message: `${provider} OAuth is properly configured and ready`,
        details: { configStatus, initStatus },
        timestamp,
      };

    } catch (error) {
      return {
        provider,
        status: 'error',
        message: `${provider} test failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        details: { error },
        timestamp,
      };
    }
  }

  private async checkProviderConfiguration(provider: OAuthProvider): Promise<OAuthProviderConfig> {
    try {
      // Since we can't directly access Supabase admin APIs from client,
      // we'll test by attempting to get the OAuth URL
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/oauth-test`,
          skipBrowserRedirect: true, // Don't actually redirect, just test the configuration
        },
      });

      if (error) {
        // Check for specific configuration-related errors
        if (error.message.includes('Provider not enabled') || 
            error.message.includes('not configured')) {
          return {
            enabled: false,
            configured: false,
          };
        }
        
        // If we get a different error, the provider might be partially configured
        return {
          enabled: true,
          configured: false,
        };
      }

      // If we get data back, the provider is configured
      return {
        enabled: true,
        configured: true,
      };

    } catch (error) {
      return {
        enabled: false,
        configured: false,
      };
    }
  }

  private async testOAuthInitialization(provider: OAuthProvider): Promise<{ success: boolean; error?: string; url?: string }> {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/oauth-test`,
          skipBrowserRedirect: true,
        },
      });

      if (error) {
        return {
          success: false,
          error: error.message,
        };
      }

      return {
        success: true,
        url: data.url,
      };

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  getTestResults(): OAuthTestResult[] {
    return this.testResults;
  }

  getProviderStatus(provider: OAuthProvider): OAuthTestResult | undefined {
    return this.testResults.find(result => result.provider === provider);
  }

  generateReport(): string {
    if (this.testResults.length === 0) {
      return 'No OAuth tests have been run yet.';
    }

    let report = '# OAuth Provider Test Report\n\n';
    report += `**Generated:** ${new Date().toLocaleString()}\n\n`;

    const successCount = this.testResults.filter(r => r.status === 'success').length;
    const errorCount = this.testResults.filter(r => r.status === 'error').length;
    const notConfiguredCount = this.testResults.filter(r => r.status === 'not_configured').length;

    report += `## Summary\n\n`;
    report += `- ✅ **Working:** ${successCount}\n`;
    report += `- ❌ **Errors:** ${errorCount}\n`;
    report += `- ⚙️ **Not Configured:** ${notConfiguredCount}\n`;
    report += `- 📊 **Total:** ${this.testResults.length}\n\n`;

    report += `## Provider Details\n\n`;

    this.testResults.forEach(result => {
      const statusEmoji = {
        success: '✅',
        error: '❌',
        not_configured: '⚙️',
      };

      report += `### ${statusEmoji[result.status]} ${result.provider}\n\n`;
      report += `**Status:** ${result.status}\n\n`;
      report += `**Message:** ${result.message}\n\n`;
      
      if (result.details) {
        report += `**Details:** \`${JSON.stringify(result.details, null, 2)}\`\n\n`;
      }
      
      report += `**Tested:** ${new Date(result.timestamp).toLocaleString()}\n\n`;
      report += `---\n\n`;
    });

    return report;
  }
}

// Helper function to run a quick OAuth test
export async function quickOAuthTest(provider: OAuthProvider): Promise<boolean> {
  const tester = new OAuthTester();
  const result = await tester.testProvider(provider);
  return result.status === 'success';
}

// Helper function to check if any OAuth providers are configured
export async function checkOAuthStatus(): Promise<{
  configured: OAuthProvider[];
  working: OAuthProvider[];
  errors: OAuthProvider[];
}> {
  const tester = new OAuthTester();
  const results = await tester.testAllProviders();

  return {
    configured: results.filter(r => r.status !== 'not_configured').map(r => r.provider),
    working: results.filter(r => r.status === 'success').map(r => r.provider),
    errors: results.filter(r => r.status === 'error').map(r => r.provider),
  };
}
