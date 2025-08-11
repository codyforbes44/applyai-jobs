-- Add rate limiting for application submissions
CREATE TABLE IF NOT EXISTS public.application_rate_limits (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  identifier TEXT NOT NULL, -- email or IP address
  job_id UUID NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 1,
  first_attempt TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  last_attempt TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  blocked_until TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(identifier, job_id)
);

-- Enable RLS on rate limits table
ALTER TABLE public.application_rate_limits ENABLE ROW LEVEL SECURITY;

-- Allow system to manage rate limits
CREATE POLICY "System can manage application rate limits" 
ON public.application_rate_limits 
FOR ALL 
USING (true)
WITH CHECK (true);

-- Create function to check application rate limits
CREATE OR REPLACE FUNCTION public.check_application_rate_limit(
  p_identifier TEXT,
  p_job_id UUID,
  p_max_attempts INTEGER DEFAULT 3,
  p_window_minutes INTEGER DEFAULT 60,
  p_block_minutes INTEGER DEFAULT 120
) RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_record application_rate_limits%ROWTYPE;
  v_window_start TIMESTAMP WITH TIME ZONE;
BEGIN
  v_window_start := now() - INTERVAL '1 minute' * p_window_minutes;
  
  -- Get existing record
  SELECT * INTO v_record
  FROM public.application_rate_limits
  WHERE identifier = p_identifier AND job_id = p_job_id;
  
  -- Check if currently blocked
  IF v_record.blocked_until IS NOT NULL AND v_record.blocked_until > now() THEN
    RETURN false;
  END IF;
  
  -- Reset if outside window or create new record
  IF v_record.id IS NULL OR v_record.first_attempt < v_window_start THEN
    INSERT INTO public.application_rate_limits (identifier, job_id, attempts, first_attempt, last_attempt)
    VALUES (p_identifier, p_job_id, 1, now(), now())
    ON CONFLICT (identifier, job_id)
    DO UPDATE SET
      attempts = 1,
      first_attempt = now(),
      last_attempt = now(),
      blocked_until = NULL;
    RETURN true;
  END IF;
  
  -- Check if would exceed limit
  IF v_record.attempts >= p_max_attempts THEN
    RETURN false;
  END IF;
  
  -- Increment attempts
  UPDATE public.application_rate_limits
  SET 
    attempts = attempts + 1,
    last_attempt = now(),
    blocked_until = CASE 
      WHEN attempts + 1 >= p_max_attempts 
      THEN now() + INTERVAL '1 minute' * p_block_minutes
      ELSE NULL
    END
  WHERE identifier = p_identifier AND job_id = p_job_id;
  
  RETURN true;
END;
$$;

-- Add application submission logging for security monitoring
CREATE TABLE IF NOT EXISTS public.application_security_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_type TEXT NOT NULL, -- 'submission', 'rate_limit', 'validation_error', 'duplicate'
  identifier TEXT NOT NULL, -- email or IP
  job_id UUID,
  application_id UUID,
  ip_address INET,
  user_agent TEXT,
  event_details JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on security log
ALTER TABLE public.application_security_log ENABLE ROW LEVEL SECURITY;

-- Only admins can view security logs
CREATE POLICY "Admins can view application security logs" 
ON public.application_security_log 
FOR SELECT 
USING (has_role('admin'));

-- System can create security logs
CREATE POLICY "System can create application security logs" 
ON public.application_security_log 
FOR INSERT 
WITH CHECK (true);

-- Enhanced application validation policy
-- Replace the existing overly permissive policy with a more secure one
DROP POLICY IF EXISTS "Allow anyone to create applications" ON public.applications;

CREATE POLICY "Allow controlled public application submission" 
ON public.applications 
FOR INSERT 
WITH CHECK (
  -- Basic field validation
  length(trim(name)) >= 2 AND
  length(trim(name)) <= 100 AND
  length(trim(email)) >= 5 AND
  length(trim(email)) <= 254 AND
  email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' AND
  (phone IS NULL OR length(trim(phone)) >= 10)
);