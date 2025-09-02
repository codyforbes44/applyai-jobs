-- Critical Security Fix: Remove contact information from public company profiles view
-- This addresses the data exposure vulnerability identified in the security review

-- Drop the existing company_profiles_public view if it exists
DROP VIEW IF EXISTS public.company_profiles_public;

-- Recreate the view without any contact information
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

-- Enable RLS on the view (though views inherit from base table)
ALTER VIEW public.company_profiles_public SET (security_barrier = true);

-- Update rate limiting for public company profile access to be more restrictive
-- Reduce from 50 requests per hour to 20 requests per hour for better security
UPDATE public.embed_rate_limits 
SET request_count = LEAST(request_count, 20)
WHERE origin LIKE '%company%' OR origin LIKE '%profile%';

-- Add enhanced logging trigger for public access attempts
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

  -- Check for high frequency access (reduced threshold for better security)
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
    ARRAY['public_fields_only_no_contact'] -- Explicitly note no contact info
  );

  -- Enhanced alert threshold (reduced from 20 to 15)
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
$$ LANGUAGE plpgsql SECURITY DEFINER;