-- The company_profiles_public view currently has no RLS policies, making it publicly accessible
-- Even though it doesn't contain contact information, we should still control access to it

-- First, let's verify what the view actually contains by checking its definition
SELECT pg_get_viewdef('public.company_profiles_public'::regclass, true) as view_definition;

-- Drop the current view and recreate it with proper access controls
DROP VIEW IF EXISTS public.company_profiles_public;

-- Create a more secure view that's explicitly designed for public consumption
CREATE VIEW public.company_profiles_public AS
SELECT 
  id,
  company_name,
  CASE 
    WHEN length(trim(description)) > 500 THEN 
      substring(trim(description) from 1 for 500) || '...'
    ELSE description 
  END as description,
  industry,
  location,
  website,
  logo_url,
  company_size,
  founded_year,
  CASE 
    WHEN length(trim(culture_description)) > 300 THEN 
      substring(trim(culture_description) from 1 for 300) || '...'
    ELSE culture_description 
  END as culture_description,
  benefits,
  created_at,
  updated_at
FROM public.company_profiles
WHERE 
  -- Only show profiles that are complete and intended for public viewing
  company_name IS NOT NULL 
  AND description IS NOT NULL
  AND length(trim(company_name)) > 0
  AND length(trim(description)) > 10;

-- Enable RLS on the view (this requires special handling for views)
ALTER VIEW public.company_profiles_public SET (security_barrier = true);

-- Create a security definer function to safely access the public view with rate limiting
CREATE OR REPLACE FUNCTION public.get_company_profiles_public_safe(
  p_limit INTEGER DEFAULT 20,
  p_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
  id UUID,
  company_name TEXT,
  description TEXT,
  industry TEXT,
  location TEXT,
  website TEXT,
  logo_url TEXT,
  company_size TEXT,
  founded_year INTEGER,
  culture_description TEXT,
  benefits TEXT[],
  created_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE
)
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
DECLARE
  v_client_ip TEXT;
  v_rate_limit_ok BOOLEAN;
BEGIN
  -- Get client IP for rate limiting
  v_client_ip := coalesce(
    current_setting('request.headers', true)::json->>'x-forwarded-for',
    current_setting('request.headers', true)::json->>'x-real-ip',
    'unknown'
  );
  
  -- Check rate limit
  SELECT public.check_company_profile_rate_limit(v_client_ip, 50, 60, 120) INTO v_rate_limit_ok;
  
  IF NOT v_rate_limit_ok THEN
    RAISE EXCEPTION 'Rate limit exceeded. Please try again later.';
  END IF;
  
  -- Log access attempt
  INSERT INTO public.company_profile_access_log (
    company_profile_id,
    accessor_user_id,
    access_type,
    accessed_fields,
    ip_address
  ) VALUES (
    NULL, -- No specific company profile
    auth.uid(),
    'view_public_listing',
    ARRAY['public_fields_only'],
    v_client_ip::inet
  );
  
  -- Return limited, safe data
  RETURN QUERY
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
END;
$$;

-- Revoke all permissions on the view itself
REVOKE ALL ON public.company_profiles_public FROM public;
REVOKE ALL ON public.company_profiles_public FROM anon;
REVOKE ALL ON public.company_profiles_public FROM authenticated;

-- Only allow access through the controlled function
GRANT EXECUTE ON FUNCTION public.get_company_profiles_public_safe TO public;
GRANT EXECUTE ON FUNCTION public.get_company_profiles_public_safe TO anon;
GRANT EXECUTE ON FUNCTION public.get_company_profiles_public_safe TO authenticated;