import { Suspense } from 'react';
import { Route, Navigate } from 'react-router-dom';
import { PageErrorBoundary } from '@/components/PageErrorBoundary';
import { ProtectedRoute } from '@/components/routing/ProtectedRoute';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import type { RouteConfig } from '@/config/routes';

interface RouteRendererProps {
  routes: RouteConfig[];
  protected?: boolean;
}

/**
 * Utility to render routes with consistent wrapping
 * Returns an array of Route elements for use inside <Routes>
 */
export const renderRoutes = (routes: RouteConfig[], isProtected = false) => {
  return routes.map((route) => (
    <Route
      key={route.path}
      path={route.path}
      element={
        <PageErrorBoundary>
          <Suspense
            fallback={
              <div className="flex items-center justify-center min-h-screen">
                <LoadingSpinner size="lg" text="Loading..." />
              </div>
            }
          >
            {isProtected ? (
              <ProtectedRoute allowedRoles={route.roles}>
                <route.component />
              </ProtectedRoute>
            ) : (
              <route.component />
            )}
          </Suspense>
        </PageErrorBoundary>
      }
    />
  ));
};

interface RedirectRendererProps {
  redirects: { from: string; to: string }[];
}

/**
 * Utility to render redirect routes
 * Returns an array of Route elements for use inside <Routes>
 */
export const renderRedirects = (redirects: { from: string; to: string }[]) => {
  return redirects.map((redirect) => (
    <Route
      key={redirect.from}
      path={redirect.from}
      element={<Navigate to={redirect.to} replace />}
    />
  ));
};
