-- Update app_role enum to include jobseeker roles
-- First, add new enum values for better role distinction
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'jobseeker';

-- Remove the redundant role column from profiles table since we have user_roles table
-- But first, migrate existing data to user_roles table
INSERT INTO public.user_roles (user_id, role)
SELECT user_id, 
  CASE 
    WHEN role = 'candidate' THEN 'jobseeker'::app_role
    WHEN role = 'admin' THEN 'admin'::app_role
    WHEN role = 'hr' THEN 'hr'::app_role
    WHEN role = 'employer' THEN 'employer'::app_role
    ELSE 'jobseeker'::app_role
  END
FROM public.profiles 
WHERE user_id NOT IN (SELECT user_id FROM public.user_roles)
  AND role IS NOT NULL
ON CONFLICT (user_id, role) DO NOTHING;

-- Now drop the role column from profiles
ALTER TABLE public.profiles DROP COLUMN IF EXISTS role;

-- Create a trigger to automatically assign jobseeker role to new users
CREATE OR REPLACE FUNCTION public.assign_default_jobseeker_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Assign jobseeker role to new profiles by default
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.user_id, 'jobseeker'::app_role)
  ON CONFLICT (user_id, role) DO NOTHING;
  
  RETURN NEW;
END;
$$;

-- Create trigger for automatic role assignment
DROP TRIGGER IF EXISTS assign_jobseeker_role_on_profile_creation ON public.profiles;
CREATE TRIGGER assign_jobseeker_role_on_profile_creation
  AFTER INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.assign_default_jobseeker_role();

-- Update RLS policies to use the new role system
-- Drop old policies that might reference the role column
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;

-- Create new RLS policies for profiles
CREATE POLICY "Users can view their own profile"
  ON public.profiles
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Admin and HR can view all profiles
CREATE POLICY "Admins and HR can view all profiles"
  ON public.profiles
  FOR SELECT
  USING (
    public.user_has_role('admin'::app_role) OR 
    public.user_has_role('hr'::app_role)
  );