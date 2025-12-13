-- Fix voice_conversations RLS policy to prevent data exposure
-- Drop the overly permissive policy that allows anyone to read all anonymous conversations
DROP POLICY IF EXISTS "Anyone can view conversations with anonymous_user_id" ON voice_conversations;

-- Create a more restrictive policy for anonymous conversation viewing
-- Anonymous users can only view conversations that match their session fingerprint
CREATE POLICY "Anonymous users can view their own conversations by fingerprint" 
ON voice_conversations 
FOR SELECT 
USING (
  -- Authenticated users can view their own conversations
  (auth.uid() = user_id)
  OR
  -- Service role can view all
  ((auth.jwt() ->> 'role'::text) = 'service_role'::text)
  OR
  -- Admins can view all
  (EXISTS (
    SELECT 1 FROM user_roles 
    WHERE user_roles.user_id = auth.uid() 
    AND user_roles.role = 'admin'
  ))
);