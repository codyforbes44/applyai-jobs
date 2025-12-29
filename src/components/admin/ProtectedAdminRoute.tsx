import { usePageAuth } from "@/hooks/usePageAuth";

interface ProtectedAdminRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

/**
 * Wrapper component for admin routes that require authentication and role checking.
 * Uses skeleton loading instead of blocking spinner.
 */
export function ProtectedAdminRoute({ children, requireAdmin = false }: ProtectedAdminRouteProps) {
  const { loading, isAuthorized } = usePageAuth({ 
    requireAuth: true, 
    allowedRoles: requireAdmin ? ["admin"] : ["admin", "hr"],
    redirectTo: "/auth"
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-background animate-pulse">
        <div className="h-16 bg-muted border-b" />
        <div className="max-w-7xl mx-auto p-6 space-y-4">
          <div className="h-8 bg-muted rounded w-1/4" />
          <div className="h-64 bg-muted rounded" />
        </div>
      </div>
    );
  }

  if (!isAuthorized) return null;

  return <>{children}</>;
}
