import { useState, useEffect } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

// Enhanced authentication hook with comprehensive security features
export function useSecureAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [securityEvents, setSecurityEvents] = useState<string[]>([]);

  // Security: Input validation
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email) && email.length <= 254;
  };

  const validatePassword = (password: string): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];
    
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    if (!/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  };

  // Security: Rate limiting check
  const checkRateLimit = async (identifier: string, attemptType: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase
        .from('auth_rate_limits')
        .select('blocked_until, attempts, first_attempt')
        .eq('identifier', identifier)
        .eq('attempt_type', attemptType)
        .maybeSingle();

      if (error) {
        console.error('Rate limit check failed:', error);
        addSecurityEvent('Rate limit check failed');
        return true; // Allow attempt if check fails
      }

      // Check if blocked
      if (data?.blocked_until && new Date(data.blocked_until) > new Date()) {
        addSecurityEvent('Rate limit exceeded');
        return false;
      }

      // Simple rate limiting logic
      const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
      if (data?.first_attempt && new Date(data.first_attempt) > fifteenMinutesAgo && (data.attempts || 0) >= 5) {
        addSecurityEvent('Rate limit exceeded');
        return false;
      }

      return true;
    } catch (error) {
      console.error('Rate limit error:', error);
      addSecurityEvent('Rate limit system error');
      return true; // Allow attempt if check fails
    }
  };

  // Security: Add security event logging
  const addSecurityEvent = (event: string) => {
    const timestamp = new Date().toISOString();
    setSecurityEvents(prev => [...prev.slice(-9), `${timestamp}: ${event}`]);
  };

  // Security: Comprehensive auth state management
  useEffect(() => {
    let mounted = true;

    // Set up auth state listener with security logging
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!mounted) return;

        addSecurityEvent(`Auth event: ${event}`);
        
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
        
        // Security: Log significant auth events
        if (event === 'SIGNED_IN') {
          addSecurityEvent('User signed in successfully');
          // Defer profile loading to prevent deadlocks
          setTimeout(() => {
            if (session?.user) {
              loadUserProfile(session.user.id);
            }
          }, 0);
        } else if (event === 'SIGNED_OUT') {
          addSecurityEvent('User signed out');
          // Clear any cached data
          setSecurityEvents([]);
        } else if (event === 'TOKEN_REFRESHED') {
          addSecurityEvent('Auth token refreshed');
        }
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (!mounted) return;
      
      if (error) {
        addSecurityEvent('Session check failed');
        console.error('Session check error:', error);
      }
      
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const loadUserProfile = async (userId: string) => {
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error && error.code !== 'PGRST116') {
        addSecurityEvent('Profile load failed');
        console.error('Error loading profile:', error);
      } else if (profile) {
        addSecurityEvent('Profile loaded successfully');
      }
    } catch (error) {
      addSecurityEvent('Profile load error');
      console.error('Error loading profile:', error);
    }
  };

  // Security: Enhanced sign in with comprehensive validation
  const secureSignIn = async (email: string, password: string) => {
    // Input validation
    if (!validateEmail(email)) {
      toast.error('Please enter a valid email address');
      return { error: { message: 'Invalid email format' } };
    }

    if (!password || password.length < 6) {
      toast.error('Password is required');
      return { error: { message: 'Password is required' } };
    }

    // Rate limiting check
    const canAttempt = await checkRateLimit(email, 'login');
    if (!canAttempt) {
      toast.error('Too many login attempts. Please try again later.');
      return { error: { message: 'Rate limit exceeded' } };
    }

    try {
      addSecurityEvent(`Sign in attempt for ${email}`);
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.toLowerCase().trim(),
        password,
      });

      if (error) {
        addSecurityEvent(`Sign in failed: ${error.message}`);
        toast.error(error.message);
        return { error };
      }

      addSecurityEvent('Sign in successful');
      return { data, error: null };
    } catch (error) {
      const errorMessage = 'An unexpected error occurred during sign in';
      addSecurityEvent(`Sign in error: ${errorMessage}`);
      toast.error(errorMessage);
      return { error: { message: errorMessage } };
    }
  };

  // Security: Enhanced sign up with validation
  const secureSignUp = async (email: string, password: string, metadata?: any) => {
    // Input validation
    if (!validateEmail(email)) {
      toast.error('Please enter a valid email address');
      return { error: { message: 'Invalid email format' } };
    }

    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      toast.error(passwordValidation.errors[0]);
      return { error: { message: passwordValidation.errors.join(', ') } };
    }

    // Rate limiting check
    const canAttempt = await checkRateLimit(email, 'signup');
    if (!canAttempt) {
      toast.error('Too many signup attempts. Please try again later.');
      return { error: { message: 'Rate limit exceeded' } };
    }

    try {
      addSecurityEvent(`Sign up attempt for ${email}`);
      
      const { data, error } = await supabase.auth.signUp({
        email: email.toLowerCase().trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
          data: {
            ...metadata,
            signup_timestamp: new Date().toISOString(),
            signup_ip: 'client-side' // Would be set server-side in production
          }
        }
      });

      if (error) {
        addSecurityEvent(`Sign up failed: ${error.message}`);
        toast.error(error.message);
        return { error };
      }

      if (data.user && !data.session) {
        addSecurityEvent('Sign up successful - confirmation email sent');
        toast.success('Check your email for the confirmation link!');
      } else {
        addSecurityEvent('Sign up successful');
      }

      return { data, error: null };
    } catch (error) {
      const errorMessage = 'An unexpected error occurred during sign up';
      addSecurityEvent(`Sign up error: ${errorMessage}`);
      toast.error(errorMessage);
      return { error: { message: errorMessage } };
    }
  };

  // Security: Enhanced sign out with cleanup
  const secureSignOut = async () => {
    try {
      addSecurityEvent('Sign out initiated');
      
      const cleanupAuthState = () => {
        Object.keys(localStorage).forEach((key) => {
          if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
            localStorage.removeItem(key);
          }
        });
        Object.keys(sessionStorage || {}).forEach((key) => {
          if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
            sessionStorage.removeItem(key);
          }
        });
      };

      cleanupAuthState();
      
      try {
        await supabase.auth.signOut({ scope: 'global' });
        addSecurityEvent('Sign out successful');
      } catch (err) {
        addSecurityEvent('Sign out partial - auth state cleared');
      }

      // Clear security events
      setSecurityEvents([]);
      
      window.location.href = '/auth';
    } catch (error) {
      addSecurityEvent('Sign out error');
      console.error('Error signing out:', error);
    }
  };

  return {
    user,
    session,
    loading,
    securityEvents,
    signIn: secureSignIn,
    signUp: secureSignUp,
    signOut: secureSignOut,
    checkRateLimit,
    validateEmail,
    validatePassword,
    isAuthenticated: !!user,
  };
}