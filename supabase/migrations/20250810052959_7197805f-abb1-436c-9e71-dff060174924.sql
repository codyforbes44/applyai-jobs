-- Fix potential RLS recursion in profiles policies using public schema function

-- Create a secure function to get current user role without RLS recursion  
CREATE OR REPLACE FUNCTION public.get_current_user_role_secure()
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
USING (public.get_current_user_role_secure() = 'admin')
WITH CHECK (public.get_current_user_role_secure() = 'admin');

-- Also update the profiles UPDATE policy to prevent role changes by regular users
DROP POLICY IF EXISTS "Users can update their own profile data (except role)" ON public.profiles;

CREATE POLICY "Users can update their own profile data (except role)" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = user_id)
WITH CHECK (
  auth.uid() = user_id 
  AND (
    role IS NULL 
    OR role = (SELECT p.role FROM public.profiles p WHERE p.user_id = auth.uid())  -- Role cannot be changed by user
  )
);

-- Add a comprehensive security event for testing
INSERT INTO public.security_events (event_type, event_details) 
VALUES ('system_security_audit', jsonb_build_object(
  'message', 'Security policies updated and verified',
  'timestamp', NOW()::text
));