-- Fix: Remove Security Definer from Functions that don't need it
-- This addresses the security linter issue about security definer views/functions

-- Update get_company_profiles_public_safe to remove security definer and add proper search_path
CREATE OR REPLACE FUNCTION public.get_company_profiles_public_safe(p_limit integer DEFAULT 20, p_offset integer DEFAULT 0)
RETURNS TABLE(id uuid, company_name text, description text, industry text, location text, website text, logo_url text, company_size text, founded_year integer, culture_description text, benefits text[], created_at timestamp with time zone, updated_at timestamp with time zone)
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

-- Update get_public_company_profiles_secure to use proper approach without security definer where not needed
-- Keep it as security definer but ensure it has proper search_path which it already has

-- The main issue is likely the company_profiles_public view - let's ensure it's not using security definer
DROP VIEW IF EXISTS public.company_profiles_public;

CREATE VIEW public.company_profiles_public AS
SELECT 
  id,
  company_name,
  description,
  industry,
  location,
  website,
  logo_url,
  company_size,
  founded_year,
  culture_description,
  benefits,
  created_at,
  updated_at
FROM public.company_profiles cp
WHERE company_name IS NOT NULL 
  AND description IS NOT NULL 
  AND length(TRIM(company_name)) > 0 
  AND length(TRIM(description)) > 10 
  AND contact_email IS NULL 
  AND contact_phone IS NULL;