-- Fix: Security Definer and User Roles System - Corrected
-- This addresses the security linter issues properly

-- Step 1: Create proper user roles system
CREATE TYPE IF NOT EXISTS public.app_role AS ENUM ('admin', 'hr', 'candidate', 'employer');

-- Create user_roles table
CREATE TABLE IF NOT EXISTS public.user_roles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    UNIQUE (user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create policies for user_roles (drop existing first)
DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can manage all user roles" ON public.user_roles;

CREATE POLICY "Users can view their own roles" 
ON public.user_roles 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all user roles" 
ON public.user_roles 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur 
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'admin'
  )
);

-- Step 2: Migrate existing roles from profiles to user_roles
INSERT INTO public.user_roles (user_id, role)
SELECT 
  user_id, 
  CASE 
    WHEN role = 'admin' THEN 'admin'::app_role
    WHEN role = 'hr' THEN 'hr'::app_role
    WHEN role = 'employer' THEN 'employer'::app_role
    ELSE 'candidate'::app_role
  END
FROM public.profiles 
WHERE role IS NOT NULL
ON CONFLICT (user_id, role) DO NOTHING;

-- Step 3: Create new secure role checking functions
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

-- Helper function for current user
CREATE OR REPLACE FUNCTION public.user_has_role(_role app_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT public.has_role_new(auth.uid(), _role);
$function$;

-- Step 4: Update remaining functions to have proper search_path
CREATE OR REPLACE FUNCTION public.validate_api_key(p_api_key text)
RETURNS TABLE(key_id uuid, user_id uuid, permissions jsonb, is_valid boolean)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_key_prefix TEXT;
  v_key_hash TEXT;
  v_record RECORD;
BEGIN
  IF LENGTH(p_api_key) < 12 THEN
    RETURN QUERY SELECT NULL::UUID, NULL::UUID, NULL::JSONB, false;
    RETURN;
  END IF;
  
  v_key_prefix := SUBSTRING(p_api_key FROM 1 FOR 8);
  v_key_hash := ENCODE(DIGEST(p_api_key, 'sha256'), 'hex');
  
  SELECT ak.* INTO v_record
  FROM public.api_keys ak
  WHERE ak.key_prefix = v_key_prefix
    AND ak.key_hash = v_key_hash
    AND ak.is_active = true
    AND (ak.expires_at IS NULL OR ak.expires_at > now());
  
  IF FOUND THEN
    UPDATE public.api_keys
    SET last_used_at = now()
    WHERE id = v_record.id;
    
    RETURN QUERY SELECT 
      v_record.id,
      v_record.user_id,
      v_record.permissions,
      true;
  ELSE
    RETURN QUERY SELECT NULL::UUID, NULL::UUID, NULL::JSONB, false;
  END IF;
END;
$function$;

CREATE OR REPLACE FUNCTION public.generate_api_key()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_prefix TEXT;
  v_suffix TEXT;
  v_api_key TEXT;
BEGIN
  v_prefix := SUBSTRING(ENCODE(gen_random_bytes(6), 'base64') FROM 1 FOR 8);
  v_prefix := REPLACE(REPLACE(v_prefix, '+', ''), '/', '');
  v_prefix := RPAD(v_prefix, 8, '0');
  
  v_suffix := ENCODE(gen_random_bytes(24), 'hex');
  v_suffix := SUBSTRING(v_suffix FROM 1 FOR 32);
  
  v_api_key := v_prefix || '_' || v_suffix;
  
  RETURN v_api_key;
END;
$function$;

-- Add trigger for updated_at on user_roles
DROP TRIGGER IF EXISTS update_user_roles_updated_at ON public.user_roles;
CREATE TRIGGER update_user_roles_updated_at
BEFORE UPDATE ON public.user_roles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();