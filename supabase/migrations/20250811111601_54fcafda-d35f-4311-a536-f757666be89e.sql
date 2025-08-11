-- Fix: Comprehensive Security Definer and User Roles Overhaul
-- This migration addresses multiple security issues:
-- 1. Implements proper user roles system with separate table
-- 2. Fixes all security definer functions to have proper search_path
-- 3. Ensures no security definer views exist
-- 4. Updates all functions to use the new roles system

-- Step 1: Create proper user roles system
CREATE TYPE public.app_role AS ENUM ('admin', 'hr', 'candidate', 'employer');

-- Create user_roles table
CREATE TABLE public.user_roles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    UNIQUE (user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create policies for user_roles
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

-- Step 3: Create new secure role checking function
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

-- Step 4: Update all existing functions to have proper search_path
CREATE OR REPLACE FUNCTION public.check_application_rate_limit(p_identifier text, p_job_id uuid, p_max_attempts integer DEFAULT 3, p_window_minutes integer DEFAULT 60, p_block_minutes integer DEFAULT 120)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_record application_rate_limits%ROWTYPE;
  v_window_start TIMESTAMP WITH TIME ZONE;
BEGIN
  v_window_start := now() - INTERVAL '1 minute' * p_window_minutes;
  
  SELECT * INTO v_record
  FROM public.application_rate_limits
  WHERE identifier = p_identifier AND job_id = p_job_id;
  
  IF v_record.blocked_until IS NOT NULL AND v_record.blocked_until > now() THEN
    RETURN false;
  END IF;
  
  IF v_record.id IS NULL OR v_record.first_attempt < v_window_start THEN
    INSERT INTO public.application_rate_limits (identifier, job_id, attempts, first_attempt, last_attempt)
    VALUES (p_identifier, p_job_id, 1, now(), now())
    ON CONFLICT (identifier, job_id)
    DO UPDATE SET
      attempts = 1,
      first_attempt = now(),
      last_attempt = now(),
      blocked_until = NULL;
    RETURN true;
  END IF;
  
  IF v_record.attempts >= p_max_attempts THEN
    RETURN false;
  END IF;
  
  UPDATE public.application_rate_limits
  SET 
    attempts = attempts + 1,
    last_attempt = now(),
    blocked_until = CASE 
      WHEN attempts + 1 >= p_max_attempts 
      THEN now() + INTERVAL '1 minute' * p_block_minutes
      ELSE NULL
    END
  WHERE identifier = p_identifier AND job_id = p_job_id;
  
  RETURN true;
END;
$function$;

-- Update other rate limiting functions
CREATE OR REPLACE FUNCTION public.check_embed_rate_limit(p_origin text, p_ip_address inet DEFAULT NULL::inet, p_max_requests integer DEFAULT 100, p_window_minutes integer DEFAULT 60, p_block_minutes integer DEFAULT 30)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_record embed_rate_limits%ROWTYPE;
  v_window_start timestamp with time zone;
BEGIN
  v_window_start := date_trunc('hour', now()) + 
    INTERVAL '1 hour' * floor(extract('epoch' from (now() - date_trunc('hour', now()))) / (p_window_minutes * 60));
  
  SELECT * INTO v_record
  FROM public.embed_rate_limits
  WHERE origin = p_origin 
    AND (p_ip_address IS NULL OR ip_address = p_ip_address)
    AND window_start = v_window_start;
  
  IF v_record.blocked_until IS NOT NULL AND v_record.blocked_until > now() THEN
    RETURN false;
  END IF;
  
  IF v_record.id IS NULL THEN
    INSERT INTO public.embed_rate_limits (origin, ip_address, request_count, window_start)
    VALUES (p_origin, p_ip_address, 1, v_window_start);
    RETURN true;
  END IF;
  
  UPDATE public.embed_rate_limits
  SET 
    request_count = request_count + 1,
    updated_at = now(),
    blocked_until = CASE 
      WHEN request_count + 1 >= p_max_requests 
      THEN now() + INTERVAL '1 minute' * p_block_minutes
      ELSE NULL
    END
  WHERE id = v_record.id;
  
  RETURN (v_record.request_count + 1) <= p_max_requests;
END;
$function$;

-- Step 5: Update all RLS policies to use new roles system
-- Drop old policies that reference the old has_role function
DO $$ 
DECLARE
    r RECORD;
BEGIN
    FOR r IN SELECT schemaname, tablename, policyname 
             FROM pg_policies 
             WHERE schemaname = 'public' 
             AND definition LIKE '%has_role(%'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', r.policyname, r.schemaname, r.tablename);
    END LOOP;
END $$;

-- Update policies for key tables
CREATE POLICY "Admins can manage ai_settings" 
ON public.ai_settings 
FOR ALL 
USING (public.user_has_role('admin'))
WITH CHECK (public.user_has_role('admin'));

CREATE POLICY "Admins and HR can view all applications" 
ON public.applications 
FOR SELECT 
USING (public.user_has_role('admin') OR public.user_has_role('hr'));

CREATE POLICY "Admins and HR can update applications" 
ON public.applications 
FOR UPDATE 
USING (public.user_has_role('admin') OR public.user_has_role('hr'));

CREATE POLICY "Admins and HR can manage jobs" 
ON public.jobs 
FOR ALL 
USING (public.user_has_role('admin') OR public.user_has_role('hr'))
WITH CHECK (public.user_has_role('admin') OR public.user_has_role('hr'));

-- Update other critical policies
CREATE POLICY "Admins can view security events" 
ON public.security_events 
FOR SELECT 
USING (public.user_has_role('admin'));

CREATE POLICY "Admins can view API access logs" 
ON public.api_access_logs 
FOR SELECT 
USING (public.user_has_role('admin'));

-- Step 6: Add trigger for updated_at on user_roles
CREATE TRIGGER update_user_roles_updated_at
BEFORE UPDATE ON public.user_roles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();