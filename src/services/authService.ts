import { supabase, isSupabaseConfigured } from './supabaseClient';
import { mockAuthService } from './mockAuthService';
import type { User, Session, AuthError } from '@supabase/supabase-js';
import { handleAuthError, handleSupabaseError, retryOperation, createAppError, logError } from '../utils/errorHandling';

export interface AuthUser extends User {
  profile?: UserProfile;
}

export interface UserProfile {
  id: string;
  full_name?: string;
  avatar_url?: string;
  username?: string;
  company?: string;
  role?: string;
  created_at: string;
  updated_at: string;
}

export interface SignUpData {
  email: string;
  password: string;
  fullName?: string;
  company?: string;
}

export interface SignInData {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: AuthUser | null;
  session: Session | null;
  error?: string;
}

export type OAuthProvider = 'google' | 'github' | 'facebook' | 'twitter' | 'linkedin_oidc';

export interface OAuthOptions {
  redirectTo?: string;
  scopes?: string;
}

export interface AuthState {
  user: AuthUser | null;
  session: Session | null;
  loading: boolean;
  error: string | null;
}

class AuthService {
  private listeners: ((state: AuthState) => void)[] = [];
  private currentState: AuthState = {
    user: null,
    session: null,
    loading: true,
    error: null,
  };

  constructor() {
    // Use mock service if Supabase is not configured
    if (!isSupabaseConfigured) {
      console.warn('🔄 Using mock authentication service for development');
      return;
    }
    this.initializeAuth();
  }

  private async initializeAuth() {
    try {
      // Get initial session
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        this.updateState({ 
          user: null, 
          session: null, 
          loading: false, 
          error: error.message 
        });
        return;
      }

      if (session?.user) {
        const profile = await this.fetchUserProfile(session.user.id);
        this.updateState({
          user: { ...session.user, profile },
          session,
          loading: false,
          error: null,
        });
      } else {
        this.updateState({
          user: null,
          session: null,
          loading: false,
          error: null,
        });
      }

      // Listen for auth changes
      supabase.auth.onAuthStateChange(async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.email);

        if (event === 'SIGNED_IN' && session?.user) {
          const profile = await this.fetchUserProfile(session.user.id);
          this.updateState({
            user: { ...session.user, profile },
            session,
            loading: false,
            error: null,
          });
        } else if (event === 'SIGNED_OUT') {
          this.updateState({
            user: null,
            session: null,
            loading: false,
            error: null,
          });
        } else if (event === 'TOKEN_REFRESHED' && session?.user) {
          const profile = await this.fetchUserProfile(session.user.id);
          this.updateState({
            user: { ...session.user, profile },
            session,
            loading: false,
            error: null,
          });
        }
      });
    } catch (error) {
      console.error('Auth initialization failed:', error);
      this.updateState({
        user: null,
        session: null,
        loading: false,
        error: error instanceof Error ? error.message : 'Authentication initialization failed',
      });
    }
  }

  private updateState(newState: Partial<AuthState>) {
    this.currentState = { ...this.currentState, ...newState };
    this.listeners.forEach(listener => listener(this.currentState));
  }

  private async fetchUserProfile(userId: string): Promise<UserProfile | undefined> {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.warn('Failed to fetch user profile:', error.message);
        return undefined;
      }

      return data;
    } catch (error) {
      console.warn('Error fetching user profile:', error);
      return undefined;
    }
  }

  async signUp({ email, password, fullName, company }: SignUpData): Promise<AuthResponse> {
    // Use mock service if Supabase is not configured
    if (!isSupabaseConfigured) {
      return mockAuthService.signUp({ email, password, fullName, company });
    }

    try {
      this.updateState({ loading: true, error: null });

      // Validate input
      if (!email || !password) {
        throw new Error('Email and password are required');
      }

      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters long');
      }

      const { data, error } = await retryOperation(async () => {
        return await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              company,
            },
          },
        });
      }, 2, 1000);

      if (error) {
        handleAuthError(error, 'signUp');
      }

      // Create user profile if sign up was successful
      if (data.user && !error) {
        try {
          await this.createUserProfile(data.user.id, {
            full_name: fullName,
            company,
          });
        } catch (profileError) {
          // Log but don't fail the sign up if profile creation fails
          const appError = createAppError(profileError, 'Create user profile');
          logError(appError, 'signUp');
          console.warn('Failed to create user profile, but sign up succeeded');
        }
      }

      this.updateState({ loading: false });
      return {
        user: data.user as AuthUser,
        session: data.session,
        error: undefined
      };
    } catch (error) {
      const appError = createAppError(error, 'Sign up');
      logError(appError, 'authService.signUp');
      this.updateState({ loading: false, error: appError.message });
      return { user: null, session: null, error: appError.message };
    }
  }

  async signIn({ email, password }: SignInData): Promise<AuthResponse> {
    // Use mock service if Supabase is not configured
    if (!isSupabaseConfigured) {
      return mockAuthService.signIn({ email, password });
    }

    try {
      this.updateState({ loading: true, error: null });

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        this.updateState({ loading: false, error: error.message });
        return { user: null, session: null, error: error.message };
      }

      this.updateState({ loading: false });
      return {
        user: data.user as AuthUser,
        session: data.session,
        error: undefined
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Sign in failed';
      this.updateState({ loading: false, error: errorMessage });
      return { user: null, session: null, error: errorMessage };
    }
  }

  async signOut(): Promise<{ error?: string }> {
    // Use mock service if Supabase is not configured
    if (!isSupabaseConfigured) {
      return mockAuthService.signOut();
    }

    try {
      this.updateState({ loading: true, error: null });

      const { error } = await supabase.auth.signOut();

      if (error) {
        this.updateState({ loading: false, error: error.message });
        return { error: error.message };
      }

      this.updateState({
        user: null,
        session: null,
        loading: false,
        error: null
      });
      return {};
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Sign out failed';
      this.updateState({ loading: false, error: errorMessage });
      return { error: errorMessage };
    }
  }

  async resetPassword(email: string): Promise<{ error?: string }> {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        return { error: error.message };
      }

      return {};
    } catch (error) {
      return { 
        error: error instanceof Error ? error.message : 'Password reset failed' 
      };
    }
  }

  async updatePassword(newPassword: string): Promise<{ error?: string }> {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        return { error: error.message };
      }

      return {};
    } catch (error) {
      return { 
        error: error instanceof Error ? error.message : 'Password update failed' 
      };
    }
  }

  async updateProfile(updates: Partial<UserProfile>): Promise<{ error?: string }> {
    try {
      if (!this.currentState.user) {
        return { error: 'No authenticated user' };
      }

      const { error } = await supabase
        .from('user_profiles')
        .upsert({
          id: this.currentState.user.id,
          ...updates,
          updated_at: new Date().toISOString(),
        });

      if (error) {
        return { error: error.message };
      }

      // Refresh user profile
      const profile = await this.fetchUserProfile(this.currentState.user.id);
      this.updateState({
        user: { ...this.currentState.user, profile },
      });

      return {};
    } catch (error) {
      return {
        error: error instanceof Error ? error.message : 'Profile update failed'
      };
    }
  }

  async signInWithOAuth(provider: OAuthProvider, options?: OAuthOptions): Promise<{ error?: string }> {
    try {
      this.updateState({ loading: true, error: null });

      const redirectTo = options?.redirectTo || `${window.location.origin}/auth/callback`;

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo,
          scopes: options?.scopes,
        },
      });

      if (error) {
        handleAuthError(error, 'OAuth sign in');
      }

      // Note: OAuth will redirect, so we don't update state here
      return {};
    } catch (error) {
      const appError = createAppError(error, 'OAuth sign in');
      logError(appError, 'authService.signInWithOAuth');
      this.updateState({ loading: false, error: appError.message });
      return { error: appError.message };
    }
  }

  async handleOAuthCallback(): Promise<{ error?: string }> {
    try {
      this.updateState({ loading: true, error: null });

      const { data, error } = await supabase.auth.getSession();

      if (error) {
        handleAuthError(error, 'OAuth callback');
      }

      if (data.session?.user) {
        // Create or update user profile for OAuth users
        await this.handleOAuthUserProfile(data.session.user);

        const profile = await this.fetchUserProfile(data.session.user.id);
        this.updateState({
          user: { ...data.session.user, profile } as AuthUser,
          session: data.session,
          loading: false,
          error: null,
        });
      } else {
        this.updateState({
          user: null,
          session: null,
          loading: false,
          error: null,
        });
      }

      return {};
    } catch (error) {
      const appError = createAppError(error, 'OAuth callback');
      logError(appError, 'authService.handleOAuthCallback');
      this.updateState({ loading: false, error: appError.message });
      return { error: appError.message };
    }
  }

  private async handleOAuthUserProfile(user: User): Promise<void> {
    try {
      // Check if profile exists
      const { data: existingProfile } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (!existingProfile) {
        // Create profile for OAuth user
        const { error } = await supabase
          .from('user_profiles')
          .insert([
            {
              id: user.id,
              full_name: user.user_metadata?.full_name || user.user_metadata?.name,
              avatar_url: user.user_metadata?.avatar_url || user.user_metadata?.picture,
              username: user.user_metadata?.preferred_username || user.user_metadata?.user_name,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
          ]);

        if (error) {
          console.error('Failed to create OAuth user profile:', error);
        }
      } else {
        // Update existing profile with OAuth data
        const { error } = await supabase
          .from('user_profiles')
          .update({
            avatar_url: user.user_metadata?.avatar_url || user.user_metadata?.picture || existingProfile.avatar_url,
            updated_at: new Date().toISOString(),
          })
          .eq('id', user.id);

        if (error) {
          console.error('Failed to update OAuth user profile:', error);
        }
      }
    } catch (error) {
      console.error('Error handling OAuth user profile:', error);
    }
  }

  private async createUserProfile(userId: string, metadata: any): Promise<void> {
    try {
      const { error } = await supabase
        .from('user_profiles')
        .insert([
          {
            id: userId,
            full_name: metadata.full_name,
            company: metadata.company,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ]);

      if (error) {
        console.error('Failed to create user profile:', error);
      }
    } catch (error) {
      console.error('Error creating user profile:', error);
    }
  }

  getCurrentUser(): AuthUser | null {
    if (!isSupabaseConfigured) {
      return mockAuthService.getCurrentUser();
    }
    return this.currentState.user;
  }

  getCurrentSession(): Session | null {
    return this.currentState.session;
  }

  getAuthState(): AuthState {
    if (!isSupabaseConfigured) {
      return mockAuthService.getAuthState();
    }
    return this.currentState;
  }

  isAuthenticated(): boolean {
    if (!isSupabaseConfigured) {
      return mockAuthService.isAuthenticated();
    }
    return Boolean(this.currentState.user && this.currentState.session);
  }

  isLoading(): boolean {
    if (!isSupabaseConfigured) {
      return mockAuthService.isLoading();
    }
    return this.currentState.loading;
  }

  subscribe(listener: (state: AuthState) => void): () => void {
    this.listeners.push(listener);
    
    // Return unsubscribe function
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }
}

export const authService = new AuthService();
export default authService;
