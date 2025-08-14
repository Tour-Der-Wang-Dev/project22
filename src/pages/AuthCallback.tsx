import React, { useEffect, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

export default function AuthCallback() {
  const [searchParams] = useSearchParams();
  const { handleOAuthCallback, isAuthenticated, loading } = useAuth();
  const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const processCallback = async () => {
      try {
        const { error } = await handleOAuthCallback();
        
        if (error) {
          setStatus('error');
          setErrorMessage(error);
        } else {
          setStatus('success');
        }
      } catch (error) {
        setStatus('error');
        setErrorMessage(error instanceof Error ? error.message : 'Authentication failed');
      }
    };

    processCallback();
  }, [handleOAuthCallback]);

  // If authenticated and successful, redirect
  if (isAuthenticated && status === 'success') {
    const redirectTo = searchParams.get('redirect') || '/';
    return <Navigate to={redirectTo} replace />;
  }

  const renderContent = () => {
    switch (status) {
      case 'processing':
        return (
          <div className="text-center">
            <div className="w-16 h-16 bg-sage/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <Loader2 className="w-8 h-8 text-sage animate-spin" />
            </div>
            <h2 className="text-2xl font-bold text-sage mb-4">
              Completing Sign In...
            </h2>
            <p className="text-warm-neutral">
              Please wait while we complete your authentication.
            </p>
          </div>
        );

      case 'success':
        return (
          <div className="text-center">
            <div className="w-16 h-16 bg-soft-emerald/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-8 h-8 text-soft-emerald" />
            </div>
            <h2 className="text-2xl font-bold text-sage mb-4">
              Sign In Successful!
            </h2>
            <p className="text-warm-neutral mb-6">
              You have been successfully authenticated. Redirecting...
            </p>
            <div className="animate-pulse">
              <div className="w-8 h-1 bg-sage rounded mx-auto"></div>
            </div>
          </div>
        );

      case 'error':
        return (
          <div className="text-center">
            <div className="w-16 h-16 bg-muted-rose/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <XCircle className="w-8 h-8 text-muted-rose" />
            </div>
            <h2 className="text-2xl font-bold text-sage mb-4">
              Authentication Failed
            </h2>
            <p className="text-warm-neutral mb-6">
              {errorMessage || 'There was an error processing your authentication.'}
            </p>
            <div className="space-y-3">
              <button
                onClick={() => window.location.href = '/auth/signin'}
                className="w-full bg-sage text-white py-3 px-4 rounded-lg hover:bg-sage/90 transition-colors"
              >
                Try Again
              </button>
              <button
                onClick={() => window.location.href = '/'}
                className="w-full bg-gray-100 text-warm-neutral py-3 px-4 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Go Home
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white rounded-2xl shadow-medium p-8">
        {renderContent()}
      </div>
    </div>
  );
}
