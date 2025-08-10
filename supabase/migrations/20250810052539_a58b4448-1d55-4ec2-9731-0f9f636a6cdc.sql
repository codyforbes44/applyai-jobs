-- PHASE 1: CRITICAL SECURITY FIXES

-- 1. Fix Privilege Escalation: Prevent users from updating their own role
DROP POLICY IF EXISTS "Users can update their own profile data" ON public.profiles;

-- Create separate policies: one for profile data, one for admin role updates
CREATE POLICY "Users can update their own profile data (except role)" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = user_id)
WITH CHECK (
  auth.uid() = user_id 
  AND (
    role IS NULL 
    OR role = (
      SELECT p.role FROM public.profiles p WHERE p.user_id = auth.uid()
    )
  )
);

-- Only admins can update user roles
CREATE POLICY "Admins can update any user roles" 
ON public.profiles 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles p 
    WHERE p.user_id = auth.uid() 
    AND p.role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles p 
    WHERE p.user_id = auth.uid() 
    AND p.role = 'admin'
  )
);

-- 2. Fix Security Definer Functions: Add proper search_path
CREATE OR REPLACE FUNCTION public.get_user_role(user_id uuid)
RETURNS text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT role FROM public.profiles WHERE profiles.user_id = $1;
$function$;

CREATE OR REPLACE FUNCTION public.has_role(required_role text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.user_id = auth.uid() 
    AND profiles.role = required_role
  );
$function$;

CREATE OR REPLACE FUNCTION public.check_rate_limit(p_identifier text, p_attempt_type text, p_max_attempts integer DEFAULT 5, p_window_minutes integer DEFAULT 15, p_block_minutes integer DEFAULT 30)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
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
  
  -- Return whether request is allowed (fail closed on errors)
  RETURN COALESCE((v_record.attempts + 1) < p_max_attempts, false);
END;
$function$;

-- 3. Restrict AI Settings Access: Remove public read access
DROP POLICY IF EXISTS "Allow public read access to ai_settings" ON public.ai_settings;

CREATE POLICY "Authenticated users can read ai_settings" 
ON public.ai_settings 
FOR SELECT 
USING (auth.role() = 'authenticated');

-- 4. Restrict Interview Questions to Authenticated Users
DROP POLICY IF EXISTS "Allow public read access to interview_questions" ON public.interview_questions;

CREATE POLICY "Authenticated users can read active interview questions" 
ON public.interview_questions 
FOR SELECT 
USING (auth.role() = 'authenticated' AND is_active = true);

-- 5. Add Security Event Logging Table
CREATE TABLE IF NOT EXISTS public.security_events (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id),
  event_type text NOT NULL,
  event_details jsonb DEFAULT '{}',
  ip_address inet,
  user_agent text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.security_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view security events" 
ON public.security_events 
FOR SELECT 
USING (has_role('admin'));

CREATE POLICY "System can create security events" 
ON public.security_events 
FOR INSERT 
WITH CHECK (true);

-- 6. Create Security Function for Role Changes
CREATE OR REPLACE FUNCTION public.log_role_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- Log role changes
  IF OLD.role IS DISTINCT FROM NEW.role THEN
    INSERT INTO public.security_events (
      user_id,
      event_type,
      event_details
    ) VALUES (
      NEW.user_id,
      'role_change',
      jsonb_build_object(
        'old_role', OLD.role,
        'new_role', NEW.role,
        'changed_by', auth.uid()
      )
    );
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Create trigger for role change logging
DROP TRIGGER IF EXISTS log_profile_role_changes ON public.profiles;
CREATE TRIGGER log_profile_role_changes
  AFTER UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.log_role_change();