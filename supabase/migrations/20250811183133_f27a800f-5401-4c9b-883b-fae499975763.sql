-- Fix infinite recursion in user_roles policies by using security definer functions
-- The issue is that we removed security definer from functions that policies depend on

-- Create security definer functions specifically for RLS policies to avoid recursion
CREATE OR REPLACE FUNCTION public.current_user_has_admin_role()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = auth.uid()
      AND role = 'admin'::app_role
  );
$function$;

-- Update the user_roles policies to use the security definer function
DROP POLICY IF EXISTS "Admins can manage all user roles" ON public.user_roles;

CREATE POLICY "Admins can manage all user roles" 
ON public.user_roles 
FOR ALL
USING (public.current_user_has_admin_role())
WITH CHECK (public.current_user_has_admin_role());

-- Also fix the has_role_new function to be security definer for RLS usage
CREATE OR REPLACE FUNCTION public.has_role_new(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  );
$function$;

-- Update user_has_role to use security definer
CREATE OR REPLACE FUNCTION public.user_has_role(_role app_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT public.has_role_new(auth.uid(), _role);
$function$;