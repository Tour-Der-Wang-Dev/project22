import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService, AuthState, AuthUser, SignUpData, SignInData, OAuthProvider, OAuthOptions } from '../services/authService';

interface AuthContextType extends AuthState {
  signUp: (data: SignUpData) => Promise<{ error?: string }>;
  signIn: (data: SignInData) => Promise<{ error?: string }>;
  signInWithOAuth: (provider: OAuthProvider, options?: OAuthOptions) => Promise<{ error?: string }>;
  signOut: () => Promise<{ error?: string }>;
  resetPassword: (email: string) => Promise<{ error?: string }>;
  updatePassword: (newPassword: string) => Promise<{ error?: string }>;
  updateProfile: (updates: Partial<{ full_name?: string; avatar_url?: string; username?: string; company?: string; role?: string; }>) => Promise<{ error?: string }>;
  handleOAuthCallback: () => Promise<{ error?: string }>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    session: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    // Subscribe to auth state changes
    const unsubscribe = authService.subscribe((state) => {
      setAuthState(state);
    });

    // Get initial state
    setAuthState(authService.getAuthState());

    return unsubscribe;
  }, []);

  const signUp = async (data: SignUpData) => {
    const { error } = await authService.signUp(data);
    return { error };
  };

  const signIn = async (data: SignInData) => {
    const { error } = await authService.signIn(data);
    return { error };
  };

  const signInWithOAuth = async (provider: OAuthProvider, options?: OAuthOptions) => {
    return await authService.signInWithOAuth(provider, options);
  };

  const signOut = async () => {
    return await authService.signOut();
  };

  const resetPassword = async (email: string) => {
    return await authService.resetPassword(email);
  };

  const updatePassword = async (newPassword: string) => {
    return await authService.updatePassword(newPassword);
  };

  const updateProfile = async (updates: Partial<{ full_name?: string; avatar_url?: string; username?: string; company?: string; role?: string; }>) => {
    return await authService.updateProfile(updates);
  };

  const handleOAuthCallback = async () => {
    return await authService.handleOAuthCallback();
  };

  const contextValue: AuthContextType = {
    ...authState,
    signUp,
    signIn,
    signInWithOAuth,
    signOut,
    resetPassword,
    updatePassword,
    updateProfile,
    handleOAuthCallback,
    isAuthenticated: authService.isAuthenticated(),
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Higher-order component for protected routes
export function withAuth<P extends object>(Component: React.ComponentType<P>) {
  return function AuthenticatedComponent(props: P) {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sage"></div>
        </div>
      );
    }

    if (!isAuthenticated) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-cream">
          <div className="max-w-md w-full bg-white rounded-xl shadow-soft p-8">
            <h2 className="text-2xl font-bold text-sage mb-6 text-center">
              Authentication Required
            </h2>
            <p className="text-warm-neutral text-center mb-6">
              Please sign in to access this feature.
            </p>
            <button
              onClick={() => window.location.href = '/auth/signin'}
              className="w-full bg-sage text-white py-3 px-4 rounded-lg hover:bg-sage/90 transition-colors"
            >
              Sign In
            </button>
          </div>
        </div>
      );
    }

    return <Component {...props} />;
  };
}

export default AuthContext;
