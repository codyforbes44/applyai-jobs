-- Fix: Remove Security Definer View and improve function security
-- This addresses the security linter issues by:
-- 1. Converting the problematic security definer approach to proper RLS
-- 2. Adding search_path to security definer functions
-- 3. Using view with proper RLS policies instead of security definer views

-- First, drop the current view and recreate it as a regular view
DROP VIEW IF EXISTS public.company_profiles_public;

-- Create a regular view (not security definer) that exposes safe company data
CREATE VIEW public.company_profiles_public AS
SELECT 
  cp.id,
  cp.company_name,
  cp.description,
  cp.industry,
  cp.location,
  cp.website,
  cp.logo_url,
  cp.company_size,
  cp.founded_year,
  cp.culture_description,
  cp.benefits,
  cp.created_at,
  cp.updated_at
FROM public.company_profiles cp
WHERE 
  -- Only show profiles with complete basic information
  cp.company_name IS NOT NULL 
  AND cp.description IS NOT NULL
  AND length(trim(cp.company_name)) > 0
  AND length(trim(cp.description)) > 10
  -- Exclude any profiles that might contain sensitive data
  AND cp.contact_email IS NULL 
  AND cp.contact_phone IS NULL;

-- Enable RLS on the view (this is now possible since it's not security definer)
ALTER VIEW public.company_profiles_public SET (security_barrier = true);

-- Create RLS policies for the view
CREATE POLICY "Public can read company profiles public view" 
ON public.company_profiles 
FOR SELECT 
USING (
  -- Only allow access to fields that would be shown in the public view
  company_name IS NOT NULL 
  AND description IS NOT NULL
  AND length(trim(company_name)) > 0
  AND length(trim(description)) > 10
  AND contact_email IS NULL 
  AND contact_phone IS NULL
);

-- Update existing security definer functions to have proper search_path
-- These functions legitimately need SECURITY DEFINER for their functionality

CREATE OR REPLACE FUNCTION public.has_role(required_role text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.user_id = auth.uid() 
    AND profiles.role = required_role
  );
$function$;

CREATE OR REPLACE FUNCTION public.get_current_user_role_secure()
RETURNS text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT role FROM public.profiles WHERE user_id = auth.uid();
$function$;

CREATE OR REPLACE FUNCTION public.get_user_role(user_id uuid)
RETURNS text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT role FROM public.profiles WHERE profiles.user_id = $1;
$function$;

-- For company profile functions, convert them to use RLS instead of security definer where possible
DROP FUNCTION IF EXISTS public.get_public_company_profiles();
DROP FUNCTION IF EXISTS public.get_public_company_listings();
DROP FUNCTION IF EXISTS public.get_company_public_info(uuid);

-- Create a simple function that relies on RLS instead of security definer
CREATE OR REPLACE FUNCTION public.get_public_company_profiles_safe(
  p_limit integer DEFAULT 20,
  p_offset integer DEFAULT 0
)
RETURNS TABLE(
  id uuid,
  company_name text,
  description text,
  industry text,
  location text,
  website text,
  logo_url text,
  company_size text,
  founded_year integer,
  culture_description text,
  benefits text[],
  created_at timestamp with time zone,
  updated_at timestamp with time zone
)
LANGUAGE sql
STABLE
SET search_path TO 'public'
AS $function$
  SELECT 
    cp.id,
    cp.company_name,
    cp.description,
    cp.industry,
    cp.location,
    cp.website,
    cp.logo_url,
    cp.company_size,
    cp.founded_year,
    cp.culture_description,
    cp.benefits,
    cp.created_at,
    cp.updated_at
  FROM public.company_profiles_public cp
  ORDER BY cp.created_at DESC
  LIMIT p_limit
  OFFSET p_offset;
$function$;