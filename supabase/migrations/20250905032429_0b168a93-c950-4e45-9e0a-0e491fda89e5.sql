-- Security Enhancement: Restrict public access to SEO metadata and sitemap entries
-- Only allow authenticated users to access this data to protect SEO strategy

-- Update SEO metadata RLS policy to require authentication
DROP POLICY IF EXISTS "Public can read active SEO metadata" ON public.seo_metadata;

CREATE POLICY "Authenticated users can read active SEO metadata"
ON public.seo_metadata
FOR SELECT
TO authenticated
USING (is_active = true);

-- Update sitemap entries RLS policy to require authentication  
DROP POLICY IF EXISTS "Public can read active sitemap entries" ON public.sitemap_entries;

CREATE POLICY "Authenticated users can read active sitemap entries"
ON public.sitemap_entries
FOR SELECT
TO authenticated
USING (is_active = true);

-- Create enhanced security monitoring function
CREATE OR REPLACE FUNCTION public.log_suspicious_activity(
  p_event_type text,
  p_identifier text,
  p_details jsonb DEFAULT '{}'::jsonb
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  INSERT INTO public.security_events (
    event_type,
    event_details,
    ip_address
  ) VALUES (
    p_event_type,
    p_details || jsonb_build_object('identifier', p_identifier),
    COALESCE(
      (current_setting('request.headers', true)::json->>'x-forwarded-for')::inet,
      '127.0.0.1'::inet
    )
  );
END;
$$;

-- Create function to automatically block IPs with excessive failed auth attempts
CREATE OR REPLACE FUNCTION public.auto_block_suspicious_ips()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  suspicious_ip inet;
  failed_attempts integer;
BEGIN
  -- Find IPs with more than 10 failed login attempts in the last hour
  FOR suspicious_ip, failed_attempts IN
    SELECT 
      ip_address,
      COUNT(*) as attempt_count
    FROM public.security_events 
    WHERE event_type = 'failed_login'
      AND created_at > now() - interval '1 hour'
      AND ip_address IS NOT NULL
    GROUP BY ip_address 
    HAVING COUNT(*) >= 10
  LOOP
    -- Block the IP by updating rate limits
    INSERT INTO public.auth_rate_limits (
      identifier, 
      attempt_type, 
      attempts, 
      first_attempt, 
      last_attempt,
      blocked_until
    ) VALUES (
      suspicious_ip::text,
      'auto_security_block',
      failed_attempts,
      now() - interval '1 hour',
      now(),
      now() + interval '24 hours'
    )
    ON CONFLICT (identifier, attempt_type) 
    DO UPDATE SET
      blocked_until = GREATEST(auth_rate_limits.blocked_until, now() + interval '24 hours'),
      attempts = auth_rate_limits.attempts + failed_attempts;
      
    -- Log the auto-block action
    PERFORM public.log_suspicious_activity(
      'auto_ip_block',
      suspicious_ip::text,
      jsonb_build_object(
        'failed_attempts', failed_attempts,
        'block_duration_hours', 24,
        'reason', 'excessive_failed_logins'
      )
    );
  END LOOP;
END;
$$;

-- Create enhanced rate limiting function for public endpoints
CREATE OR REPLACE FUNCTION public.check_enhanced_rate_limit(
  p_identifier text,
  p_endpoint text,
  p_max_requests integer DEFAULT 10,
  p_window_minutes integer DEFAULT 60,
  p_burst_limit integer DEFAULT 20
) RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_request_count integer;
  v_burst_count integer;
  v_window_start timestamp with time zone;
  v_burst_window timestamp with time zone;
BEGIN
  v_window_start := now() - interval '1 minute' * p_window_minutes;
  v_burst_window := now() - interval '5 minutes'; -- 5-minute burst window
  
  -- Count requests in the main time window
  SELECT COUNT(*) INTO v_request_count
  FROM public.api_access_logs
  WHERE ip_address::text = p_identifier
    AND endpoint = p_endpoint
    AND created_at > v_window_start;
    
  -- Count requests in burst window (last 5 minutes)
  SELECT COUNT(*) INTO v_burst_count
  FROM public.api_access_logs
  WHERE ip_address::text = p_identifier
    AND endpoint = p_endpoint
    AND created_at > v_burst_window;
  
  -- Log this request attempt
  INSERT INTO public.api_access_logs (
    ip_address,
    endpoint,
    method,
    success
  ) VALUES (
    p_identifier::inet,
    p_endpoint,
    'GET',
    (v_request_count < p_max_requests AND v_burst_count < p_burst_limit)
  );
  
  -- Check both normal rate limit and burst protection
  IF v_burst_count >= p_burst_limit THEN
    PERFORM public.log_suspicious_activity(
      'burst_rate_limit_exceeded',
      p_identifier,
      jsonb_build_object(
        'endpoint', p_endpoint,
        'burst_requests', v_burst_count,
        'limit', p_burst_limit
      )
    );
    RETURN false;
  END IF;
  
  IF v_request_count >= p_max_requests THEN
    PERFORM public.log_suspicious_activity(
      'rate_limit_exceeded',
      p_identifier,
      jsonb_build_object(
        'endpoint', p_endpoint,
        'requests', v_request_count,
        'limit', p_max_requests,
        'window_minutes', p_window_minutes
      )
    );
    RETURN false;
  END IF;
  
  RETURN true;
END;
$$;

-- Create security audit table for tracking security improvements
CREATE TABLE IF NOT EXISTS public.security_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  audit_type text NOT NULL,
  severity text NOT NULL DEFAULT 'info',
  description text NOT NULL,
  affected_table text,
  before_state jsonb,
  after_state jsonb,
  performed_by uuid REFERENCES auth.users(id),
  performed_at timestamp with time zone NOT NULL DEFAULT now(),
  remediation_status text DEFAULT 'completed'
);

-- Enable RLS on security audit log
ALTER TABLE public.security_audit_log ENABLE ROW LEVEL SECURITY;

-- Only admins can access security audit logs
CREATE POLICY "Admins can manage security audit logs"
ON public.security_audit_log
FOR ALL
TO authenticated
USING (current_user_has_admin_role())
WITH CHECK (current_user_has_admin_role());

-- Log this security enhancement
INSERT INTO public.security_audit_log (
  audit_type,
  severity,
  description,
  affected_table,
  after_state
) VALUES (
  'access_control_enhancement',
  'medium',
  'Restricted public access to SEO metadata and sitemap entries to prevent competitive intelligence gathering',
  'seo_metadata, sitemap_entries',
  jsonb_build_object(
    'change', 'Updated RLS policies to require authentication',
    'reason', 'Security review findings - protect internal SEO strategy',
    'impact', 'Public users can no longer access SEO configuration data'
  )
);