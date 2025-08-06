-- Add rate limiting function
CREATE OR REPLACE FUNCTION public.check_rate_limit(
  p_identifier text,
  p_attempt_type text,
  p_max_attempts integer DEFAULT 5,
  p_window_minutes integer DEFAULT 15,
  p_block_minutes integer DEFAULT 30
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_record auth_rate_limits%ROWTYPE;
  v_window_start timestamp with time zone;
BEGIN
  v_window_start := now() - interval '1 minute' * p_window_minutes;
  
  -- Get or create rate limit record
  SELECT * INTO v_record
  FROM public.auth_rate_limits
  WHERE identifier = p_identifier AND attempt_type = p_attempt_type;
  
  -- Check if currently blocked
  IF v_record.blocked_until IS NOT NULL AND v_record.blocked_until > now() THEN
    RETURN false;
  END IF;
  
  -- Reset if outside window
  IF v_record.first_attempt IS NULL OR v_record.first_attempt < v_window_start THEN
    INSERT INTO public.auth_rate_limits (identifier, attempt_type, attempts, first_attempt, last_attempt)
    VALUES (p_identifier, p_attempt_type, 1, now(), now())
    ON CONFLICT (identifier, attempt_type)
    DO UPDATE SET
      attempts = 1,
      first_attempt = now(),
      last_attempt = now(),
      blocked_until = NULL;
    RETURN true;
  END IF;
  
  -- Increment attempts
  UPDATE public.auth_rate_limits
  SET 
    attempts = attempts + 1,
    last_attempt = now(),
    blocked_until = CASE 
      WHEN attempts + 1 >= p_max_attempts 
      THEN now() + interval '1 minute' * p_block_minutes
      ELSE NULL
    END
  WHERE identifier = p_identifier AND attempt_type = p_attempt_type;
  
  -- Return whether request is allowed
  RETURN (v_record.attempts + 1) < p_max_attempts;
END;
$$;