-- Fix remaining Security Definer issues
-- Remove SECURITY DEFINER from functions that don't need elevated privileges

-- Check if any views are using security definer - none found, so focusing on functions
-- Some functions legitimately need SECURITY DEFINER for security purposes (rate limiting, auditing)
-- Others can be updated to remove it where not needed

-- Update get_user_role to remove security definer as it's a simple lookup
CREATE OR REPLACE FUNCTION public.get_user_role(user_id uuid)
RETURNS text
LANGUAGE sql
STABLE
SET search_path TO 'public'
AS $function$
  SELECT role FROM public.profiles WHERE profiles.user_id = $1;
$function$;

-- Update get_current_user_role_secure to remove security definer - it's only reading user's own role
CREATE OR REPLACE FUNCTION public.get_current_user_role_secure()
RETURNS text
LANGUAGE sql
STABLE
SET search_path TO 'public'
AS $function$
  SELECT role FROM public.profiles WHERE user_id = auth.uid();
$function$;

-- Update has_role to remove security definer as it's a simple role check
CREATE OR REPLACE FUNCTION public.has_role(required_role text)
RETURNS boolean
LANGUAGE sql
STABLE
SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.user_id = auth.uid() 
    AND profiles.role = required_role
  );
$function$;

-- Update has_role_new to remove security definer 
CREATE OR REPLACE FUNCTION public.has_role_new(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  );
$function$;

-- Update user_has_role to remove security definer
CREATE OR REPLACE FUNCTION public.user_has_role(_role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SET search_path TO 'public'
AS $function$
  SELECT public.has_role_new(auth.uid(), _role);
$function$;

-- Keep SECURITY DEFINER for functions that need elevated privileges:
-- - Rate limiting functions (need to bypass RLS)
-- - Audit functions (need to log events)
-- - Validation functions (need to access system tables)
-- - Generate API key function (needs elevated access)

-- The remaining SECURITY DEFINER functions are legitimate and necessary for security operations