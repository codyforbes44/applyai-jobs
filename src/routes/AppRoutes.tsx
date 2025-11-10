import { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";
import { PageErrorBoundary } from "@/components/PageErrorBoundary";
import { renderRoutes, renderRedirects } from "@/components/routing/RouteRenderer";
import { publicRoutes, protectedRoutes, adminRoutes, redirects } from "@/config/routes";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";

const NotFound = lazy(() => import("@/pages/NotFound"));

/**
 * Centralized route configuration
 * All routes are now defined in src/config/routes.ts
 */
export function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      {renderRoutes(publicRoutes)}

      {/* Protected Routes */}
      {renderRoutes(protectedRoutes, true)}

      {/* Admin Routes */}
      {renderRoutes(adminRoutes, true)}

      {/* Redirects */}
      {renderRedirects(redirects)}

      {/* 404 Route */}
      <Route
        path="*"
        element={
          <PageErrorBoundary>
            <Suspense
              fallback={
                <div className="flex items-center justify-center min-h-screen">
                  <LoadingSpinner size="lg" text="Loading..." />
                </div>
              }
            >
              <NotFound />
            </Suspense>
          </PageErrorBoundary>
        }
      />
    </Routes>
  );
}
