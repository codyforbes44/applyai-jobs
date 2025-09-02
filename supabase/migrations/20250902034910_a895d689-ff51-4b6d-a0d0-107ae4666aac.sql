-- Fix critical security warnings identified by the linter

-- 1. Fix Security Definer View - Remove SECURITY DEFINER from company_profiles_public view
DROP VIEW IF EXISTS public.company_profiles_public;

-- Recreate the view without SECURITY DEFINER to fix the security issue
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
FROM public.company_profiles
WHERE 
    company_name IS NOT NULL 
    AND description IS NOT NULL 
    AND length(TRIM(company_name)) > 0 
    AND length(TRIM(description)) > 10;

-- 2. Fix Function Search Path - Update function to have stable search_path
CREATE OR REPLACE FUNCTION public.log_enhanced_public_access()
RETURNS TRIGGER AS $$
DECLARE
  v_client_ip inet;
  v_user_agent text;
  v_access_count integer;
BEGIN
  -- Get client information
  BEGIN
    v_client_ip := COALESCE(
      current_setting('request.headers', true)::json->>'x-forwarded-for',
      current_setting('request.headers', true)::json->>'x-real-ip',
      '127.0.0.1'
    )::inet;
    
    v_user_agent := COALESCE(
      current_setting('request.headers', true)::json->>'user-agent',
      'unknown'
    );
  EXCEPTION
    WHEN OTHERS THEN
      v_client_ip := '127.0.0.1'::inet;
      v_user_agent := 'unknown';
  END;

  -- Check for high frequency access
  SELECT COUNT(*) INTO v_access_count
  FROM public.company_profile_access_log
  WHERE ip_address = v_client_ip
    AND created_at > now() - interval '5 minutes';

  -- Log all public access attempts
  INSERT INTO public.company_profile_access_log (
    company_profile_id,
    accessor_user_id,
    access_type,
    ip_address,
    user_agent,
    accessed_fields
  ) VALUES (
    NEW.id,
    auth.uid(),
    CASE 
      WHEN auth.uid() IS NOT NULL THEN 'authenticated_public_view_secure'
      ELSE 'anonymous_public_view_secure'
    END,
    v_client_ip,
    v_user_agent,
    ARRAY['public_fields_only_no_contact']
  );

  -- Enhanced alert threshold
  IF v_access_count > 15 THEN
    INSERT INTO public.security_events (
      user_id,
      event_type,
      event_details,
      ip_address
    ) VALUES (
      auth.uid(),
      'suspicious_public_access',
      jsonb_build_object(
        'table', 'company_profiles_public',
        'access_count', v_access_count,
        'time_window', '5_minutes',
        'user_agent', v_user_agent,
        'security_concern', 'high_frequency_public_data_access'
      ),
      v_client_ip
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql 
SECURITY DEFINER 
SET search_path = 'public', 'auth';

-- 3. Add RLS policy for the view (even though it inherits from base table)
-- Grant public read access to the view (safe since it contains no contact info)
GRANT SELECT ON public.company_profiles_public TO anon;
GRANT SELECT ON public.company_profiles_public TO authenticated;

-- 4. Create additional monitoring function for public access patterns
CREATE OR REPLACE FUNCTION public.monitor_public_data_access()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  suspicious_count integer;
BEGIN
  -- Check for patterns indicating potential data harvesting
  SELECT COUNT(DISTINCT ip_address) INTO suspicious_count
  FROM public.company_profile_access_log
  WHERE created_at > now() - interval '1 hour'
    AND access_type LIKE '%public%'
  GROUP BY ip_address
  HAVING COUNT(*) > 10;
  
  IF suspicious_count > 5 THEN
    INSERT INTO public.security_events (
      event_type,
      event_details
    ) VALUES (
      'mass_public_data_access',
      jsonb_build_object(
        'suspicious_ip_count', suspicious_count,
        'time_window', '1_hour',
        'concern_level', 'high'
      )
    );
  END IF;
END;
$$;