import React, { useState } from 'react';
import { AlertCircle, X, Database, Settings } from 'lucide-react';
import { isSupabaseConfigured } from '../../services/supabaseClient';
import { MOCK_CREDENTIALS } from '../../services/mockAuthService';

export function DevelopmentNotice() {
  const [isVisible, setIsVisible] = useState(!isSupabaseConfigured);

  if (isSupabaseConfigured || !isVisible) {
    return null;
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-amber-50 border-b border-amber-200 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-start justify-between">
        <div className="flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="text-sm font-medium text-amber-800">Development Mode</h3>
            <div className="mt-1 text-sm text-amber-700">
              <p className="mb-2">
                Supabase is not configured. Using mock authentication for development.
              </p>
              
              <div className="bg-white bg-opacity-50 rounded-lg p-3 mb-3">
                <h4 className="font-medium text-amber-800 mb-2 flex items-center">
                  <Database className="w-4 h-4 mr-1" />
                  Demo Credentials:
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                  <div className="bg-white bg-opacity-75 rounded px-2 py-1">
                    <strong>Demo User:</strong> {MOCK_CREDENTIALS.demo.email} / {MOCK_CREDENTIALS.demo.password}
                  </div>
                  <div className="bg-white bg-opacity-75 rounded px-2 py-1">
                    <strong>Admin User:</strong> {MOCK_CREDENTIALS.admin.email} / {MOCK_CREDENTIALS.admin.password}
                  </div>
                </div>
              </div>

              <details className="text-xs">
                <summary className="cursor-pointer font-medium text-amber-800 flex items-center">
                  <Settings className="w-4 h-4 mr-1" />
                  Setup Instructions
                </summary>
                <div className="mt-2 pl-5 space-y-1">
                  <p>1. Create a Supabase project at <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="underline">supabase.com</a></p>
                  <p>2. Go to Settings → API in your Supabase dashboard</p>
                  <p>3. Copy your Project URL and anon/public key</p>
                  <p>4. Update your .env file:</p>
                  <pre className="bg-white bg-opacity-75 rounded px-2 py-1 mt-1 text-xs">
VITE_SUPABASE_URL=https://your-project-id.supabase.co{'\n'}VITE_SUPABASE_ANON_KEY=your_anon_key_here
                  </pre>
                  <p>5. Restart your development server</p>
                </div>
              </details>
            </div>
          </div>
        </div>
        
        <button
          onClick={() => setIsVisible(false)}
          className="text-amber-600 hover:text-amber-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

// Simple banner version for smaller spaces
export function DevelopmentBanner() {
  if (isSupabaseConfigured) {
    return null;
  }

  return (
    <div className="bg-amber-100 border border-amber-300 rounded-lg p-3 mb-4">
      <div className="flex items-center space-x-2">
        <AlertCircle className="w-4 h-4 text-amber-600" />
        <div className="flex-1">
          <p className="text-sm text-amber-800">
            <strong>Development Mode:</strong> Using mock authentication. Configure Supabase for production.
          </p>
        </div>
      </div>
    </div>
  );
}
