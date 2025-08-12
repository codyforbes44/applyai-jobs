-- Security Enhancement: Restrict public access to sensitive data

-- 1. Update jobs table RLS - require authentication for job access
DROP POLICY IF EXISTS "Public can read active jobs" ON public.jobs;

CREATE POLICY "Authenticated users can read active jobs" 
ON public.jobs 
FOR SELECT 
USING (
  auth.role() = 'authenticated' 
  AND status = 'active'
);

-- Create limited public job preview function for unauthenticated users
CREATE OR REPLACE FUNCTION public.get_public_job_previews(p_limit integer DEFAULT 10)
RETURNS TABLE(
  id uuid,
  title text,
  company text,
  location text,
  job_type text,
  created_at timestamp with time zone
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT 
    j.id,
    j.title,
    j.company,
    j.location,
    j.job_type,
    j.created_at
  FROM public.jobs j
  WHERE j.status = 'active'
  ORDER BY j.created_at DESC
  LIMIT LEAST(p_limit, 20);
$$;

-- 2. Update cybersecurity taxonomy RLS - require authentication
DROP POLICY IF EXISTS "Public can read cybersecurity taxonomy" ON public.cybersecurity_taxonomy;

CREATE POLICY "Authenticated users can read cybersecurity taxonomy" 
ON public.cybersecurity_taxonomy 
FOR SELECT 
USING (auth.role() = 'authenticated');

-- Create public taxonomy preview function
CREATE OR REPLACE FUNCTION public.get_public_taxonomy_previews(p_limit integer DEFAULT 10)
RETURNS TABLE(
  id uuid,
  position_title text,
  category text,
  experience_level text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT 
    ct.id,
    ct.position_title,
    ct.category,
    ct.experience_level
  FROM public.cybersecurity_taxonomy ct
  ORDER BY ct.created_at DESC
  LIMIT LEAST(p_limit, 20);
$$;

-- 3. Update prompt templates RLS - require authentication
DROP POLICY IF EXISTS "Public can read active templates" ON public.prompt_templates;

CREATE POLICY "Authenticated users can read active templates" 
ON public.prompt_templates 
FOR SELECT 
USING (
  auth.role() = 'authenticated' 
  AND is_active = true
);

-- 4. Update integrations RLS - require authentication
DROP POLICY IF EXISTS "Authenticated users can read integrations" ON public.integrations;

CREATE POLICY "Authenticated users can read integrations" 
ON public.integrations 
FOR SELECT 
USING (auth.role() = 'authenticated');

-- Create public integrations showcase function
CREATE OR REPLACE FUNCTION public.get_public_integration_showcase(p_limit integer DEFAULT 6)
RETURNS TABLE(
  id uuid,
  name text,
  category text,
  provider_name text,
  is_featured boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT 
    i.id,
    i.name,
    i.category,
    i.provider_name,
    i.is_featured
  FROM public.integrations i
  WHERE i.is_featured = true
  ORDER BY i.install_count DESC NULLS LAST
  LIMIT LEAST(p_limit, 10);
$$;

-- 5. Update AI assistant permissions RLS - require authentication
DROP POLICY IF EXISTS "Authenticated users can read AI permissions" ON public.ai_assistant_permissions;

CREATE POLICY "Authenticated users can read AI permissions" 
ON public.ai_assistant_permissions 
FOR SELECT 
USING (
  auth.role() = 'authenticated' 
  AND is_active = true
);

-- 6. Add enhanced rate limiting for public API access
CREATE OR REPLACE FUNCTION public.check_public_api_rate_limit(
  p_ip_address inet,
  p_endpoint text,
  p_max_requests integer DEFAULT 10,
  p_window_minutes integer DEFAULT 60
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_request_count integer;
  v_window_start timestamp with time zone;
BEGIN
  v_window_start := now() - interval '1 minute' * p_window_minutes;
  
  -- Count requests from this IP for this endpoint in the time window
  SELECT COUNT(*) INTO v_request_count
  FROM public.api_access_logs
  WHERE ip_address = p_ip_address
    AND endpoint = p_endpoint
    AND created_at > v_window_start;
  
  -- Log this request attempt
  INSERT INTO public.api_access_logs (
    ip_address,
    endpoint,
    method,
    success
  ) VALUES (
    p_ip_address,
    p_endpoint,
    'GET',
    v_request_count < p_max_requests
  );
  
  RETURN v_request_count < p_max_requests;
END;
$$;

-- 7. Create security audit trigger for sensitive data access
CREATE OR REPLACE FUNCTION public.log_sensitive_data_access()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_client_ip text;
BEGIN
  -- Get client IP from headers if available
  v_client_ip := coalesce(
    current_setting('request.headers', true)::json->>'x-forwarded-for',
    current_setting('request.headers', true)::json->>'x-real-ip',
    'unknown'
  );
  
  -- Log access to sensitive tables
  INSERT INTO public.security_events (
    event_type,
    user_id,
    event_details
  ) VALUES (
    'sensitive_data_access',
    auth.uid(),
    jsonb_build_object(
      'table_name', TG_TABLE_NAME,
      'ip_address', v_client_ip,
      'timestamp', now(),
      'user_authenticated', auth.role() = 'authenticated'
    )
  );
  
  RETURN NEW;
END;
$$;

-- Apply audit triggers to sensitive tables
DROP TRIGGER IF EXISTS audit_jobs_access ON public.jobs;
CREATE TRIGGER audit_jobs_access
  AFTER SELECT ON public.jobs
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.log_sensitive_data_access();

DROP TRIGGER IF EXISTS audit_taxonomy_access ON public.cybersecurity_taxonomy;
CREATE TRIGGER audit_taxonomy_access
  AFTER SELECT ON public.cybersecurity_taxonomy
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.log_sensitive_data_access();