import { usePageAuth } from "@/hooks/usePageAuth";
import SOC2Compliance from "./SOC2Compliance";

/**
 * Admin-protected wrapper for SOC2 Compliance page
 */
export default function SOC2ComplianceAdmin() {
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

  return <SOC2Compliance />;
}
