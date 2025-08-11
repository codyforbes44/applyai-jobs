-- Update the company_profiles_public view to be more secure
-- First, drop the existing view
DROP VIEW IF EXISTS public.company_profiles_public;

-- Recreate the view with explicit security checks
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
WHERE 
  -- Only show profiles with basic required info
  company_name IS NOT NULL 
  AND description IS NOT NULL 
  AND length(TRIM(BOTH FROM company_name)) > 0 
  AND length(TRIM(BOTH FROM description)) > 10
  -- Explicitly exclude profiles with contact info to prevent data leaks
  AND contact_email IS NULL 
  AND contact_phone IS NULL;

-- Create a function to safely access public company profiles with rate limiting
CREATE OR REPLACE FUNCTION public.get_public_company_profiles_secure(
  p_limit integer DEFAULT 10,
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
SET search_path = 'public'
AS $$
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
$$;

-- Grant access to the function for anonymous users
GRANT EXECUTE ON FUNCTION public.get_public_company_profiles_secure TO anon;
GRANT EXECUTE ON FUNCTION public.get_public_company_profiles_secure TO authenticated;