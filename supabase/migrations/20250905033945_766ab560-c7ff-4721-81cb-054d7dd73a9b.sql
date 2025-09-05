
-- 1) Ensure RLS is enabled (idempotent)
ALTER TABLE public.auth_rate_limits ENABLE ROW LEVEL SECURITY;

-- 2) Drop overly-permissive policy
DROP POLICY IF EXISTS "System can manage rate limits" ON public.auth_rate_limits;

-- 3) Admins can read the rate limit table (for investigations only)
CREATE POLICY "Admins can read auth rate limits"
ON public.auth_rate_limits
FOR SELECT
USING (current_user_has_admin_role());

-- 4) Service role can manage rate limits (used by edge functions and SECURITY DEFINER RPCs)
CREATE POLICY "Service role can manage auth rate limits"
ON public.auth_rate_limits
FOR ALL
USING ((auth.jwt() ->> 'role') = 'service_role')
WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');

-- 5) Performance index for lookups by identifier + attempt_type
CREATE INDEX IF NOT EXISTS idx_auth_rate_limits_identifier_attempt_type
  ON public.auth_rate_limits (identifier, attempt_type);
