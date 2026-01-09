import { usePageAuth } from "@/hooks/usePageAuth";
import { ResponsiveContainer } from "@/components/ui/responsive";
import { Skeleton } from "@/components/ui/skeleton";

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
      <div className="min-h-screen bg-background">
        <div className="h-14 sm:h-16 bg-muted border-b" />
        <ResponsiveContainer maxWidth="xl" padding="md" className="py-6">
          <div className="space-y-4">
            <Skeleton className="h-8 w-1/4" />
            <Skeleton className="h-64 rounded-lg" />
          </div>
        </ResponsiveContainer>
      </div>
    );
  }

  if (!isAuthorized) return null;

  return <>{children}</>;
}
