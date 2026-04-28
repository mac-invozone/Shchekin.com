import { useState, useEffect } from 'react';
import { Mail, User, Shield, Loader2, X } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { supabase } from '../utils/supabase/client';
import coatOfArms from 'figma:asset/f76922dbe38bc71b49e8419fe678ba74fab3e08e.png';

interface VisitorAuthProps {
  onAuthenticated: (sessionData: { email: string; name: string; sessionId: string }) => void;
  onCancel?: () => void;
}

export function VisitorAuth({ onAuthenticated, onCancel }: VisitorAuthProps) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);
  const [code, setCode] = useState('');

  // Handle OAuth callback
  useEffect(() => {
    const handleOAuthCallback = async () => {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (session?.user) {
        // User authenticated via OAuth
        const user = session.user;
        const userEmail = user.email || '';
        const userName = user.user_metadata?.full_name || user.user_metadata?.name || userEmail.split('@')[0];
        
        // Create a visitor session via the backend
        try {
          const response = await fetch(
            `https://${projectId}.supabase.co/functions/v1/make-server-20aa4810/visitor-auth/oauth-session`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${publicAnonKey}`,
              },
              body: JSON.stringify({
                email: userEmail,
                name: userName,
                provider: user.app_metadata?.provider || 'oauth',
              }),
            }
          );

          if (response.ok) {
            const data = await response.json();
            
            // Store session in localStorage
            localStorage.setItem('visitor_session', JSON.stringify({
              email: userEmail,
              name: userName,
              sessionId: data.sessionId,
              authenticatedAt: new Date().toISOString(),
            }));

            onAuthenticated({ 
              email: userEmail, 
              name: userName, 
              sessionId: data.sessionId 
            });
          }
        } catch (err) {
          console.error('OAuth session creation error:', err);
          setError('Failed to create session. Please try again.');
        }
      }
    };

    handleOAuthCallback();
  }, [supabase, onAuthenticated]);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !name) {
      setError('Please provide both email and name');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-20aa4810/visitor-auth/send-code`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ email, name }),
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to send verification code');
      }

      setVerificationSent(true);
    } catch (err) {
      console.error('Send code error:', err);
      setError(err instanceof Error ? err.message : 'Failed to send code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!code || code.length !== 6) {
      setError('Please enter the 6-digit code');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-20aa4810/visitor-auth/verify-code`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ email, code }),
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Invalid verification code');
      }

      const data = await response.json();
      
      // Store session in localStorage
      localStorage.setItem('visitor_session', JSON.stringify({
        email,
        name,
        sessionId: data.sessionId,
        authenticatedAt: new Date().toISOString(),
      }));

      onAuthenticated({ email, name, sessionId: data.sessionId });
    } catch (err) {
      console.error('Verify code error:', err);
      setError(err instanceof Error ? err.message : 'Invalid code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });

      if (error) {
        throw error;
      }

      // OAuth will redirect, so we don't need to handle response here
    } catch (err) {
      console.error('Google sign in error:', err);
      setError(err instanceof Error ? err.message : 'Failed to sign in with Google');
      setIsLoading(false);
    }
  };

  const handleAppleSignIn = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'apple',
        options: {
          redirectTo: window.location.origin,
        },
      });

      if (error) {
        throw error;
      }

      // OAuth will redirect, so we don't need to handle response here
    } catch (err) {
      console.error('Apple sign in error:', err);
      setError(err instanceof Error ? err.message : 'Failed to sign in with Apple');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4 relative overflow-hidden">
      {/* Watermark - Center */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] opacity-[0.12] pointer-events-none">
        <img 
          src={coatOfArms} 
          alt="" 
          className="w-full h-full object-contain"
        />
      </div>
      
      <div className="w-full max-w-md relative z-10">
        {/* Cancel Button */}
        {onCancel && (
          <button
            onClick={onCancel}
            className="absolute top-6 right-6 p-2 text-stone-500 hover:text-stone-700 transition-colors rounded-full hover:bg-stone-200/50"
            aria-label="Cancel"
          >
            <X className="w-6 h-6" />
          </button>
        )}

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 border border-blue-400/50 rounded-full mb-4 shadow-md">
            <Shield className="w-10 h-10 text-blue-700" />
          </div>
          <h1 className="text-2xl text-stone-800 mb-2">Verify Your Identity</h1>
          <p className="text-sm text-stone-600">
            To ensure quality conversations and prevent abuse, we need to verify you're human.
          </p>
        </div>

        {/* Form */}
        <div className="bg-stone-50 border border-stone-300 rounded-2xl p-6 shadow-md">
          {!verificationSent ? (
            <>
              {/* OAuth Buttons */}
              <div className="space-y-3 mb-6">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isLoading}
                  className="w-full py-3 bg-white text-stone-800 border border-stone-300 rounded-xl hover:bg-stone-50 hover:border-stone-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg hover:scale-[1.02] flex items-center justify-center gap-3"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Continue with Google
                </button>

                <button
                  type="button"
                  onClick={handleAppleSignIn}
                  disabled={isLoading}
                  className="w-full py-3 bg-gradient-to-br from-stone-800 to-stone-900 border border-stone-700 text-white rounded-xl hover:border-stone-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg hover:scale-[1.02] flex items-center justify-center gap-3"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                  </svg>
                  Continue with Apple
                </button>
              </div>

              {/* Divider */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-stone-300"></div>
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-3 py-1 bg-white border border-stone-300 rounded-full text-stone-600">Or continue with email</span>
                </div>
              </div>

              {/* Email Form */}
              <form onSubmit={handleSendCode} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm text-stone-700 mb-2">
                  Your Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full pl-10 pr-4 py-3 bg-white border border-stone-300 rounded-xl text-stone-800 placeholder-stone-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                    disabled={isLoading}
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-sm text-stone-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-3 bg-white border border-stone-300 rounded-xl text-stone-800 placeholder-stone-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                    disabled={isLoading}
                    required
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-300 rounded-lg">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-stone-800 text-white rounded-lg hover:bg-stone-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Sending Code...
                  </>
                ) : (
                  <>
                    <Mail className="w-5 h-5" />
                    Send Verification Code
                  </>
                )}
              </button>

              <p className="text-xs text-stone-500 text-center">
                We'll send a 6-digit code to verify your email
              </p>
              </form>
            </>
          ) : (
            <form onSubmit={handleVerifyCode} className="space-y-4">
              <div>
                <label htmlFor="code" className="block text-sm text-stone-700 mb-2">
                  Verification Code
                </label>
                <p className="text-xs text-stone-600 mb-3">
                  Enter the 6-digit code sent to <span className="text-stone-800">{email}</span>
                </p>
                <input
                  id="code"
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="w-full px-4 py-3 bg-white border border-stone-300 rounded-lg text-stone-800 text-center text-2xl tracking-widest placeholder-stone-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-colors"
                  disabled={isLoading}
                  required
                  autoFocus
                  maxLength={6}
                />
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-300 rounded-lg">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || code.length !== 6}
                className="w-full py-3 bg-stone-800 text-white rounded-lg hover:bg-stone-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <Shield className="w-5 h-5" />
                    Verify & Continue
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setVerificationSent(false);
                  setCode('');
                  setError(null);
                }}
                className="w-full py-2 text-sm text-stone-600 hover:text-stone-800 transition-colors"
                disabled={isLoading}
              >
                Use a different email
              </button>
            </form>
          )}
        </div>

        {/* Security Notice */}
        <div className="mt-6 text-center">
          <p className="text-xs text-stone-500">
            🔒 Your information is secure and will only be used to prevent abuse
          </p>
        </div>
      </div>
    </div>
  );
}
