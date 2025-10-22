import ApplyAIGM from "./ApplyAIGM";

/**
 * Admin-protected wrapper for AIApply GM page
 * Protection is handled at the routing level via ProtectedRoute
 */
export default function ApplyAIGMAdmin() {
  return <ApplyAIGM />;
}
