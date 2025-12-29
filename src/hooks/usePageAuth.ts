import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '@/contexts/AuthContext';
import { type AppRole } from '@/types/common';

interface UsePageAuthOptions {
  requireAuth?: boolean;
  allowedRoles?: AppRole[];
  redirectTo?: string;
}

/**
 * Hook for page-level authentication and authorization.
 * Uses the shared AuthContext to avoid duplicate session fetches.
 */
export function usePageAuth({ 
  requireAuth = false, 
  allowedRoles, 
  redirectTo = '/auth' 
}: UsePageAuthOptions = {}) {
  const { user, loading: authLoading, rolesLoading, hasAnyRole, isAdmin } = useAuthContext();
  const navigate = useNavigate();

  // Ready when both auth and roles are loaded
  const isReady = !authLoading && !rolesLoading;

  useEffect(() => {
    if (!isReady) return;

    // Check authentication requirement
    if (requireAuth && !user) {
      navigate(redirectTo);
      return;
    }

    // Check role requirements (admins bypass)
    if (allowedRoles && user && !isAdmin && !hasAnyRole(allowedRoles)) {
      navigate('/dashboard');
      return;
    }
  }, [user, isReady, requireAuth, allowedRoles, redirectTo, navigate, isAdmin, hasAnyRole]);

  return {
    user,
    loading: !isReady,
    isAuthorized: !requireAuth || (user && (isAdmin || !allowedRoles || hasAnyRole(allowedRoles || [])))
  };
}
