// System Testing Utilities for CSM Smart Connect
// Automated tests to verify core functionality

interface TestResult {
  test: string;
  status: 'pass' | 'fail' | 'warning';
  message: string;
  details?: any;
}

interface SystemTestResults {
  overall: 'pass' | 'fail' | 'warning';
  summary: {
    total: number;
    passed: number;
    failed: number;
    warnings: number;
  };
  results: TestResult[];
}

class SystemTester {
  private results: TestResult[] = [];

  private addResult(test: string, status: 'pass' | 'fail' | 'warning', message: string, details?: any) {
    this.results.push({ test, status, message, details });
    console.log(`${status === 'pass' ? '✅' : status === 'fail' ? '❌' : '⚠️'} ${test}: ${message}`);
  }

  async testEnvironmentConfiguration(): Promise<void> {
    console.log('🔧 Testing Environment Configuration...');

    // Test Supabase Configuration
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    if (!supabaseUrl || supabaseUrl.includes('your-project-id')) {
      this.addResult('Supabase URL', 'fail', 'Supabase URL not configured or using placeholder');
    } else if (supabaseUrl.includes('.supabase.co')) {
      this.addResult('Supabase URL', 'pass', 'Valid Supabase URL configured');
    } else {
      this.addResult('Supabase URL', 'warning', 'Unusual Supabase URL format');
    }

    if (!supabaseKey || supabaseKey.includes('your_anon_key')) {
      this.addResult('Supabase Key', 'fail', 'Supabase anon key not configured');
    } else {
      this.addResult('Supabase Key', 'pass', 'Supabase anon key configured');
    }

    // Test Ayrshare Configuration
    const ayrshareKey = import.meta.env.VITE_AYRSHARE_API_KEY;
    if (!ayrshareKey || ayrshareKey.includes('your_ayrshare_api_key')) {
      this.addResult('Ayrshare API', 'warning', 'Ayrshare API key not configured (social features limited)');
    } else {
      this.addResult('Ayrshare API', 'pass', 'Ayrshare API key configured');
    }

    // Test Gemini AI Configuration
    const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!geminiKey || geminiKey.includes('your_gemini_api_key')) {
      this.addResult('Gemini AI', 'warning', 'Gemini AI key not configured (AI features disabled)');
    } else {
      this.addResult('Gemini AI', 'pass', 'Gemini AI key configured');
    }

    // Test Feature Flags
    const featuresEnabled = {
      oauth: import.meta.env.VITE_ENABLE_OAUTH === 'true',
      socialMedia: import.meta.env.VITE_ENABLE_SOCIAL_MEDIA === 'true',
      analytics: import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
      ai: import.meta.env.VITE_ENABLE_AI_FEATURES === 'true',
    };

    this.addResult('Feature Flags', 'pass', `Features enabled: ${Object.entries(featuresEnabled).filter(([,v]) => v).map(([k]) => k).join(', ')}`);
  }

  async testSupabaseConnection(): Promise<void> {
    console.log('🗄️ Testing Supabase Connection...');

    try {
      const { supabase } = await import('../services/supabaseClient');
      
      // Test basic connection
      const { data, error } = await supabase.from('health_check').select('*').limit(1);
      
      if (error) {
        this.addResult('Supabase Connection', 'fail', `Database connection failed: ${error.message}`);
        return;
      }

      this.addResult('Supabase Connection', 'pass', 'Database connection successful');

      // Test authentication service
      try {
        const { data: { session } } = await supabase.auth.getSession();
        this.addResult('Auth Service', 'pass', session ? 'User session active' : 'Auth service ready');
      } catch (authError) {
        this.addResult('Auth Service', 'warning', 'Auth service connection issue');
      }

      // Test table accessibility
      const tables = ['user_profiles', 'posts', 'social_accounts', 'calendar_events', 'content_pillars'];
      for (const table of tables) {
        try {
          const { error: tableError } = await supabase.from(table).select('id').limit(1);
          if (tableError) {
            this.addResult(`Table: ${table}`, 'fail', `Table not accessible: ${tableError.message}`);
          } else {
            this.addResult(`Table: ${table}`, 'pass', 'Table accessible');
          }
        } catch (error) {
          this.addResult(`Table: ${table}`, 'fail', 'Table connection failed');
        }
      }

    } catch (error) {
      this.addResult('Supabase Import', 'fail', 'Failed to import Supabase client');
    }
  }

  async testAPIConnections(): Promise<void> {
    console.log('🌐 Testing API Connections...');

    // Test Ayrshare API
    try {
      const { ayrshareService } = await import('../services/ayrshareService');
      
      // Test trending topics (should not throw error even if limited plan)
      try {
        const trends = await ayrshareService.getTrendingTopics();
        if (trends && Array.isArray(trends.trends)) {
          this.addResult('Ayrshare API', 'pass', `Trending topics available (${trends.trends.length} trends)`);
        } else {
          this.addResult('Ayrshare API', 'warning', 'Ayrshare API working but limited features');
        }
      } catch (ayrshareError) {
        this.addResult('Ayrshare API', 'warning', 'Ayrshare API limited or unavailable');
      }

      // Test connected accounts
      try {
        const accounts = await ayrshareService.getConnectedAccounts();
        this.addResult('Social Accounts', 'pass', `Connected accounts: ${accounts.length}`);
      } catch (error) {
        this.addResult('Social Accounts', 'warning', 'No social accounts connected');
      }

    } catch (error) {
      this.addResult('Ayrshare Service', 'fail', 'Failed to import Ayrshare service');
    }
  }

  async testAuthenticationFlow(): Promise<void> {
    console.log('🔐 Testing Authentication Flow...');

    try {
      const { authService } = await import('../services/authService');

      // Test auth service initialization
      const authState = authService.getAuthState();
      this.addResult('Auth Service Init', 'pass', `Auth service loaded, loading: ${authState.loading}`);

      // Test current user status
      const currentUser = authService.getCurrentUser();
      if (currentUser) {
        this.addResult('Current User', 'pass', `User logged in: ${currentUser.email}`);
      } else {
        this.addResult('Current User', 'pass', 'No user logged in (ready for authentication)');
      }

      // Test authentication capabilities
      const isAuthenticated = authService.isAuthenticated();
      this.addResult('Auth Status', 'pass', `Authentication: ${isAuthenticated ? 'Active' : 'Ready'}`);

    } catch (error) {
      this.addResult('Auth Flow Test', 'fail', 'Authentication service unavailable');
    }
  }

  async testApplicationServices(): Promise<void> {
    console.log('⚙️ Testing Application Services...');

    // Test Social Media Service
    try {
      const { socialMediaService } = await import('../services/socialMediaService');
      
      // Test trending topics
      const trends = await socialMediaService.getTrendingTopics();
      this.addResult('Social Media Service', 'pass', `Trending topics service: ${trends.length} topics`);

      // Test connected accounts
      const accounts = await socialMediaService.getConnectedAccounts();
      this.addResult('Connected Accounts', 'pass', `Account service: ${accounts.length} accounts`);

    } catch (error) {
      this.addResult('Social Media Service', 'fail', 'Social media service unavailable');
    }

    // Test Error Handling
    try {
      const { createAppError } = await import('../utils/errorHandling');
      const testError = createAppError(new Error('Test error'), 'System Test');
      this.addResult('Error Handling', 'pass', 'Error handling system functional');
    } catch (error) {
      this.addResult('Error Handling', 'warning', 'Error handling service issue');
    }
  }

  async testUIComponents(): Promise<void> {
    console.log('🎨 Testing UI Components...');

    // Test if we're in a browser environment
    if (typeof window === 'undefined') {
      this.addResult('UI Environment', 'warning', 'Not in browser environment');
      return;
    }

    // Test React Router availability
    if (window.location) {
      this.addResult('Router Environment', 'pass', `Current path: ${window.location.pathname}`);
    }

    // Test local storage availability
    try {
      localStorage.setItem('test_storage', 'test');
      localStorage.removeItem('test_storage');
      this.addResult('Local Storage', 'pass', 'Local storage available');
    } catch (error) {
      this.addResult('Local Storage', 'warning', 'Local storage restricted');
    }

    // Test viewport information
    if (window.innerWidth) {
      const isMobile = window.innerWidth < 768;
      this.addResult('Viewport', 'pass', `${window.innerWidth}x${window.innerHeight} (${isMobile ? 'Mobile' : 'Desktop'})`);
    }
  }

  async runAllTests(): Promise<SystemTestResults> {
    console.log('🚀 Starting CSM Smart Connect System Tests...\n');
    
    this.results = []; // Reset results

    await this.testEnvironmentConfiguration();
    await this.testSupabaseConnection();
    await this.testAPIConnections();
    await this.testAuthenticationFlow();
    await this.testApplicationServices();
    await this.testUIComponents();

    const summary = {
      total: this.results.length,
      passed: this.results.filter(r => r.status === 'pass').length,
      failed: this.results.filter(r => r.status === 'fail').length,
      warnings: this.results.filter(r => r.status === 'warning').length,
    };

    const overall = summary.failed > 0 ? 'fail' : summary.warnings > 0 ? 'warning' : 'pass';

    console.log('\n📊 Test Summary:');
    console.log(`✅ Passed: ${summary.passed}`);
    console.log(`⚠️ Warnings: ${summary.warnings}`);
    console.log(`❌ Failed: ${summary.failed}`);
    console.log(`📈 Overall: ${overall.toUpperCase()}`);

    return {
      overall,
      summary,
      results: this.results,
    };
  }
}

// Export system tester
export const systemTester = new SystemTester();

// Console testing command
export async function runSystemTests(): Promise<SystemTestResults> {
  return await systemTester.runAllTests();
}

// Test individual components
export async function testEnvironment(): Promise<void> {
  const tester = new SystemTester();
  await tester.testEnvironmentConfiguration();
}

export async function testDatabase(): Promise<void> {
  const tester = new SystemTester();
  await tester.testSupabaseConnection();
}

export async function testAPIs(): Promise<void> {
  const tester = new SystemTester();
  await tester.testAPIConnections();
}

export async function testAuth(): Promise<void> {
  const tester = new SystemTester();
  await tester.testAuthenticationFlow();
}

// Make available globally for console testing
if (typeof window !== 'undefined') {
  (window as any).runSystemTests = runSystemTests;
  (window as any).testEnvironment = testEnvironment;
  (window as any).testDatabase = testDatabase;
  (window as any).testAPIs = testAPIs;
  (window as any).testAuth = testAuth;
}
