import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './useAuth';
import { useUserRoles } from './useUserRoles';
import { type AppRole } from '@/types/common';

interface UsePageAuthOptions {
  requireAuth?: boolean;
  allowedRoles?: AppRole[];
  redirectTo?: string;
}

export function usePageAuth({ 
  requireAuth = false, 
  allowedRoles, 
  redirectTo = '/auth' 
}: UsePageAuthOptions = {}) {
  const { user, loading: authLoading } = useAuth();
  const { hasAnyRole, loading: rolesLoading } = useUserRoles();
  const navigate = useNavigate();

  useEffect(() => {
    // Don't redirect while loading
    if (authLoading || rolesLoading) return;

    // Check authentication requirement
    if (requireAuth && !user) {
      navigate(redirectTo);
      return;
    }

    // Check role requirements
    if (allowedRoles && user && !hasAnyRole(allowedRoles)) {
      navigate('/dashboard'); // Redirect to safe page if role not allowed
      return;
    }
  }, [user, authLoading, rolesLoading, requireAuth, allowedRoles, navigate, redirectTo, hasAnyRole]);

  return {
    user,
    loading: authLoading || rolesLoading,
    isAuthorized: !requireAuth || (user && (!allowedRoles || hasAnyRole(allowedRoles || [])))
  };
}