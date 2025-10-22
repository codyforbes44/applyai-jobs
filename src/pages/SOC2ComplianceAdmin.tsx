import SOC2Compliance from "./SOC2Compliance";

/**
 * Admin-protected wrapper for SOC2 Compliance page
 * Protection is handled at the routing level via ProtectedRoute
 */
export default function SOC2ComplianceAdmin() {
  return <SOC2Compliance />;
}
