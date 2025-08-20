-- Fix legacy role functions to use user_roles and standardize roles
-- 1) Safe wrapper: has_role(text) -> checks user_roles instead of profiles.role
CREATE OR REPLACE FUNCTION public.has_role(required_role text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = auth.uid()
      AND role = required_role::app_role
  );
$$;

-- 2) Get current user's primary role (by priority) from user_roles
CREATE OR REPLACE FUNCTION public.get_current_user_role_secure()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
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
$$;

-- 3) Get a specific user's primary role from user_roles
CREATE OR REPLACE FUNCTION public.get_user_role(user_id uuid)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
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
$$;

-- 4) Keep compatibility helpers (already exist):
-- has_role_new(_user_id uuid, _role app_role) and user_has_role(_role app_role)
-- No changes needed if already defined to read from user_roles.
