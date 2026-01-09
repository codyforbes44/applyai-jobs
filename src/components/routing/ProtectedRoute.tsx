import { ReactNode } from 'react';
import { usePageAuth } from '@/hooks/usePageAuth';
import { type AppRole } from '@/types/common';
import { ResponsiveContainer, ResponsiveGrid } from '@/components/ui/responsive';
import { Skeleton } from '@/components/ui/skeleton';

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
        {/* Header skeleton */}
        <div className="h-14 sm:h-16 bg-muted border-b" />
        {/* Content skeleton */}
        <ResponsiveContainer maxWidth="xl" padding="md" className="py-6">
          <div className="space-y-4">
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-4 w-2/3" />
            <ResponsiveGrid cols={{ mobile: 1, tabletLandscape: 3 }} gap="md" className="mt-8">
              <Skeleton className="h-32 rounded-lg" />
              <Skeleton className="h-32 rounded-lg" />
              <Skeleton className="h-32 rounded-lg" />
            </ResponsiveGrid>
          </div>
        </ResponsiveContainer>
      </div>
    );
  }

  // If not authorized and not loading, the hook will have already redirected
  if (!isAuthorized && !loading) {
    return null;
  }

  return <>{children}</>;
}
