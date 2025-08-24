-- Fix remaining function search path security issues

-- Update all other security-related functions to have secure search paths
DROP FUNCTION IF EXISTS public.get_current_user_role_secure() CASCADE;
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

DROP FUNCTION IF EXISTS public.get_user_role(uuid) CASCADE;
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

-- Update other functions to have secure search paths
DROP FUNCTION IF EXISTS public.assign_default_jobseeker_role() CASCADE;
CREATE OR REPLACE FUNCTION public.assign_default_jobseeker_role()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
BEGIN
  -- Assign jobseeker role to new profiles by default
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.user_id, 'jobseeker'::app_role)
  ON CONFLICT (user_id, role) DO NOTHING;
  
  RETURN NEW;
END;
$function$;

DROP FUNCTION IF EXISTS public.update_updated_at_column() CASCADE;
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$function$;