-- Fix: Secure company profile public access by updating view and access controls
-- Since company_profiles_public is a view, we need to secure the underlying access

-- First, let's recreate the view with proper security considerations
-- Drop the existing view
DROP VIEW IF EXISTS public.company_profiles_public;

-- Create a more secure view that only exposes safe, non-sensitive data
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

-- Create a secure function to access public company profiles with rate limiting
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
  v_user_id UUID;
BEGIN
  -- Get client IP and user ID for rate limiting and logging
  v_client_ip := coalesce(
    current_setting('request.headers', true)::json->>'x-forwarded-for',
    current_setting('request.headers', true)::json->>'x-real-ip',
    'unknown'
  );
  
  v_user_id := auth.uid();
  
  -- Apply stricter rate limits for company profile access (20 requests per hour)
  SELECT public.check_company_profile_rate_limit(v_client_ip, 20, 60, 240) INTO v_rate_limit_ok;
  
  IF NOT v_rate_limit_ok THEN
    RAISE EXCEPTION 'Rate limit exceeded for company profile access. Please try again later.';
  END IF;
  
  -- Limit the maximum number of profiles that can be fetched at once
  IF p_limit > 50 THEN
    p_limit := 50;
  END IF;
  
  -- Log access attempt for monitoring potential scraping
  INSERT INTO public.company_profile_access_log (
    company_profile_id,
    accessor_user_id,
    access_type,
    accessed_fields,
    ip_address
  ) VALUES (
    NULL, -- No specific company profile
    v_user_id,
    CASE 
      WHEN v_user_id IS NOT NULL THEN 'authenticated_public_listing'
      ELSE 'anonymous_public_listing'
    END,
    ARRAY['public_fields_only'],
    v_client_ip::inet
  );
  
  -- Return secure, limited company data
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
  FROM public.company_profiles cp
  WHERE 
    -- Only companies with complete public information
    cp.company_name IS NOT NULL 
    AND cp.description IS NOT NULL
    AND length(trim(cp.company_name)) > 0
    AND length(trim(cp.description)) > 10
    -- Explicitly exclude any profiles with contact information
    AND cp.contact_email IS NULL 
    AND cp.contact_phone IS NULL
  ORDER BY cp.created_at DESC
  LIMIT p_limit
  OFFSET p_offset;
END;
$function$;

-- Add additional monitoring for potential scraping attempts
CREATE OR REPLACE FUNCTION public.log_potential_scraping_attempt()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_client_ip TEXT;
  v_user_agent TEXT;
BEGIN
  -- Get client information
  v_client_ip := coalesce(
    current_setting('request.headers', true)::json->>'x-forwarded-for',
    current_setting('request.headers', true)::json->>'x-real-ip',
    'unknown'
  );
  
  v_user_agent := coalesce(
    current_setting('request.headers', true)::json->>'user-agent',
    'unknown'
  );
  
  -- Log suspicious access patterns (multiple rapid requests)
  IF EXISTS (
    SELECT 1 FROM public.company_profile_access_log 
    WHERE ip_address = v_client_ip::inet 
    AND created_at > now() - interval '1 minute'
    GROUP BY ip_address 
    HAVING count(*) > 5
  ) THEN
    INSERT INTO public.data_protection_audit (
      table_name,
      operation,
      user_id,
      ip_address,
      user_agent,
      blocked,
      reason
    ) VALUES (
      'company_profiles_public',
      'potential_scraping',
      auth.uid(),
      v_client_ip::inet,
      v_user_agent,
      false,
      'High frequency access detected'
    );
  END IF;
  
  RETURN NEW;
END;
$function$;