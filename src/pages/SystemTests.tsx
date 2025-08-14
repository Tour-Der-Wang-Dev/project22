import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Shield, Database, Zap, Users } from 'lucide-react';
import SystemTestDashboard from '../components/admin/SystemTestDashboard';

export default function SystemTests() {
  return (
    <div className="min-h-screen bg-cream p-4 sm:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/"
            className="inline-flex items-center space-x-2 text-sage hover:text-sage/80 transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>
          
          <h1 className="text-3xl font-bold text-neutral-900 mb-2">System Tests</h1>
          <p className="text-neutral-600">
            Verify all application features, integrations, and API connections are working correctly.
          </p>
        </div>

        {/* Test Categories Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-soft border border-neutral-100">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
              <Shield className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-neutral-900 mb-2">Security & Auth</h3>
            <p className="text-sm text-neutral-600">
              Authentication flows, user sessions, and security policies
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-soft border border-neutral-100">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4">
              <Database className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-semibold text-neutral-900 mb-2">Database</h3>
            <p className="text-sm text-neutral-600">
              Supabase connection, table access, and data operations
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-soft border border-neutral-100">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
              <Zap className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-semibold text-neutral-900 mb-2">API Integration</h3>
            <p className="text-sm text-neutral-600">
              Ayrshare, Gemini AI, and third-party service connections
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-soft border border-neutral-100">
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mb-4">
              <Users className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="font-semibold text-neutral-900 mb-2">User Experience</h3>
            <p className="text-sm text-neutral-600">
              UI components, responsive design, and user interactions
            </p>
          </div>
        </div>

        {/* System Test Dashboard */}
        <SystemTestDashboard />

        {/* Test Documentation */}
        <div className="mt-8 bg-white rounded-xl p-6 shadow-soft border border-neutral-100">
          <h2 className="text-xl font-semibold text-neutral-900 mb-4">Testing Documentation</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium text-neutral-900 mb-3">What Gets Tested</h3>
              <ul className="text-sm text-neutral-600 space-y-2">
                <li>• Environment variable configuration</li>
                <li>• Supabase database connection and table access</li>
                <li>• Ayrshare social media API integration</li>
                <li>• Gemini AI service connectivity</li>
                <li>• User authentication and authorization</li>
                <li>• Application services and error handling</li>
                <li>• UI components and responsive design</li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-medium text-neutral-900 mb-3">Test Results</h3>
              <ul className="text-sm text-neutral-600 space-y-2">
                <li>• <span className="text-green-600">✅ Pass</span>: Feature working correctly</li>
                <li>• <span className="text-yellow-600">⚠️ Warning</span>: Feature limited or optional</li>
                <li>• <span className="text-red-600">❌ Fail</span>: Feature broken or misconfigured</li>
              </ul>
            </div>
          </div>

          <div className="mt-6 p-4 bg-neutral-50 rounded-lg">
            <h4 className="font-medium text-neutral-900 mb-2">Manual Testing Guide</h4>
            <p className="text-sm text-neutral-600">
              For comprehensive testing, refer to the{' '}
              <code className="bg-white px-2 py-1 rounded text-neutral-800">FEATURE_TESTING_GUIDE.md</code>{' '}
              file which includes detailed manual testing procedures for all application features.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
