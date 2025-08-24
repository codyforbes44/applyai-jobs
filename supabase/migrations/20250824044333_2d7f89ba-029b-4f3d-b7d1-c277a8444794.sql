-- Fix Function Search Path Security Issues with CASCADE
-- Update functions to have secure search paths, handling dependencies

-- Update existing functions to have secure search path
-- Drop and recreate functions with CASCADE to handle dependencies
DROP FUNCTION IF EXISTS public.current_user_has_admin_role() CASCADE;
CREATE OR REPLACE FUNCTION public.current_user_has_admin_role()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path = public, auth
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = auth.uid()
      AND role = 'admin'::app_role
  );
$function$;

DROP FUNCTION IF EXISTS public.has_role(text) CASCADE;
CREATE OR REPLACE FUNCTION public.has_role(required_role text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path = public, auth
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = auth.uid()
      AND role = required_role::app_role
  );
$function$;

-- Recreate the dropped policies after function updates
CREATE POLICY "Admins can update user roles" ON public.profiles
FOR UPDATE USING (public.current_user_has_admin_role())
WITH CHECK (public.current_user_has_admin_role());

CREATE POLICY "Users can view roles" ON public.user_roles
FOR SELECT USING (
  auth.uid() = user_id OR public.current_user_has_admin_role()
);

CREATE POLICY "Admins can manage user roles" ON public.user_roles
FOR ALL USING (public.current_user_has_admin_role())
WITH CHECK (public.current_user_has_admin_role());