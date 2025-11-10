import { useState, useEffect } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { createComponentLogger } from '@/utils/logger';
import { validateEmail, validatePassword } from '@/utils/validation';
import { RATE_LIMITS } from '@/config/constants';

const logger = createComponentLogger('useAuth');

interface UseAuthOptions {
  enableValidation?: boolean;
  enableSecurityLogging?: boolean;
}

interface SignInOptions {
  skipValidation?: boolean;
}

interface SignUpOptions {
  skipValidation?: boolean;
  metadata?: any;
}

export function useAuth(options: UseAuthOptions = {}) {
  const { enableValidation = true, enableSecurityLogging = true } = options;
  
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [securityEvents, setSecurityEvents] = useState<string[]>([]);

  // Add security event to history
  const addSecurityEvent = (event: string) => {
    if (!enableSecurityLogging) return;
    setSecurityEvents(prev => [...prev.slice(-9), event]);
  };

  // Security: Rate limiting for auth attempts using secure RPC
  const checkRateLimit = async (
    identifier: string, 
    attemptType: 'login' | 'signup'
  ): Promise<boolean> => {
    try {
      const limits = attemptType === 'login' ? RATE_LIMITS.LOGIN : RATE_LIMITS.SIGNUP;
      
      const { data, error } = await supabase.rpc('check_rate_limit', {
        p_identifier: identifier,
        p_attempt_type: attemptType,
        p_max_attempts: limits.max,
        p_window_minutes: limits.windowMinutes,
        p_block_minutes: limits.blockMinutes
      });

      if (error) {
        logger.warn('Rate limit check failed', { identifier, attemptType, error: error.message });
        return true; // Allow attempt if check fails
      }

      return data || false;
    } catch (error) {
      logger.error('Rate limit error', { error, identifier, attemptType });
      return true; // Allow attempt if check fails
    }
  };

  useEffect(() => {
    let initialized = false;

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!initialized) {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
        initialized = true;
      }
    });

    // Set up auth state listener for changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        if (initialized) {
          setLoading(false);
        }
        
        // Defer profile loading to prevent deadlocks
        if (event === 'SIGNED_IN' && session?.user) {
          setTimeout(() => {
            loadUserProfile(session.user.id);
          }, 0);
        }
      }
    );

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

  // Enhanced sign in with rate limiting, validation, and security logging
  const signIn = async (email: string, password: string, options: SignInOptions = {}) => {
    const { skipValidation = false } = options;

    // Input validation
    if (enableValidation && !skipValidation) {
      const emailValidation = validateEmail(email);
      if (!emailValidation.isValid) {
        toast.error(emailValidation.error || 'Invalid email');
        return { error: { message: emailValidation.error || 'Invalid email' } };
      }

      const passwordValidation = validatePassword(password);
      if (!passwordValidation.isValid) {
        toast.error('Invalid password format');
        return { error: { message: 'Invalid password format' } };
      }
    }
    // Security: Check rate limit before attempting sign in
    const canAttempt = await checkRateLimit(email, 'login');
    if (!canAttempt) {
      addSecurityEvent('Rate limit exceeded - login');
      toast.error('Too many login attempts. Please try again later.');
      return { error: { message: 'Rate limit exceeded' } };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        addSecurityEvent(`Failed login: ${email}`);
        
        // Log failed login attempt to security events
        if (enableSecurityLogging) {
          try {
            await supabase.from('security_events').insert({
              event_type: 'failed_login',
              event_details: { email, error: error.message }
            });
          } catch (logError) {
            logger.error('Failed to log security event', { logError });
          }
        }
        
        toast.error(error.message);
        return { error };
      }

      // Log successful login
      if (data.user) {
        addSecurityEvent(`Successful login: ${email}`);
        
        if (enableSecurityLogging) {
          try {
            await supabase.from('security_events').insert({
              event_type: 'successful_login',
              event_details: { email }
            });
          } catch (logError) {
            logger.error('Failed to log security event', { logError });
          }
        }
      }

      return { data, error: null };
    } catch (error) {
      const errorMessage = 'An unexpected error occurred during sign in';
      toast.error(errorMessage);
      return { error: { message: errorMessage } };
    }
  };

  // Enhanced sign up with rate limiting and validation
  const signUp = async (email: string, password: string, options: SignUpOptions = {}) => {
    const { skipValidation = false, metadata } = options;

    // Input validation
    if (enableValidation && !skipValidation) {
      const emailValidation = validateEmail(email);
      if (!emailValidation.isValid) {
        toast.error(emailValidation.error || 'Invalid email');
        return { error: { message: emailValidation.error || 'Invalid email' } };
      }

      const passwordValidation = validatePassword(password);
      if (!passwordValidation.isValid) {
        const errorMsg = passwordValidation.errors[0] || 'Invalid password format';
        toast.error(errorMsg);
        return { error: { message: errorMsg } };
      }
    }
    // Security: Check rate limit before attempting sign up
    const canAttempt = await checkRateLimit(email, 'signup');
    if (!canAttempt) {
      addSecurityEvent('Rate limit exceeded - signup');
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
        addSecurityEvent(`Failed signup: ${email}`);
        toast.error(error.message);
        return { error };
      }

      if (data.user) {
        addSecurityEvent(`Successful signup: ${email}`);
        
        if (!data.session) {
          toast.success('Check your email for the confirmation link!');
        }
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
    securityEvents: enableSecurityLogging ? securityEvents : [],
  };
}