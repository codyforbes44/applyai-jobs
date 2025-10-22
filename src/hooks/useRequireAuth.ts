import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './useAuth';

/**
 * Hook to require authentication and redirect to auth page if not authenticated
 */
export function useRequireAuth() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const checkUserRef = useRef(false);

  useEffect(() => {
    // Only check once to prevent redirect loops
    if (checkUserRef.current) return;
    
    if (!user && !loading) {
      checkUserRef.current = true;
      navigate('/auth', { replace: true });
    }
    // navigate is stable from react-router-dom, doesn't need to be in deps
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, loading]);

  return { user, loading };
}
