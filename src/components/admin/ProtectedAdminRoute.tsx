import { usePageAuth } from "@/hooks/usePageAuth";

interface ProtectedAdminRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

/**
 * Wrapper component for admin routes that require authentication and role checking
 */
export function ProtectedAdminRoute({ children, requireAdmin = false }: ProtectedAdminRouteProps) {
  const { loading } = usePageAuth({ 
    requireAuth: true, 
    allowedRoles: requireAdmin ? ["admin"] : ["admin", "hr"],
    redirectTo: "/auth"
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return <>{children}</>;
}
