import { createContext, useContext, useState, useEffect, ReactNode, useCallback, useMemo } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { createComponentLogger } from '@/utils/logger';
import { validateEmail, validatePassword } from '@/utils/validation';
import { RATE_LIMITS } from '@/config/constants';
import { toast } from 'sonner';

const logger = createComponentLogger('AuthContext');

export type AppRole = 'admin' | 'hr' | 'jobseeker' | 'employer' | 'unauthorized';

interface AuthContextType {
  // Auth state
  user: User | null;
  session: Session | null;
  loading: boolean;
  isAuthenticated: boolean;
  
  // Role state
  userRoles: AppRole[];
  rolesLoading: boolean;
  hasRole: (role: AppRole) => boolean;
  hasAnyRole: (roles: AppRole[]) => boolean;
  getPrimaryRole: () => AppRole | null;
  isAdmin: boolean;
  isHR: boolean;
  isEmployer: boolean;
  isJobseeker: boolean;
  
  // Auth actions
  signIn: (email: string, password: string) => Promise<{ error?: { message: string } }>;
  signUp: (email: string, password: string, metadata?: any) => Promise<{ error?: { message: string } }>;
  signOut: () => Promise<void>;
  
  // Role actions (admin)
  addUserRole: (userId: string, role: AppRole) => Promise<void>;
  removeUserRole: (userId: string, role: AppRole) => Promise<void>;
  reloadRoles: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [userRoles, setUserRoles] = useState<AppRole[]>([]);
  const [rolesLoading, setRolesLoading] = useState(true);

  // Load user roles
  const loadUserRoles = useCallback(async (userId: string) => {
    try {
      setRolesLoading(true);
      
      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId);

      if (error) throw error;
      
      const roles = data?.map(r => ((r as any).role === 'candidate' ? 'jobseeker' : r.role)) || [];
      setUserRoles(roles as AppRole[]);
    } catch (error) {
      console.error('Error loading user roles:', error);
      setUserRoles([]);
    } finally {
      setRolesLoading(false);
    }
  }, []);

  // Initialize auth state
  useEffect(() => {
    let initialized = false;

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!initialized) {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
        initialized = true;
        
        // Load roles if user exists
        if (session?.user) {
          loadUserRoles(session.user.id);
        } else {
          setRolesLoading(false);
        }
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (initialized) {
          setLoading(false);
        }
        
        // Defer role loading
        if (session?.user) {
          setTimeout(() => {
            loadUserRoles(session.user.id);
          }, 0);
        } else {
          setUserRoles([]);
          setRolesLoading(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [loadUserRoles]);

  // Rate limiting
  const checkRateLimit = async (identifier: string, attemptType: 'login' | 'signup'): Promise<boolean> => {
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
        logger.warn('Rate limit check failed', { identifier, attemptType });
        return true;
      }

      return data || false;
    } catch (error) {
      logger.error('Rate limit error', { error });
      return true;
    }
  };

  // Sign in
  const signIn = useCallback(async (email: string, password: string) => {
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

    const canAttempt = await checkRateLimit(email, 'login');
    if (!canAttempt) {
      toast.error('Too many login attempts. Please try again later.');
      return { error: { message: 'Rate limit exceeded' } };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) {
        toast.error(error.message);
        return { error };
      }

      return { data, error: undefined };
    } catch (error) {
      const errorMessage = 'An unexpected error occurred during sign in';
      toast.error(errorMessage);
      return { error: { message: errorMessage } };
    }
  }, []);

  // Sign up
  const signUp = useCallback(async (email: string, password: string, metadata?: any) => {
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

      return { data, error: undefined };
    } catch (error) {
      const errorMessage = 'An unexpected error occurred during sign up';
      toast.error(errorMessage);
      return { error: { message: errorMessage } };
    }
  }, []);

  // Sign out
  const signOut = useCallback(async () => {
    try {
      // Clean up auth state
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
      
      try {
        await supabase.auth.signOut({ scope: 'global' });
      } catch (err) {
        // Ignore errors
      }

      window.location.href = '/auth';
    } catch (error) {
      logger.error('Error signing out', { error });
    }
  }, []);

  // Role helpers
  const hasRole = useCallback((role: AppRole): boolean => {
    return userRoles.includes(role);
  }, [userRoles]);

  const hasAnyRole = useCallback((roles: AppRole[]): boolean => {
    return roles.some(role => userRoles.includes(role));
  }, [userRoles]);

  const getPrimaryRole = useCallback((): AppRole | null => {
    const rolePriority: AppRole[] = ['admin', 'hr', 'employer', 'jobseeker'];
    for (const role of rolePriority) {
      if (userRoles.includes(role)) {
        return role;
      }
    }
    return userRoles[0] || null;
  }, [userRoles]);

  // Admin role management
  const addUserRole = useCallback(async (userId: string, role: AppRole) => {
    if (role === 'unauthorized') {
      toast.error('Unauthorized role cannot be manually assigned');
      return;
    }
    
    try {
      const { error } = await supabase
        .from('user_roles')
        .insert({ user_id: userId, role: role as any });

      if (error) throw error;

      toast.success(`Role ${role} added successfully`);
      
      if (userId === user?.id) {
        await loadUserRoles(userId);
      }
    } catch (error) {
      console.error('Error adding user role:', error);
      toast.error('Failed to add role');
      throw error;
    }
  }, [user, loadUserRoles]);

  const removeUserRole = useCallback(async (userId: string, role: AppRole) => {
    if (role === 'unauthorized') {
      toast.error('Unauthorized role cannot be manually removed');
      return;
    }
    
    try {
      const { error } = await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', userId)
        .eq('role', role as any);

      if (error) throw error;

      toast.success(`Role ${role} removed successfully`);
      
      if (userId === user?.id) {
        await loadUserRoles(userId);
      }
    } catch (error) {
      console.error('Error removing user role:', error);
      toast.error('Failed to remove role');
      throw error;
    }
  }, [user, loadUserRoles]);

  const reloadRoles = useCallback(async () => {
    if (user) {
      await loadUserRoles(user.id);
    }
  }, [user, loadUserRoles]);

  // Memoized role flags
  const isAdmin = useMemo(() => userRoles.includes('admin'), [userRoles]);
  const isHR = useMemo(() => userRoles.includes('hr'), [userRoles]);
  const isEmployer = useMemo(() => userRoles.includes('employer'), [userRoles]);
  const isJobseeker = useMemo(() => userRoles.includes('jobseeker'), [userRoles]);

  const value = useMemo(() => ({
    user,
    session,
    loading,
    isAuthenticated: !!user,
    userRoles,
    rolesLoading,
    hasRole,
    hasAnyRole,
    getPrimaryRole,
    isAdmin,
    isHR,
    isEmployer,
    isJobseeker,
    signIn,
    signUp,
    signOut,
    addUserRole,
    removeUserRole,
    reloadRoles,
  }), [
    user, session, loading, userRoles, rolesLoading,
    hasRole, hasAnyRole, getPrimaryRole,
    isAdmin, isHR, isEmployer, isJobseeker,
    signIn, signUp, signOut, addUserRole, removeUserRole, reloadRoles
  ]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
}
