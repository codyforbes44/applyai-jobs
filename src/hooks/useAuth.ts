import { useState, useEffect } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { createComponentLogger } from '@/utils/logger';

const logger = createComponentLogger('useAuth');

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // Security: Rate limiting for auth attempts
  const checkRateLimit = async (identifier: string, attemptType: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase
        .from('auth_rate_limits')
        .select('blocked_until, attempts, first_attempt')
        .eq('identifier', identifier)
        .eq('attempt_type', attemptType)
        .maybeSingle();

      if (error) {
        logger.warn('Rate limit check failed', { identifier, attemptType, error: error.message });
        return true; // Allow attempt if check fails
      }

      // Check if blocked
      if (data?.blocked_until && new Date(data.blocked_until) > new Date()) {
        return false;
      }

      // Simple rate limiting logic
      const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
      if (data?.first_attempt && new Date(data.first_attempt) > fifteenMinutesAgo && (data.attempts || 0) >= 5) {
        return false;
      }

      return true;
    } catch (error) {
      logger.error('Rate limit error', { error, identifier, attemptType });
      return true; // Allow attempt if check fails
    }
  };

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
        
        // Defer profile loading to prevent deadlocks
        if (event === 'SIGNED_IN' && session?.user) {
          setTimeout(() => {
            loadUserProfile(session.user.id);
          }, 0);
        }
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUserProfile = async (userId: string) => {
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error && error.code !== 'PGRST116') {
        logger.error('Error loading profile', { error: error.message, userId });
      }
    } catch (error) {
      logger.error('Error loading profile', { error, userId });
    }
  };

  const signOut = async () => {
    try {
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
      } catch (err) {
        // Ignore errors
      }

      window.location.href = '/auth';
    } catch (error) {
      logger.error('Error signing out', { error });
    }
  };

  // Enhanced sign in with rate limiting and security logging
  const signIn = async (email: string, password: string) => {
    // Security: Check rate limit before attempting sign in
    const canAttempt = await checkRateLimit(email, 'login');
    if (!canAttempt) {
      toast.error('Too many login attempts. Please try again later.');
      return { error: { message: 'Rate limit exceeded' } };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        // Log failed login attempt to security events
        try {
          await supabase.from('security_events').insert({
            event_type: 'failed_login',
            event_details: { email, error: error.message }
          });
        } catch (logError) {
          logger.error('Failed to log security event', { logError });
        }
        
        toast.error(error.message);
        return { error };
      }

      // Log successful login
      if (data.user) {
        try {
          await supabase.from('security_events').insert({
            event_type: 'successful_login',
            event_details: { email }
          });
        } catch (logError) {
          logger.error('Failed to log security event', { logError });
        }
      }

      return { data, error: null };
    } catch (error) {
      const errorMessage = 'An unexpected error occurred during sign in';
      toast.error(errorMessage);
      return { error: { message: errorMessage } };
    }
  };

  // Enhanced sign up with rate limiting
  const signUp = async (email: string, password: string, metadata?: any) => {
    // Security: Check rate limit before attempting sign up
    const canAttempt = await checkRateLimit(email, 'signup');
    if (!canAttempt) {
      toast.error('Too many signup attempts. Please try again later.');
      return { error: { message: 'Rate limit exceeded' } };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
          data: metadata || {}
        }
      });

      if (error) {
        toast.error(error.message);
        return { error };
      }

      if (data.user && !data.session) {
        toast.success('Check your email for the confirmation link!');
      }

      return { data, error: null };
    } catch (error) {
      const errorMessage = 'An unexpected error occurred during sign up';
      toast.error(errorMessage);
      return { error: { message: errorMessage } };
    }
  };

  return {
    user,
    session,
    loading,
    signOut,
    signIn,
    signUp,
    checkRateLimit,
    isAuthenticated: !!user,
  };
}