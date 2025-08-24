-- Fix Function Search Path Security Issues
-- Update functions to have secure search paths using ALTER FUNCTION

-- Update existing functions to have secure search path
ALTER FUNCTION public.current_user_has_admin_role() SET search_path = public, auth;
ALTER FUNCTION public.has_role(text) SET search_path = public, auth;
ALTER FUNCTION public.get_current_user_role_secure() SET search_path = public, auth;
ALTER FUNCTION public.get_user_role(uuid) SET search_path = public;

-- Update other functions that may have search path issues
ALTER FUNCTION public.check_rate_limit(text, text, integer, integer, integer) SET search_path = public;
ALTER FUNCTION public.validate_api_key(text) SET search_path = public;
ALTER FUNCTION public.generate_api_key() SET search_path = public;
ALTER FUNCTION public.get_public_company_profiles_secure(integer, integer, inet) SET search_path = public;
ALTER FUNCTION public.check_public_api_rate_limit(inet, text, integer, integer) SET search_path = public;

-- Create secure version of update functions
CREATE OR REPLACE FUNCTION public.update_updated_at_column_secure()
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