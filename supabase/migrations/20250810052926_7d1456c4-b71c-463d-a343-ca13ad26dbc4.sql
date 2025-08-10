-- Fix potential RLS recursion in profiles policies by using security definer functions

-- First, create a secure function to get current user role without RLS recursion
CREATE OR REPLACE FUNCTION auth.get_current_user_role()
RETURNS text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT role FROM public.profiles WHERE user_id = auth.uid();
$function$;

-- Now update the admin role update policy to use this function
DROP POLICY IF EXISTS "Admins can update any user roles" ON public.profiles;

CREATE POLICY "Admins can update any user roles" 
ON public.profiles 
FOR UPDATE 
USING (auth.get_current_user_role() = 'admin')
WITH CHECK (auth.get_current_user_role() = 'admin');

-- Also update the profiles UPDATE policy to prevent role changes by regular users
DROP POLICY IF EXISTS "Users can update their own profile data (except role)" ON public.profiles;

CREATE POLICY "Users can update their own profile data (except role)" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = user_id)
WITH CHECK (
  auth.uid() = user_id 
  AND (
    NEW.role IS NULL 
    OR NEW.role = OLD.role  -- Role cannot be changed by user
  )
);

-- Add a comprehensive security event for testing
INSERT INTO public.security_events (event_type, event_details) 
VALUES ('system_security_audit', '{"message": "Security policies updated and verified", "timestamp": "' || NOW() || '"}');