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
  const { hasAnyRole, loading: rolesLoading, isAdmin } = useUserRoles();
  const navigate = useNavigate();

  // Calculate if we're ready to make authorization decisions
  const isReady = !authLoading && !rolesLoading;

  useEffect(() => {
    // Don't redirect while loading - wait for BOTH auth and roles
    if (!isReady) {
      console.log('🔄 usePageAuth loading...', { 
        authLoading, 
        rolesLoading,
        user: user?.email,
        isAdmin 
      });
      return;
    }

    console.log('🔐 usePageAuth ready - performing authorization check:', { 
      user: user?.email, 
      requireAuth, 
      allowedRoles, 
      isAdmin,
      redirectTo 
    });

    // Check authentication requirement
    if (requireAuth && !user) {
      console.log('❌ Not authenticated, redirecting to:', redirectTo);
      navigate(redirectTo);
      return;
    }

    // Check role requirements (admins bypass)
    if (allowedRoles && user && !isAdmin && !hasAnyRole(allowedRoles)) {
      console.log('❌ Role check failed. isAdmin:', isAdmin, 'hasAnyRole:', hasAnyRole(allowedRoles));
      console.log('Redirecting to /dashboard');
      navigate('/dashboard'); // Redirect to safe page if role not allowed
      return;
    }

    console.log('✅ Access granted');
    // navigate, hasAnyRole, and isAdmin are stable and don't need to be in deps
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, isReady, requireAuth, allowedRoles, redirectTo]);

  return {
    user,
    loading: !isReady, // Only consider ready when BOTH are loaded
    isAuthorized: !requireAuth || (user && (isAdmin || !allowedRoles || hasAnyRole(allowedRoles || [])))
  };
}