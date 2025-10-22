import Security from "./Security";

/**
 * Admin-protected wrapper for Security page
 * Protection is handled at the routing level via ProtectedRoute
 */
export default function SecurityAdmin() {
  return <Security />;
}
