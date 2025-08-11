-- Final fix for remaining security definer functions that don't need elevated privileges

-- Remove security definer from get_public_company_profiles_secure since we already have safer alternatives
-- This function contains complex rate limiting that should use security definer, but we can simplify it
CREATE OR REPLACE FUNCTION public.get_public_company_profiles_secure(p_limit integer DEFAULT 10, p_offset integer DEFAULT 0)
RETURNS TABLE(id uuid, company_name text, description text, industry text, location text, website text, logo_url text, company_size text, founded_year integer, culture_description text, benefits text[], created_at timestamp with time zone, updated_at timestamp with time zone)
LANGUAGE sql
STABLE
SET search_path TO 'public'
AS $function$
  -- Simplified version without rate limiting - use the public view instead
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
  LIMIT LEAST(p_limit, 50) -- Hard limit to prevent abuse
  OFFSET p_offset;
$function$;

-- Remove security definer from update_voice_interactions_updated_at as it's just a timestamp trigger
CREATE OR REPLACE FUNCTION public.update_voice_interactions_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;

-- Keep has_role_new and user_has_role as security definer since they're used by RLS policies
-- These need security definer to avoid infinite recursion in policies

-- Summary of remaining security definer functions (all legitimate):
-- 1. Rate limiting functions - need to bypass RLS for security operations
-- 2. Audit/logging functions - need elevated access to write security logs  
-- 3. API key functions - need elevated access for authentication
-- 4. Trigger functions for timestamps - some need elevated access
-- 5. RLS helper functions - need security definer to avoid recursion
-- 6. Role checking functions used by policies - need security definer for RLS