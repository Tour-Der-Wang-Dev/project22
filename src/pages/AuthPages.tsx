import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Navigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, Building2 } from 'lucide-react';
import OAuthButtons from '../components/auth/OAuthButtons';
import OAuthSetupLink from '../components/auth/OAuthSetupLink';
import { DevelopmentBanner } from '../components/common/DevelopmentNotice';

interface AuthPagesProps {
  mode: 'signin' | 'signup' | 'reset';
}

export default function AuthPages({ mode }: AuthPagesProps) {
  const [searchParams] = useSearchParams();
  const { signIn, signUp, resetPassword, isAuthenticated, loading, error } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    company: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  // Redirect if already authenticated
  if (isAuthenticated) {
    const redirectTo = searchParams.get('redirect') || '/';
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    setIsSubmitting(true);

    try {
      if (mode === 'signup') {
        if (formData.password !== formData.confirmPassword) {
          setLocalError('Passwords do not match');
          return;
        }
        if (formData.password.length < 6) {
          setLocalError('Password must be at least 6 characters');
          return;
        }

        const { error } = await signUp({
          email: formData.email,
          password: formData.password,
          fullName: formData.fullName,
          company: formData.company,
        });

        if (error) {
          setLocalError(error);
        }
      } else if (mode === 'signin') {
        const { error } = await signIn({
          email: formData.email,
          password: formData.password,
        });

        if (error) {
          setLocalError(error);
        }
      } else if (mode === 'reset') {
        const { error } = await resetPassword(formData.email);
        if (error) {
          setLocalError(error);
        } else {
          setResetSent(true);
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    setLocalError('');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sage"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white rounded-2xl shadow-medium p-8">
        <DevelopmentBanner />
        <div>
          <h2 className="mt-6 text-center text-3xl font-bold text-sage">
            {mode === 'signin' && 'Sign in to your account'}
            {mode === 'signup' && 'Create your account'}
            {mode === 'reset' && 'Reset your password'}
          </h2>
          <p className="mt-2 text-center text-sm text-warm-neutral">
            {mode === 'signin' && (
              <>
                Don't have an account?{' '}
                <a href="/auth/signup" className="text-sage hover:text-sage/80 font-medium">
                  Sign up
                </a>
              </>
            )}
            {mode === 'signup' && (
              <>
                Already have an account?{' '}
                <a href="/auth/signin" className="text-sage hover:text-sage/80 font-medium">
                  Sign in
                </a>
              </>
            )}
            {mode === 'reset' && (
              <>
                Remember your password?{' '}
                <a href="/auth/signin" className="text-sage hover:text-sage/80 font-medium">
                  Sign in
                </a>
              </>
            )}
          </p>
        </div>

        {resetSent ? (
          <div className="rounded-lg bg-soft-emerald/10 p-4">
            <div className="text-soft-emerald text-sm">
              Password reset email sent! Check your inbox and follow the instructions.
            </div>
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            {/* OAuth Buttons */}
            {mode !== 'reset' && (
              <>
                <OAuthButtons
                  mode={mode}
                  disabled={isSubmitting || loading}
                />
                <OAuthSetupLink />
              </>
            )}

            <form className="space-y-6" onSubmit={handleSubmit}>
            {(localError || error) && (
              <div className="rounded-lg bg-muted-rose/10 p-4">
                <div className="text-muted-rose text-sm">
                  {localError || error}
                </div>
              </div>
            )}

            <div className="space-y-4">
              {mode === 'signup' && (
                <>
                  <div>
                    <label htmlFor="fullName" className="sr-only">
                      Full Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-warm-neutral" />
                      </div>
                      <input
                        id="fullName"
                        name="fullName"
                        type="text"
                        required
                        className="appearance-none rounded-lg relative block w-full pl-12 pr-3 py-3 border border-gray-200 placeholder-warm-neutral text-gray-900 focus:outline-none focus:ring-2 focus:ring-sage focus:border-sage focus:z-10 sm:text-sm"
                        placeholder="Full Name"
                        value={formData.fullName}
                        onChange={(e) => handleInputChange('fullName', e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="company" className="sr-only">
                      Company
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Building2 className="h-5 w-5 text-warm-neutral" />
                      </div>
                      <input
                        id="company"
                        name="company"
                        type="text"
                        className="appearance-none rounded-lg relative block w-full pl-12 pr-3 py-3 border border-gray-200 placeholder-warm-neutral text-gray-900 focus:outline-none focus:ring-2 focus:ring-sage focus:border-sage focus:z-10 sm:text-sm"
                        placeholder="Company (optional)"
                        value={formData.company}
                        onChange={(e) => handleInputChange('company', e.target.value)}
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label htmlFor="email" className="sr-only">
                  Email address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-warm-neutral" />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    className="appearance-none rounded-lg relative block w-full pl-12 pr-3 py-3 border border-gray-200 placeholder-warm-neutral text-gray-900 focus:outline-none focus:ring-2 focus:ring-sage focus:border-sage focus:z-10 sm:text-sm"
                    placeholder="Email address"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                  />
                </div>
              </div>

              {mode !== 'reset' && (
                <>
                  <div>
                    <label htmlFor="password" className="sr-only">
                      Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-warm-neutral" />
                      </div>
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                        required
                        className="appearance-none rounded-lg relative block w-full pl-12 pr-12 py-3 border border-gray-200 placeholder-warm-neutral text-gray-900 focus:outline-none focus:ring-2 focus:ring-sage focus:border-sage focus:z-10 sm:text-sm"
                        placeholder="Password"
                        value={formData.password}
                        onChange={(e) => handleInputChange('password', e.target.value)}
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-5 w-5 text-warm-neutral" />
                        ) : (
                          <Eye className="h-5 w-5 text-warm-neutral" />
                        )}
                      </button>
                    </div>
                  </div>

                  {mode === 'signup' && (
                    <div>
                      <label htmlFor="confirmPassword" className="sr-only">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Lock className="h-5 w-5 text-warm-neutral" />
                        </div>
                        <input
                          id="confirmPassword"
                          name="confirmPassword"
                          type="password"
                          autoComplete="new-password"
                          required
                          className="appearance-none rounded-lg relative block w-full pl-12 pr-3 py-3 border border-gray-200 placeholder-warm-neutral text-gray-900 focus:outline-none focus:ring-2 focus:ring-sage focus:border-sage focus:z-10 sm:text-sm"
                          placeholder="Confirm Password"
                          value={formData.confirmPassword}
                          onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                        />
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {mode === 'signin' && (
              <div className="flex items-center justify-between">
                <div className="text-sm">
                  <a
                    href="/auth/reset"
                    className="text-sage hover:text-sage/80 font-medium"
                  >
                    Forgot your password?
                  </a>
                </div>
              </div>
            )}

            <div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-sage hover:bg-sage/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sage disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                {isSubmitting ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                ) : (
                  <>
                    {mode === 'signin' && 'Sign in'}
                    {mode === 'signup' && 'Create account'}
                    {mode === 'reset' && 'Send reset email'}
                  </>
                )}
              </button>
            </div>
          </form>
          </div>
        )}
      </div>
    </div>
  );
}
