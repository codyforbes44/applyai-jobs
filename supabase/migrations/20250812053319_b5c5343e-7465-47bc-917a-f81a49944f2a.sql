-- Drop the existing public view since it's completely exposed
DROP VIEW IF EXISTS public.company_profiles_public;

-- Create a secure function that requires authentication to access public company profiles
CREATE OR REPLACE FUNCTION public.get_company_profiles_authenticated(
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
SECURITY DEFINER
SET search_path = public
AS $$
  -- Only allow authenticated users to access this data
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
    -- Only show profiles with basic information and NO contact details
    cp.company_name IS NOT NULL 
    AND cp.description IS NOT NULL 
    AND length(TRIM(cp.company_name)) > 0 
    AND length(TRIM(cp.description)) > 10
    -- Ensure we're not exposing any contact information
    AND cp.contact_email IS NULL 
    AND cp.contact_phone IS NULL
    -- Only allow if user is authenticated
    AND auth.role() = 'authenticated'
  ORDER BY cp.created_at DESC
  LIMIT LEAST(p_limit, 50) -- Hard limit to prevent abuse
  OFFSET p_offset;
$$;

-- Grant execute permission only to authenticated users
REVOKE ALL ON FUNCTION public.get_company_profiles_authenticated FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_company_profiles_authenticated TO authenticated;