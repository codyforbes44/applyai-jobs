-- Add a restrictive policy that explicitly requires authentication for SELECT
-- This acts as a defense-in-depth guard ensuring no unauthenticated access is possible
-- Users must pass this check AND one of the permissive policies (admin, HR, or employer)
CREATE POLICY "Deny public read access to applications"
ON applications
AS RESTRICTIVE
FOR SELECT
TO public
USING (auth.uid() IS NOT NULL);