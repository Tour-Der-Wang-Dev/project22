import React, { useState, useEffect } from 'react';
import { Play, CheckCircle, AlertTriangle, XCircle, RefreshCw, Monitor } from 'lucide-react';
import { runSystemTests, testEnvironment, testDatabase, testAPIs, testAuth } from '../../utils/systemTests';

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

export function SystemTestDashboard() {
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<SystemTestResults | null>(null);
  const [lastRun, setLastRun] = useState<Date | null>(null);

  const runFullTests = async () => {
    setIsRunning(true);
    try {
      const testResults = await runSystemTests();
      setResults(testResults);
      setLastRun(new Date());
    } catch (error) {
      console.error('System tests failed:', error);
    } finally {
      setIsRunning(false);
    }
  };

  const runQuickTest = async (testName: string, testFunction: () => Promise<void>) => {
    setIsRunning(true);
    try {
      await testFunction();
      // Re-run full tests to get updated results
      const testResults = await runSystemTests();
      setResults(testResults);
    } catch (error) {
      console.error(`${testName} test failed:`, error);
    } finally {
      setIsRunning(false);
    }
  };

  const getStatusIcon = (status: 'pass' | 'fail' | 'warning') => {
    switch (status) {
      case 'pass':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'fail':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
    }
  };

  const getStatusColor = (status: 'pass' | 'fail' | 'warning') => {
    switch (status) {
      case 'pass':
        return 'text-green-700 bg-green-50 border-green-200';
      case 'fail':
        return 'text-red-700 bg-red-50 border-red-200';
      case 'warning':
        return 'text-yellow-700 bg-yellow-50 border-yellow-200';
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-soft border border-neutral-100">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
            <Monitor className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-neutral-900">System Tests</h2>
            <p className="text-sm text-neutral-600">Verify all application features and integrations</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {lastRun && (
            <span className="text-xs text-neutral-500">
              Last run: {lastRun.toLocaleTimeString()}
            </span>
          )}
          <button
            onClick={runFullTests}
            disabled={isRunning}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {isRunning ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Play className="w-4 h-4" />
            )}
            <span>{isRunning ? 'Running...' : 'Run Full Tests'}</span>
          </button>
        </div>
      </div>

      {/* Quick Test Buttons */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <button
          onClick={() => runQuickTest('Environment', testEnvironment)}
          disabled={isRunning}
          className="p-3 text-sm border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors disabled:opacity-50"
        >
          Environment
        </button>
        <button
          onClick={() => runQuickTest('Database', testDatabase)}
          disabled={isRunning}
          className="p-3 text-sm border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors disabled:opacity-50"
        >
          Database
        </button>
        <button
          onClick={() => runQuickTest('APIs', testAPIs)}
          disabled={isRunning}
          className="p-3 text-sm border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors disabled:opacity-50"
        >
          APIs
        </button>
        <button
          onClick={() => runQuickTest('Auth', testAuth)}
          disabled={isRunning}
          className="p-3 text-sm border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors disabled:opacity-50"
        >
          Auth
        </button>
      </div>

      {/* Test Results */}
      {results && (
        <div className="space-y-4">
          {/* Summary */}
          <div className={`p-4 rounded-lg border ${getStatusColor(results.overall)}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                {getStatusIcon(results.overall)}
                <span className="font-medium">
                  Overall Status: {results.overall.toUpperCase()}
                </span>
              </div>
              <div className="text-sm">
                {results.summary.passed}/{results.summary.total} tests passed
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="flex items-center space-x-1">
                <CheckCircle className="w-3 h-3 text-green-500" />
                <span>Passed: {results.summary.passed}</span>
              </div>
              <div className="flex items-center space-x-1">
                <AlertTriangle className="w-3 h-3 text-yellow-500" />
                <span>Warnings: {results.summary.warnings}</span>
              </div>
              <div className="flex items-center space-x-1">
                <XCircle className="w-3 h-3 text-red-500" />
                <span>Failed: {results.summary.failed}</span>
              </div>
            </div>
          </div>

          {/* Detailed Results */}
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {results.results.map((result, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg border ${getStatusColor(result.status)}`}
              >
                <div className="flex items-start space-x-3">
                  {getStatusIcon(result.status)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm">{result.test}</span>
                      <span className="text-xs px-2 py-1 rounded bg-white bg-opacity-50">
                        {result.status}
                      </span>
                    </div>
                    <p className="text-sm mt-1">{result.message}</p>
                    {result.details && (
                      <details className="mt-2">
                        <summary className="text-xs cursor-pointer hover:underline">
                          View Details
                        </summary>
                        <pre className="text-xs mt-1 p-2 bg-white bg-opacity-50 rounded overflow-x-auto">
                          {JSON.stringify(result.details, null, 2)}
                        </pre>
                      </details>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!results && !isRunning && (
        <div className="text-center py-8 text-neutral-500">
          <Monitor className="w-12 h-12 mx-auto mb-3 text-neutral-300" />
          <p>Click "Run Full Tests" to verify system functionality</p>
          <p className="text-sm mt-1">Tests will check APIs, database, auth, and configuration</p>
        </div>
      )}

      {/* Console Instructions */}
      <div className="mt-6 p-4 bg-neutral-50 rounded-lg">
        <h3 className="text-sm font-medium text-neutral-900 mb-2">Console Testing</h3>
        <p className="text-xs text-neutral-600 mb-2">
          You can also run tests directly in the browser console:
        </p>
        <code className="text-xs text-neutral-700 bg-white px-2 py-1 rounded">
          runSystemTests() // Run all tests
        </code>
      </div>
    </div>
  );
}

export default SystemTestDashboard;
