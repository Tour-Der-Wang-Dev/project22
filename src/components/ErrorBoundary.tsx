import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { createAppError, logError } from '../utils/errorHandling';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorId: string | null;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error: Error; resetError: () => void }>;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorId: null,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const errorId = Math.random().toString(36).substr(2, 9);
    return {
      hasError: true,
      error,
      errorId,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    const appError = createAppError(error, 'React Error Boundary');
    
    // Log error with additional React context
    logError({
      ...appError,
      details: {
        ...appError.details,
        componentStack: errorInfo.componentStack,
        errorBoundary: this.constructor.name,
      }
    }, 'React Component Error');
  }

  resetError = () => {
    this.setState({
      hasError: false,
      error: null,
      errorId: null,
    });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        const FallbackComponent = this.props.fallback;
        return <FallbackComponent error={this.state.error!} resetError={this.resetError} />;
      }

      return <DefaultErrorFallback error={this.state.error!} resetError={this.resetError} errorId={this.state.errorId} />;
    }

    return this.props.children;
  }
}

interface DefaultErrorFallbackProps {
  error: Error;
  resetError: () => void;
  errorId: string | null;
}

function DefaultErrorFallback({ error, resetError, errorId }: DefaultErrorFallbackProps) {
  const isDevelopment = process.env.NODE_ENV === 'development';

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-medium p-8 text-center" role="alert" aria-live="assertive">
        <div className="w-16 h-16 bg-muted-rose/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-8 h-8 text-muted-rose" aria-hidden="true" />
        </div>
        
        <h2 className="text-2xl font-bold text-sage mb-4">
          Oops! Something went wrong
        </h2>
        
        <p className="text-warm-neutral mb-6">
          We encountered an unexpected error. This has been logged and we'll look into it.
        </p>

        {isDevelopment && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
            <p className="text-sm font-medium text-gray-700 mb-2">Development Error Details:</p>
            <p className="text-xs text-gray-600 font-mono break-all">
              {error.message}
            </p>
            {errorId && (
              <p className="text-xs text-gray-500 mt-2">
                Error ID: {errorId}
              </p>
            )}
          </div>
        )}

        <div className="space-y-3">
          <button
            onClick={resetError}
            className="w-full bg-sage text-white py-3 px-4 rounded-lg hover:bg-sage/90 transition-colors flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
          
          <button
            onClick={() => window.location.href = '/'}
            className="w-full bg-gray-100 text-warm-neutral py-3 px-4 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
          >
            <Home className="w-4 h-4" />
            Go Home
          </button>
        </div>

        {!isDevelopment && errorId && (
          <p className="text-xs text-gray-400 mt-4">
            Error ID: {errorId}
          </p>
        )}
      </div>
    </div>
  );
}

// Hook for functional components to use error boundaries
export function useErrorHandler() {
  return (error: Error, errorInfo?: any) => {
    const appError = createAppError(error, 'Component Error Handler');
    logError(appError, 'useErrorHandler');
    
    // Re-throw to trigger error boundary
    throw error;
  };
}

export default ErrorBoundary;
