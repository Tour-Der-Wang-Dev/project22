import React, { useState, useEffect } from 'react';
import { OAuthTester, OAuthTestResult, quickOAuthTest } from '../../utils/oauthTesting';
import { OAuthProvider } from '../../services/authService';
import { CheckCircle, XCircle, Settings, Play, Download, RefreshCw, AlertTriangle } from 'lucide-react';

interface TestingState {
  isRunning: boolean;
  results: OAuthTestResult[];
  currentProvider?: OAuthProvider;
}

export default function OAuthTestingComponent() {
  const [testingState, setTestingState] = useState<TestingState>({
    isRunning: false,
    results: [],
  });
  const [tester] = useState(() => new OAuthTester());

  const providers: { id: OAuthProvider; name: string; color: string }[] = [
    { id: 'google', name: 'Google', color: 'text-blue-600' },
    { id: 'github', name: 'GitHub', color: 'text-gray-800' },
    { id: 'facebook', name: 'Facebook', color: 'text-blue-700' },
    { id: 'linkedin_oidc', name: 'LinkedIn', color: 'text-blue-800' },
    { id: 'twitter', name: 'Twitter', color: 'text-blue-500' },
  ];

  const runAllTests = async () => {
    setTestingState(prev => ({ ...prev, isRunning: true, results: [] }));
    
    try {
      for (const provider of providers) {
        setTestingState(prev => ({ ...prev, currentProvider: provider.id }));
        const result = await tester.testProvider(provider.id);
        setTestingState(prev => ({ 
          ...prev, 
          results: [...prev.results, result] 
        }));
        
        // Small delay between tests
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    } finally {
      setTestingState(prev => ({ 
        ...prev, 
        isRunning: false, 
        currentProvider: undefined 
      }));
    }
  };

  const runSingleTest = async (provider: OAuthProvider) => {
    setTestingState(prev => ({ 
      ...prev, 
      isRunning: true, 
      currentProvider: provider,
      results: prev.results.filter(r => r.provider !== provider)
    }));
    
    try {
      const result = await tester.testProvider(provider);
      setTestingState(prev => ({ 
        ...prev, 
        results: [...prev.results.filter(r => r.provider !== provider), result] 
      }));
    } finally {
      setTestingState(prev => ({ 
        ...prev, 
        isRunning: false, 
        currentProvider: undefined 
      }));
    }
  };

  const downloadReport = () => {
    const report = tester.generateReport();
    const blob = new Blob([report], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `oauth-test-report-${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getProviderResult = (providerId: OAuthProvider) => {
    return testingState.results.find(r => r.provider === providerId);
  };

  const getStatusIcon = (result?: OAuthTestResult, isRunning?: boolean) => {
    if (isRunning) {
      return <RefreshCw className="w-4 h-4 text-warm-blue animate-spin" />;
    }
    
    if (!result) {
      return <Settings className="w-4 h-4 text-warm-neutral" />;
    }

    switch (result.status) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-soft-emerald" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-muted-rose" />;
      case 'not_configured':
        return <AlertTriangle className="w-4 h-4 text-warm-amber" />;
      default:
        return <Settings className="w-4 h-4 text-warm-neutral" />;
    }
  };

  const getStatusText = (result?: OAuthTestResult) => {
    if (!result) return 'Not tested';
    
    switch (result.status) {
      case 'success':
        return 'Working correctly';
      case 'error':
        return 'Has errors';
      case 'not_configured':
        return 'Not configured';
      default:
        return 'Unknown status';
    }
  };

  const getStatusColor = (result?: OAuthTestResult) => {
    if (!result) return 'text-warm-neutral';
    
    switch (result.status) {
      case 'success':
        return 'text-soft-emerald';
      case 'error':
        return 'text-muted-rose';
      case 'not_configured':
        return 'text-warm-amber';
      default:
        return 'text-warm-neutral';
    }
  };

  const successCount = testingState.results.filter(r => r.status === 'success').length;
  const errorCount = testingState.results.filter(r => r.status === 'error').length;
  const notConfiguredCount = testingState.results.filter(r => r.status === 'not_configured').length;

  return (
    <div className="bg-white rounded-xl shadow-soft p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-sage">OAuth Provider Testing</h2>
        <div className="flex items-center gap-3">
          {testingState.results.length > 0 && (
            <button
              onClick={downloadReport}
              className="flex items-center gap-2 px-3 py-2 text-sm text-warm-neutral hover:text-sage transition-colors"
            >
              <Download className="w-4 h-4" />
              Download Report
            </button>
          )}
          <button
            onClick={runAllTests}
            disabled={testingState.isRunning}
            className="flex items-center gap-2 px-4 py-2 bg-sage text-white rounded-lg hover:bg-sage/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Play className="w-4 h-4" />
            {testingState.isRunning ? 'Testing...' : 'Test All Providers'}
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      {testingState.results.length > 0 && (
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold text-gray-800">{testingState.results.length}</div>
            <div className="text-sm text-warm-neutral">Total Tested</div>
          </div>
          <div className="text-center p-3 bg-soft-emerald/10 rounded-lg">
            <div className="text-2xl font-bold text-soft-emerald">{successCount}</div>
            <div className="text-sm text-soft-emerald">Working</div>
          </div>
          <div className="text-center p-3 bg-muted-rose/10 rounded-lg">
            <div className="text-2xl font-bold text-muted-rose">{errorCount}</div>
            <div className="text-sm text-muted-rose">Errors</div>
          </div>
          <div className="text-center p-3 bg-warm-amber/10 rounded-lg">
            <div className="text-2xl font-bold text-warm-amber">{notConfiguredCount}</div>
            <div className="text-sm text-warm-amber">Not Configured</div>
          </div>
        </div>
      )}

      {/* Provider List */}
      <div className="space-y-3">
        {providers.map((provider) => {
          const result = getProviderResult(provider.id);
          const isCurrentlyRunning = testingState.isRunning && testingState.currentProvider === provider.id;
          
          return (
            <div
              key={provider.id}
              className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-sage/50 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3">
                  {getStatusIcon(result, isCurrentlyRunning)}
                  <div>
                    <div className="font-medium text-gray-800">{provider.name}</div>
                    <div className={`text-sm ${getStatusColor(result)}`}>
                      {isCurrentlyRunning ? 'Testing...' : getStatusText(result)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {result && (
                  <div className="text-right">
                    <div className="text-sm text-warm-neutral">
                      {new Date(result.timestamp).toLocaleTimeString()}
                    </div>
                    {result.status === 'error' && (
                      <div className="text-xs text-muted-rose truncate max-w-xs">
                        {result.message}
                      </div>
                    )}
                  </div>
                )}
                
                <button
                  onClick={() => runSingleTest(provider.id)}
                  disabled={testingState.isRunning}
                  className="px-3 py-1 text-sm text-sage hover:bg-sage/10 rounded transition-colors disabled:opacity-50"
                >
                  {isCurrentlyRunning ? 'Testing...' : 'Test'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detailed Results */}
      {testingState.results.length > 0 && (
        <div className="mt-6">
          <h3 className="font-medium text-gray-700 mb-3">Detailed Test Results</h3>
          <div className="space-y-3">
            {testingState.results.map((result) => (
              <div key={result.provider} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(result)}
                    <span className="font-medium capitalize">{result.provider}</span>
                  </div>
                  <span className="text-xs text-warm-neutral">
                    {new Date(result.timestamp).toLocaleString()}
                  </span>
                </div>
                
                <p className={`text-sm mb-2 ${getStatusColor(result)}`}>
                  {result.message}
                </p>
                
                {result.details && (
                  <details className="text-xs">
                    <summary className="cursor-pointer text-warm-neutral hover:text-sage">
                      Technical Details
                    </summary>
                    <pre className="mt-2 p-2 bg-white rounded border text-gray-600 overflow-x-auto">
                      {JSON.stringify(result.details, null, 2)}
                    </pre>
                  </details>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-6 p-4 bg-warm-blue/10 rounded-lg">
        <h4 className="font-medium text-warm-blue mb-2">Testing Instructions</h4>
        <div className="text-sm text-warm-blue space-y-1">
          <p>• <strong>Working:</strong> Provider is configured and ready to use</p>
          <p>• <strong>Not Configured:</strong> Provider needs to be enabled in Supabase dashboard</p>
          <p>• <strong>Errors:</strong> Provider is enabled but has configuration issues</p>
          <p>• Use individual tests to debug specific providers</p>
        </div>
      </div>
    </div>
  );
}
