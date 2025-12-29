import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '@/contexts/AuthContext';

/**
 * Hook to require authentication and redirect to auth page if not authenticated.
 * Uses the shared AuthContext to avoid duplicate session fetches.
 */
export function useRequireAuth() {
  const { user, loading } = useAuthContext();
  const navigate = useNavigate();
  const checkUserRef = useRef(false);

  useEffect(() => {
    // Only check once to prevent redirect loops
    if (checkUserRef.current) return;
    
    if (!user && !loading) {
      checkUserRef.current = true;
      navigate('/auth', { replace: true });
    }
  }, [user, loading, navigate]);

  return { user, loading };
}
