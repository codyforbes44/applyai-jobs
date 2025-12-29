import { useAuthContext } from '@/contexts/AuthContext';

/**
 * Hook to access authentication state and actions.
 * This is a thin wrapper around useAuthContext for backwards compatibility.
 */
export function useAuth() {
  const {
    user,
    session,
    loading,
    isAuthenticated,
    signIn,
    signUp,
    signOut,
  } = useAuthContext();

  return {
    user,
    session,
    loading,
    signOut,
    signIn,
    signUp,
    isAuthenticated,
    // Legacy compatibility - rate limiting is now internal
    checkRateLimit: async () => true,
    securityEvents: [],
  };
}
