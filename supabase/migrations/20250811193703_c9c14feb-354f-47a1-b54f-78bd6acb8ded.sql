-- Security Fix: Remove problematic public RLS policy on company_profiles
-- This policy was allowing direct public access to company_profiles table 
-- which creates a data exposure risk. Public access should only go through 
-- the company_profiles_public view.

DROP POLICY IF EXISTS "Public can read company profiles public view" ON public.company_profiles;

-- Add enhanced rate limiting for company profile API access
CREATE OR REPLACE FUNCTION public.check_company_profile_api_rate_limit(
  p_identifier text,
  p_max_requests integer DEFAULT 20,
  p_window_minutes integer DEFAULT 60,
  p_block_minutes integer DEFAULT 120
) RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_record company_profile_rate_limits%ROWTYPE;
  v_window_start TIMESTAMP WITH TIME ZONE;
BEGIN
  v_window_start := date_trunc('hour', now());
  
  -- Get existing record
  SELECT * INTO v_record
  FROM public.company_profile_rate_limits
  WHERE identifier = p_identifier AND window_start = v_window_start;
  
  -- Check if currently blocked
  IF v_record.blocked_until IS NOT NULL AND v_record.blocked_until > now() THEN
    -- Log the blocked attempt
    INSERT INTO public.security_events (
      event_type,
      event_details
    ) VALUES (
      'rate_limit_exceeded',
      jsonb_build_object(
        'identifier', p_identifier,
        'resource', 'company_profiles_api',
        'blocked_until', v_record.blocked_until
      )
    );
    RETURN false;
  END IF;
  
  -- Create new record if doesn't exist
  IF v_record.id IS NULL THEN
    INSERT INTO public.company_profile_rate_limits (identifier, access_count, window_start)
    VALUES (p_identifier, 1, v_window_start);
    RETURN true;
  END IF;
  
  -- Check if would exceed limit
  IF v_record.access_count >= p_max_requests THEN
    -- Block for specified duration and log
    UPDATE public.company_profile_rate_limits
    SET blocked_until = now() + INTERVAL '1 minute' * p_block_minutes
    WHERE id = v_record.id;
    
    INSERT INTO public.security_events (
      event_type,
      event_details
    ) VALUES (
      'rate_limit_exceeded',
      jsonb_build_object(
        'identifier', p_identifier,
        'resource', 'company_profiles_api',
        'requests_made', v_record.access_count,
        'limit', p_max_requests
      )
    );
    
    RETURN false;
  END IF;
  
  -- Increment access count
  UPDATE public.company_profile_rate_limits
  SET 
    access_count = access_count + 1,
    updated_at = now()
  WHERE id = v_record.id;
  
  RETURN true;
END;
$$;