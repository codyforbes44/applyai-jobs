-- Fix Function Search Path Security Issues
-- Update functions to have secure search paths

-- Update existing functions to have secure search path
DROP FUNCTION IF EXISTS public.current_user_has_admin_role();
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

DROP FUNCTION IF EXISTS public.has_role(text);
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

DROP FUNCTION IF EXISTS public.get_current_user_role_secure();
CREATE OR REPLACE FUNCTION public.get_current_user_role_secure()
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path = public, auth
AS $function$
  SELECT (role)::text
  FROM public.user_roles
  WHERE user_id = auth.uid()
  ORDER BY CASE role
    WHEN 'admin' THEN 1
    WHEN 'hr' THEN 2
    WHEN 'employer' THEN 3
    WHEN 'jobseeker' THEN 4
    ELSE 99
  END
  LIMIT 1;
$function$;

DROP FUNCTION IF EXISTS public.get_user_role(uuid);
CREATE OR REPLACE FUNCTION public.get_user_role(user_id uuid)
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path = public
AS $function$
  SELECT (role)::text
  FROM public.user_roles
  WHERE public.user_roles.user_id = $1
  ORDER BY CASE role
    WHEN 'admin' THEN 1
    WHEN 'hr' THEN 2
    WHEN 'employer' THEN 3
    WHEN 'jobseeker' THEN 4
    ELSE 99
  END
  LIMIT 1;
$function$;