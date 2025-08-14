import React from 'react';
import OAuthSetupDashboard from '../components/admin/OAuthSetupDashboard';
import { ArrowLeft } from 'lucide-react';

export default function OAuthSetup() {
  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => window.location.href = '/auth/signin'}
              className="flex items-center gap-2 text-warm-neutral hover:text-sage transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Sign In
            </button>
            <div className="h-4 w-px bg-gray-300"></div>
            <h1 className="text-xl font-semibold text-sage">OAuth Setup Assistant</h1>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="py-8">
        <OAuthSetupDashboard />
      </div>
    </div>
  );
}
