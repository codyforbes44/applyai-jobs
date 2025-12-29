import { ReactNode } from 'react';
import { usePageAuth } from '@/hooks/usePageAuth';
import { type AppRole } from '@/types/common';

interface ProtectedRouteProps {
  children: ReactNode;
  requireAuth?: boolean;
  allowedRoles?: AppRole[];
  redirectTo?: string;
}

/**
 * Wrapper component for protected routes that require authentication and/or role checking.
 * Uses skeleton loading instead of blocking spinner for better UX.
 */
export function ProtectedRoute({ 
  children, 
  requireAuth = true,
  allowedRoles,
  redirectTo = '/auth'
}: ProtectedRouteProps) {
  const { loading, isAuthorized } = usePageAuth({ 
    requireAuth, 
    allowedRoles,
    redirectTo
  });

  // Show skeleton loader instead of blocking spinner
  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="animate-pulse">
          {/* Header skeleton */}
          <div className="h-16 bg-muted border-b" />
          {/* Content skeleton */}
          <div className="max-w-7xl mx-auto p-6 space-y-4">
            <div className="h-8 bg-muted rounded w-1/3" />
            <div className="h-4 bg-muted rounded w-2/3" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
              <div className="h-32 bg-muted rounded" />
              <div className="h-32 bg-muted rounded" />
              <div className="h-32 bg-muted rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // If not authorized and not loading, the hook will have already redirected
  if (!isAuthorized && !loading) {
    return null;
  }

  return <>{children}</>;
}
