import SIGINT from "./SIGINT";

/**
 * Admin-protected wrapper for SIGINT page
 * Protection is handled at the routing level via ProtectedRoute
 */
export default function SIGINTAdmin() {
  return <SIGINT />;
}
