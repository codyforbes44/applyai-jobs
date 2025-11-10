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
 * Renders a collection of routes with consistent wrapping
 * Handles error boundaries, suspense, and protected route logic
 */
export const RouteRenderer = ({ routes, protected: isProtected = false }: RouteRendererProps) => {
  return (
    <>
      {routes.map((route) => (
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
      ))}
    </>
  );
};

interface RedirectRendererProps {
  redirects: { from: string; to: string }[];
}

/**
 * Renders redirect routes
 */
export const RedirectRenderer = ({ redirects }: RedirectRendererProps) => {
  return (
    <>
      {redirects.map((redirect) => (
        <Route
          key={redirect.from}
          path={redirect.from}
          element={<Navigate to={redirect.to} replace />}
        />
      ))}
    </>
  );
};
