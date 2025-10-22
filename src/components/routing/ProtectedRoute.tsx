import { ReactNode } from 'react';
import { usePageAuth } from '@/hooks/usePageAuth';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { type AppRole } from '@/types/common';

interface ProtectedRouteProps {
  children: ReactNode;
  requireAuth?: boolean;
  allowedRoles?: AppRole[];
  redirectTo?: string;
}

/**
 * Wrapper component for protected routes that require authentication and/or role checking.
 * Handles loading states and redirects automatically.
 */
export function ProtectedRoute({ 
  children, 
  requireAuth = true,
  allowedRoles,
  redirectTo = '/auth'
}: ProtectedRouteProps) {
  const { loading } = usePageAuth({ 
    requireAuth, 
    allowedRoles,
    redirectTo
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" text="Loading..." />
      </div>
    );
  }

  return <>{children}</>;
}
