-- Security Fix 1: Fix Critical Role Escalation Vulnerability
-- Drop existing profile policies that allow users to modify their own roles
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;

-- Create separate policies for profile updates vs role management
CREATE POLICY "Users can update their own profile data" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = user_id)
WITH CHECK (
  auth.uid() = user_id 
  AND (
    -- Users cannot change their own role
    OLD.role = NEW.role 
    OR OLD.role IS NULL
  )
);

-- Only admins can update user roles
CREATE POLICY "Admins can update user roles" 
ON public.profiles 
FOR UPDATE 
USING (has_role('admin'::text))
WITH CHECK (has_role('admin'::text));

-- Security Fix 2: Strengthen Database Functions
-- Update get_user_role function with proper security context
CREATE OR REPLACE FUNCTION public.get_user_role(user_id uuid)
RETURNS text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $function$
  SELECT role FROM public.profiles WHERE profiles.user_id = $1;
$function$;

-- Update has_role function with proper security context
CREATE OR REPLACE FUNCTION public.has_role(required_role text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.user_id = auth.uid() 
    AND profiles.role = required_role
  );
$function$;

-- Security Fix 3: Create audit table for role changes
CREATE TABLE IF NOT EXISTS public.role_change_audit (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  old_role text,
  new_role text,
  changed_by uuid,
  changed_at timestamp with time zone NOT NULL DEFAULT now(),
  ip_address inet,
  user_agent text
);

-- Enable RLS on audit table
ALTER TABLE public.role_change_audit ENABLE ROW LEVEL SECURITY;

-- Only admins can view audit logs
CREATE POLICY "Admins can view role change audit"
ON public.role_change_audit
FOR SELECT
USING (has_role('admin'::text));

-- System can insert audit records
CREATE POLICY "System can create audit records"
ON public.role_change_audit
FOR INSERT
WITH CHECK (true);

-- Create trigger function to log role changes
CREATE OR REPLACE FUNCTION public.audit_role_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  -- Only log when role actually changes
  IF OLD.role IS DISTINCT FROM NEW.role THEN
    INSERT INTO public.role_change_audit (
      user_id,
      old_role,
      new_role,
      changed_by
    ) VALUES (
      NEW.user_id,
      OLD.role,
      NEW.role,
      auth.uid()
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for role change auditing
DROP TRIGGER IF EXISTS audit_profile_role_changes ON public.profiles;
CREATE TRIGGER audit_profile_role_changes
  AFTER UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.audit_role_changes();

-- Security Fix 4: Add rate limiting table for authentication attempts
CREATE TABLE IF NOT EXISTS public.auth_rate_limits (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  identifier text NOT NULL, -- email or IP address
  attempt_type text NOT NULL, -- 'login', 'signup', 'password_reset'
  attempts integer NOT NULL DEFAULT 1,
  first_attempt timestamp with time zone NOT NULL DEFAULT now(),
  last_attempt timestamp with time zone NOT NULL DEFAULT now(),
  blocked_until timestamp with time zone,
  UNIQUE(identifier, attempt_type)
);

-- Enable RLS on rate limiting table
ALTER TABLE public.auth_rate_limits ENABLE ROW LEVEL SECURITY;

-- System can manage rate limiting records
CREATE POLICY "System can manage rate limits"
ON public.auth_rate_limits
FOR ALL
USING (true)
WITH CHECK (true);

-- Security Fix 5: Create function to check rate limits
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