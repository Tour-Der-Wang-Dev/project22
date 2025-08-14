// Mock Authentication Service for Development
// Used when Supabase is not configured to provide a working demo experience

import type { AuthUser, UserProfile, SignUpData, SignInData, AuthResponse, AuthState } from './authService';

interface MockUser {
  id: string;
  email: string;
  password: string;
  profile: UserProfile;
}

// Mock user database for development
const mockUsers: MockUser[] = [
  {
    id: 'demo-user-1',
    email: 'demo@example.com',
    password: 'demo123',
    profile: {
      id: 'demo-user-1',
      full_name: 'Demo User',
      avatar_url: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=100',
      username: 'demo_user',
      company: 'Demo Company',
      role: 'Manager',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  },
  {
    id: 'admin-user-1',
    email: 'admin@example.com',
    password: 'admin123',
    profile: {
      id: 'admin-user-1',
      full_name: 'Admin User',
      avatar_url: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=100',
      username: 'admin_user',
      company: 'CSM Smart Connect',
      role: 'Administrator',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  },
];

class MockAuthService {
  private listeners: ((state: AuthState) => void)[] = [];
  private currentState: AuthState = {
    user: null,
    session: null,
    loading: false,
    error: null,
  };

  constructor() {
    this.initializeMockAuth();
  }

  private initializeMockAuth() {
    // Check if user is "logged in" via localStorage
    const savedUser = localStorage.getItem('mock_auth_user');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        this.updateState({
          user,
          session: { user, access_token: 'mock-token', token_type: 'bearer' },
          loading: false,
          error: null,
        });
      } catch (error) {
        localStorage.removeItem('mock_auth_user');
      }
    }
  }

  private updateState(newState: Partial<AuthState>) {
    this.currentState = { ...this.currentState, ...newState };
    this.listeners.forEach(listener => listener(this.currentState));
  }

  private findUserByEmail(email: string): MockUser | undefined {
    return mockUsers.find(user => user.email.toLowerCase() === email.toLowerCase());
  }

  private createMockSession(user: MockUser) {
    return {
      user: { ...user, profile: user.profile } as AuthUser,
      session: {
        user: { ...user, profile: user.profile },
        access_token: `mock-token-${user.id}`,
        token_type: 'bearer',
        expires_in: 3600,
        expires_at: Date.now() + 3600000,
        refresh_token: `mock-refresh-${user.id}`,
      },
    };
  }

  async signUp({ email, password, fullName, company }: SignUpData): Promise<AuthResponse> {
    this.updateState({ loading: true, error: null });

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    try {
      // Check if user already exists
      if (this.findUserByEmail(email)) {
        const error = 'User already registered with this email';
        this.updateState({ loading: false, error });
        return { user: null, session: null, error };
      }

      // Create new user
      const newUser: MockUser = {
        id: `user-${Date.now()}`,
        email,
        password,
        profile: {
          id: `user-${Date.now()}`,
          full_name: fullName || 'New User',
          company: company || '',
          username: email.split('@')[0],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      };

      mockUsers.push(newUser);
      
      const { user, session } = this.createMockSession(newUser);
      localStorage.setItem('mock_auth_user', JSON.stringify(user));

      this.updateState({
        user,
        session: session as any,
        loading: false,
        error: null,
      });

      return { user, session: session as any };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Sign up failed';
      this.updateState({ loading: false, error: errorMessage });
      return { user: null, session: null, error: errorMessage };
    }
  }

  async signIn({ email, password }: SignInData): Promise<AuthResponse> {
    this.updateState({ loading: true, error: null });

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    try {
      const mockUser = this.findUserByEmail(email);

      if (!mockUser || mockUser.password !== password) {
        const error = 'Invalid email or password';
        this.updateState({ loading: false, error });
        return { user: null, session: null, error };
      }

      const { user, session } = this.createMockSession(mockUser);
      localStorage.setItem('mock_auth_user', JSON.stringify(user));

      this.updateState({
        user,
        session: session as any,
        loading: false,
        error: null,
      });

      return { user, session: session as any };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Sign in failed';
      this.updateState({ loading: false, error: errorMessage });
      return { user: null, session: null, error: errorMessage };
    }
  }

  async signOut(): Promise<{ error?: string }> {
    this.updateState({ loading: true, error: null });

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    localStorage.removeItem('mock_auth_user');

    this.updateState({
      user: null,
      session: null,
      loading: false,
      error: null,
    });

    return {};
  }

  async resetPassword(email: string): Promise<{ error?: string }> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    const user = this.findUserByEmail(email);
    if (!user) {
      return { error: 'No account found with this email address' };
    }

    // In a real app, this would send an email
    console.log(`Mock: Password reset email sent to ${email}`);
    alert(`Mock: Password reset email sent to ${email}`);
    
    return {};
  }

  async updatePassword(newPassword: string): Promise<{ error?: string }> {
    if (!this.currentState.user) {
      return { error: 'No authenticated user' };
    }

    // Find and update user password
    const mockUser = mockUsers.find(u => u.id === this.currentState.user?.id);
    if (mockUser) {
      mockUser.password = newPassword;
    }

    return {};
  }

  async updateProfile(updates: Partial<UserProfile>): Promise<{ error?: string }> {
    if (!this.currentState.user) {
      return { error: 'No authenticated user' };
    }

    // Update mock user profile
    const mockUser = mockUsers.find(u => u.id === this.currentState.user?.id);
    if (mockUser) {
      mockUser.profile = { ...mockUser.profile, ...updates, updated_at: new Date().toISOString() };
      
      const updatedUser = { ...this.currentState.user, profile: mockUser.profile };
      localStorage.setItem('mock_auth_user', JSON.stringify(updatedUser));
      
      this.updateState({ user: updatedUser });
    }

    return {};
  }

  getCurrentUser(): AuthUser | null {
    return this.currentState.user;
  }

  getCurrentSession(): any {
    return this.currentState.session;
  }

  getAuthState(): AuthState {
    return this.currentState;
  }

  isAuthenticated(): boolean {
    return Boolean(this.currentState.user && this.currentState.session);
  }

  isLoading(): boolean {
    return this.currentState.loading;
  }

  subscribe(listener: (state: AuthState) => void): () => void {
    this.listeners.push(listener);
    
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  // Mock OAuth methods
  async signInWithOAuth(): Promise<{ error?: string }> {
    return { error: 'OAuth not available in mock mode. Please configure Supabase for OAuth authentication.' };
  }

  async handleOAuthCallback(): Promise<{ error?: string }> {
    return { error: 'OAuth not available in mock mode.' };
  }
}

export const mockAuthService = new MockAuthService();

// Mock user credentials for development
export const MOCK_CREDENTIALS = {
  demo: { email: 'demo@example.com', password: 'demo123' },
  admin: { email: 'admin@example.com', password: 'admin123' },
};
