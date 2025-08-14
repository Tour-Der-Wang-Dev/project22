import { supabase, healthCheck } from '../services/supabaseClient';
import { authService } from '../services/authService';
import { socialMediaService } from '../services/socialMediaService';

export interface TestResult {
  name: string;
  status: 'pass' | 'fail' | 'warning';
  message: string;
  details?: any;
}

export interface ImplementationStatus {
  overall: 'healthy' | 'degraded' | 'unhealthy';
  tests: TestResult[];
  timestamp: string;
}

export async function runImplementationTests(): Promise<ImplementationStatus> {
  const tests: TestResult[] = [];
  let healthyCount = 0;
  let warningCount = 0;
  let failureCount = 0;

  // Test 1: Environment variables
  tests.push(await testEnvironmentVariables());
  
  // Test 2: Supabase connection
  tests.push(await testSupabaseConnection());
  
  // Test 3: Authentication service
  tests.push(await testAuthenticationService());
  
  // Test 4: Database schema
  tests.push(await testDatabaseSchema());
  
  // Test 5: RLS policies
  tests.push(await testRLSPolicies());
  
  // Test 6: Social media service
  tests.push(await testSocialMediaService());
  
  // Test 7: Error handling
  tests.push(await testErrorHandling());

  // Count results
  tests.forEach(test => {
    switch (test.status) {
      case 'pass':
        healthyCount++;
        break;
      case 'warning':
        warningCount++;
        break;
      case 'fail':
        failureCount++;
        break;
    }
  });

  // Determine overall status
  let overall: 'healthy' | 'degraded' | 'unhealthy';
  if (failureCount > 0) {
    overall = 'unhealthy';
  } else if (warningCount > 0) {
    overall = 'degraded';
  } else {
    overall = 'healthy';
  }

  return {
    overall,
    tests,
    timestamp: new Date().toISOString(),
  };
}

async function testEnvironmentVariables(): Promise<TestResult> {
  try {
    const requiredVars = [
      'VITE_SUPABASE_URL',
      'VITE_SUPABASE_ANON_KEY',
    ];

    const missingVars = requiredVars.filter(varName => !import.meta.env[varName]);
    
    if (missingVars.length > 0) {
      return {
        name: 'Environment Variables',
        status: 'fail',
        message: `Missing required environment variables: ${missingVars.join(', ')}`,
        details: { missingVars },
      };
    }

    // Check for placeholder values
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    if (supabaseUrl?.includes('placeholder') || supabaseUrl?.includes('your-project')) {
      return {
        name: 'Environment Variables',
        status: 'warning',
        message: 'Supabase URL appears to be a placeholder value',
        details: { supabaseUrl },
      };
    }

    return {
      name: 'Environment Variables',
      status: 'pass',
      message: 'All required environment variables are configured',
    };
  } catch (error) {
    return {
      name: 'Environment Variables',
      status: 'fail',
      message: 'Failed to check environment variables',
      details: { error: error instanceof Error ? error.message : error },
    };
  }
}

async function testSupabaseConnection(): Promise<TestResult> {
  try {
    const result = await healthCheck();
    
    if (result.status === 'healthy') {
      return {
        name: 'Supabase Connection',
        status: 'pass',
        message: 'Successfully connected to Supabase',
      };
    } else {
      return {
        name: 'Supabase Connection',
        status: 'fail',
        message: `Supabase connection failed: ${result.error}`,
        details: result,
      };
    }
  } catch (error) {
    return {
      name: 'Supabase Connection',
      status: 'fail',
      message: 'Failed to test Supabase connection',
      details: { error: error instanceof Error ? error.message : error },
    };
  }
}

async function testAuthenticationService(): Promise<TestResult> {
  try {
    // Test auth service initialization
    const authState = authService.getAuthState();
    
    if (authState.loading) {
      return {
        name: 'Authentication Service',
        status: 'warning',
        message: 'Auth service is still initializing',
      };
    }

    // Test auth methods exist
    const methods = ['signUp', 'signIn', 'signOut', 'resetPassword'];
    const missingMethods = methods.filter(method => typeof authService[method as keyof typeof authService] !== 'function');
    
    if (missingMethods.length > 0) {
      return {
        name: 'Authentication Service',
        status: 'fail',
        message: `Auth service missing methods: ${missingMethods.join(', ')}`,
        details: { missingMethods },
      };
    }

    return {
      name: 'Authentication Service',
      status: 'pass',
      message: 'Authentication service initialized successfully',
    };
  } catch (error) {
    return {
      name: 'Authentication Service',
      status: 'fail',
      message: 'Authentication service test failed',
      details: { error: error instanceof Error ? error.message : error },
    };
  }
}

async function testDatabaseSchema(): Promise<TestResult> {
  try {
    // Test if key tables exist by attempting to query them
    const tablesToTest = [
      'user_profiles',
      'posts',
      'social_accounts',
      'calendar_events',
      'content_pillars',
    ];

    const results = await Promise.allSettled(
      tablesToTest.map(table =>
        supabase.from(table).select('count').limit(1)
      )
    );

    const failedTables = tablesToTest.filter((table, index) => {
      const result = results[index];
      return result.status === 'rejected' || 
             (result.status === 'fulfilled' && result.value.error);
    });

    if (failedTables.length === tablesToTest.length) {
      return {
        name: 'Database Schema',
        status: 'fail',
        message: 'Database schema not found - run migrations first',
        details: { failedTables },
      };
    } else if (failedTables.length > 0) {
      return {
        name: 'Database Schema',
        status: 'warning',
        message: `Some tables missing: ${failedTables.join(', ')}`,
        details: { failedTables },
      };
    }

    return {
      name: 'Database Schema',
      status: 'pass',
      message: 'Database schema is properly configured',
    };
  } catch (error) {
    return {
      name: 'Database Schema',
      status: 'fail',
      message: 'Failed to test database schema',
      details: { error: error instanceof Error ? error.message : error },
    };
  }
}

async function testRLSPolicies(): Promise<TestResult> {
  try {
    // Test if RLS is enabled by trying to access a table without auth
    const { data, error } = await supabase.from('posts').select('count').limit(1);
    
    // If we get data without auth, RLS might not be properly configured
    if (data && !error) {
      const currentUser = authService.getCurrentUser();
      if (!currentUser) {
        return {
          name: 'RLS Policies',
          status: 'warning',
          message: 'RLS policies may not be properly configured - unauthorized access allowed',
        };
      }
    }

    return {
      name: 'RLS Policies',
      status: 'pass',
      message: 'RLS policies appear to be configured',
    };
  } catch (error) {
    return {
      name: 'RLS Policies',
      status: 'fail',
      message: 'Failed to test RLS policies',
      details: { error: error instanceof Error ? error.message : error },
    };
  }
}

async function testSocialMediaService(): Promise<TestResult> {
  try {
    // Test social media service methods
    const methods = ['getPostHistory', 'getConnectedAccounts', 'getTrendingTopics'];
    const missingMethods = methods.filter(method => typeof socialMediaService[method as keyof typeof socialMediaService] !== 'function');
    
    if (missingMethods.length > 0) {
      return {
        name: 'Social Media Service',
        status: 'fail',
        message: `Social media service missing methods: ${missingMethods.join(', ')}`,
        details: { missingMethods },
      };
    }

    // Test if we can call methods without errors
    try {
      await socialMediaService.getConnectedAccounts();
    } catch (serviceError) {
      return {
        name: 'Social Media Service',
        status: 'warning',
        message: 'Social media service methods may have issues',
        details: { serviceError: serviceError instanceof Error ? serviceError.message : serviceError },
      };
    }

    return {
      name: 'Social Media Service',
      status: 'pass',
      message: 'Social media service is working correctly',
    };
  } catch (error) {
    return {
      name: 'Social Media Service',
      status: 'fail',
      message: 'Social media service test failed',
      details: { error: error instanceof Error ? error.message : error },
    };
  }
}

async function testErrorHandling(): Promise<TestResult> {
  try {
    // Test if error handling utilities are available
    const { createAppError, logError } = await import('../utils/errorHandling');
    
    if (typeof createAppError !== 'function' || typeof logError !== 'function') {
      return {
        name: 'Error Handling',
        status: 'fail',
        message: 'Error handling utilities not properly configured',
      };
    }

    // Test error creation
    const testError = createAppError(new Error('Test error'), 'Test context');
    if (!testError.code || !testError.message || !testError.timestamp) {
      return {
        name: 'Error Handling',
        status: 'warning',
        message: 'Error handling may not be working correctly',
      };
    }

    return {
      name: 'Error Handling',
      status: 'pass',
      message: 'Error handling is properly configured',
    };
  } catch (error) {
    return {
      name: 'Error Handling',
      status: 'fail',
      message: 'Error handling test failed',
      details: { error: error instanceof Error ? error.message : error },
    };
  }
}

export function generateImplementationReport(status: ImplementationStatus): string {
  const statusEmoji = {
    healthy: '✅',
    degraded: '⚠️',
    unhealthy: '❌',
  };

  const testEmoji = {
    pass: '✅',
    warning: '⚠️',
    fail: '❌',
  };

  let report = `# Supabase Implementation Status Report\n\n`;
  report += `**Overall Status:** ${statusEmoji[status.overall]} ${status.overall.toUpperCase()}\n`;
  report += `**Generated:** ${new Date(status.timestamp).toLocaleString()}\n\n`;

  report += `## Test Results\n\n`;
  
  status.tests.forEach(test => {
    report += `${testEmoji[test.status]} **${test.name}**: ${test.message}\n`;
    if (test.details) {
      report += `   - Details: ${JSON.stringify(test.details, null, 2)}\n`;
    }
    report += `\n`;
  });

  const passCount = status.tests.filter(t => t.status === 'pass').length;
  const warningCount = status.tests.filter(t => t.status === 'warning').length;
  const failCount = status.tests.filter(t => t.status === 'fail').length;

  report += `## Summary\n\n`;
  report += `- ✅ Passed: ${passCount}\n`;
  report += `- ⚠️ Warnings: ${warningCount}\n`;
  report += `- ❌ Failed: ${failCount}\n`;
  report += `- 📊 Total: ${status.tests.length}\n\n`;

  if (status.overall !== 'healthy') {
    report += `## Next Steps\n\n`;
    if (failCount > 0) {
      report += `1. Address failed tests first - these are critical issues\n`;
    }
    if (warningCount > 0) {
      report += `2. Review warnings - these may impact functionality\n`;
    }
    report += `3. Re-run tests after fixes\n`;
    report += `4. Monitor implementation status regularly\n`;
  }

  return report;
}
