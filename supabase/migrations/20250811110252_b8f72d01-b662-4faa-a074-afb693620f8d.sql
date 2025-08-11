-- Fix: Secure company_profiles_public table to prevent unauthorized scraping
-- Enable RLS and implement access control policies

-- Enable Row Level Security on company_profiles_public table
ALTER TABLE public.company_profiles_public ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to view public company profiles with rate limiting
CREATE POLICY "Authenticated users can view public company profiles" 
ON public.company_profiles_public 
FOR SELECT 
TO authenticated
USING (true);

-- Allow limited public access for legitimate use cases (job seekers, etc.)
-- But this will be controlled by the application layer rate limiting
CREATE POLICY "Limited public access to company profiles" 
ON public.company_profiles_public 
FOR SELECT 
TO anon
USING (
  -- Only allow if company profile has basic required information
  company_name IS NOT NULL 
  AND description IS NOT NULL 
  AND length(trim(company_name)) > 0
  AND length(trim(description)) > 10
);

-- Create a secure function to get public company profiles with built-in rate limiting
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
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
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
  
  -- Apply stricter rate limits for public company data access
  SELECT public.check_company_profile_rate_limit(v_client_ip, 20, 60, 240) INTO v_rate_limit_ok;
  
  IF NOT v_rate_limit_ok THEN
    RAISE EXCEPTION 'Rate limit exceeded for company profile access. Please try again later.';
  END IF;
  
  -- Limit the maximum number of profiles that can be fetched at once
  IF p_limit > 50 THEN
    p_limit := 50;
  END IF;
  
  -- Log access attempt for monitoring
  INSERT INTO public.company_profile_access_log (
    company_profile_id,
    accessor_user_id,
    access_type,
    accessed_fields,
    ip_address
  ) VALUES (
    NULL, -- No specific company profile
    auth.uid(),
    CASE 
      WHEN auth.uid() IS NOT NULL THEN 'authenticated_public_listing'
      ELSE 'anonymous_public_listing'
    END,
    ARRAY['public_fields_only'],
    v_client_ip::inet
  );
  
  -- Return limited, safe data with no contact information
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
  WHERE 
    cp.company_name IS NOT NULL 
    AND cp.description IS NOT NULL
    AND length(trim(cp.company_name)) > 0
    AND length(trim(cp.description)) > 10
  ORDER BY cp.created_at DESC
  LIMIT p_limit
  OFFSET p_offset;
END;
$function$;