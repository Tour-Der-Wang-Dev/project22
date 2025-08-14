import { PostgrestError } from '@supabase/supabase-js';

export interface AppError {
  code: string;
  message: string;
  details?: any;
  timestamp: string;
}

export class SupabaseError extends Error {
  code: string;
  details?: any;

  constructor(error: PostgrestError | Error, context?: string) {
    const message = context ? `${context}: ${error.message}` : error.message;
    super(message);
    
    this.name = 'SupabaseError';
    this.code = 'code' in error ? error.code : 'UNKNOWN_ERROR';
    this.details = 'details' in error ? error.details : undefined;
  }
}

export class AuthenticationError extends Error {
  constructor(message: string = 'Authentication required') {
    super(message);
    this.name = 'AuthenticationError';
  }
}

export class ValidationError extends Error {
  field?: string;
  
  constructor(message: string, field?: string) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

export class NetworkError extends Error {
  statusCode?: number;
  
  constructor(message: string, statusCode?: number) {
    super(message);
    this.name = 'NetworkError';
    this.statusCode = statusCode;
  }
}

export function createAppError(error: any, context?: string): AppError {
  let message = 'An unexpected error occurred';
  let code = 'UNKNOWN_ERROR';
  let details: any = undefined;

  if (error instanceof SupabaseError) {
    message = error.message;
    code = error.code;
    details = error.details;
  } else if (error instanceof AuthenticationError) {
    message = error.message;
    code = 'AUTH_ERROR';
  } else if (error instanceof ValidationError) {
    message = error.message;
    code = 'VALIDATION_ERROR';
    details = { field: error.field };
  } else if (error instanceof NetworkError) {
    message = error.message;
    code = 'NETWORK_ERROR';
    details = { statusCode: error.statusCode };
  } else if (error instanceof Error) {
    message = error.message;
    code = error.name.toUpperCase();
  } else if (typeof error === 'string') {
    message = error;
  }

  if (context) {
    message = `${context}: ${message}`;
  }

  return {
    code,
    message,
    details,
    timestamp: new Date().toISOString(),
  };
}

export function handleSupabaseError(error: PostgrestError, context?: string): never {
  console.error(`Supabase error in ${context}:`, error);
  throw new SupabaseError(error, context);
}

export function handleAuthError(error: any, context?: string): never {
  console.error(`Auth error in ${context}:`, error);
  
  if (error?.message?.includes('Invalid login credentials')) {
    throw new AuthenticationError('Invalid email or password');
  }
  
  if (error?.message?.includes('Email not confirmed')) {
    throw new AuthenticationError('Please check your email and click the confirmation link');
  }
  
  if (error?.message?.includes('User already registered')) {
    throw new ValidationError('An account with this email already exists');
  }
  
  throw new AuthenticationError(error?.message || 'Authentication failed');
}

export function handleNetworkError(error: any, context?: string): never {
  console.error(`Network error in ${context}:`, error);
  
  if (error?.status) {
    throw new NetworkError(
      error.statusText || `HTTP ${error.status} error`,
      error.status
    );
  }
  
  if (error?.message?.includes('fetch')) {
    throw new NetworkError('Network connection failed. Please check your internet connection.');
  }
  
  throw new NetworkError(error?.message || 'Network request failed');
}

export function isRetryableError(error: AppError): boolean {
  const retryableCodes = [
    'NETWORK_ERROR',
    'TIMEOUT_ERROR',
    '503', // Service Unavailable
    '502', // Bad Gateway
    '504', // Gateway Timeout
  ];
  
  return retryableCodes.includes(error.code) || 
         (error.details?.statusCode >= 500 && error.details?.statusCode < 600);
}

export async function retryOperation<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> {
  let lastError: any;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      const appError = createAppError(error);
      
      if (attempt === maxRetries || !isRetryableError(appError)) {
        throw error;
      }
      
      console.warn(`Operation failed (attempt ${attempt}/${maxRetries}), retrying in ${delay}ms:`, appError.message);
      await new Promise(resolve => setTimeout(resolve, delay * attempt));
    }
  }
  
  throw lastError;
}

export function logError(error: AppError, context?: string): void {
  const errorInfo = {
    ...error,
    context,
    userAgent: navigator.userAgent,
    url: window.location.href,
  };
  
  console.error('Application error:', errorInfo);
  
  // In production, you might want to send errors to a monitoring service
  if (process.env.NODE_ENV === 'production') {
    // Example: sendToErrorTracking(errorInfo);
  }
}

export function sanitizeErrorForUser(error: AppError): string {
  // Don't expose internal error details to users
  const userFriendlyMessages: Record<string, string> = {
    'AUTH_ERROR': 'Please sign in to continue',
    'VALIDATION_ERROR': 'Please check your input and try again',
    'NETWORK_ERROR': 'Connection issue. Please check your internet and try again',
    'PERMISSION_DENIED': 'You don\'t have permission to perform this action',
    'NOT_FOUND': 'The requested item was not found',
    'RATE_LIMIT_EXCEEDED': 'Too many requests. Please wait a moment and try again',
  };
  
  return userFriendlyMessages[error.code] || 'Something went wrong. Please try again later.';
}
