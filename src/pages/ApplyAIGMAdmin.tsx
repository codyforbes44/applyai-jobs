import { usePageAuth } from "@/hooks/usePageAuth";
import ApplyAIGM from "./ApplyAIGM";

/**
 * Admin-protected wrapper for AIApply GM page
 */
export default function ApplyAIGMAdmin() {
  const { loading } = usePageAuth({ 
    requireAuth: true, 
    allowedRoles: ["admin"],
    redirectTo: "/dashboard"
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return <ApplyAIGM />;
}
