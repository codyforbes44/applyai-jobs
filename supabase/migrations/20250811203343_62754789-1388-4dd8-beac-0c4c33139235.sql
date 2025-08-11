-- Critical Security Fixes Migration

-- 1. Fix User Role Self-Modification Vulnerability
-- Remove ability for users to modify their own roles in profiles table
DROP POLICY IF EXISTS "Users can update their own profile data (except role)" ON public.profiles;

-- Create new policy that explicitly prevents role changes by regular users
CREATE POLICY "Users can update their own profile data (no role changes)" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = user_id)
WITH CHECK (
  auth.uid() = user_id 
  AND (
    -- Role field cannot be changed by regular users
    (role IS NULL OR role = (SELECT p.role FROM profiles p WHERE p.user_id = auth.uid()))
    -- Only admins can change roles
    OR current_user_has_admin_role()
  )
);

-- 2. Fix Applications Table PII Exposure
-- Drop the existing overly permissive policy
DROP POLICY IF EXISTS "Secure public application submission with enhanced validation" ON public.applications;

-- Create new policy with stricter PII protection
CREATE POLICY "Secure application submission with PII protection" 
ON public.applications 
FOR INSERT 
WITH CHECK (
  -- Basic validation
  length(TRIM(BOTH FROM name)) >= 2 
  AND length(TRIM(BOTH FROM name)) <= 50  -- Reduced from 100
  AND name ~ '^[A-Za-z\s\-\.'']+$'
  AND length(TRIM(BOTH FROM email)) >= 5 
  AND length(TRIM(BOTH FROM email)) <= 254 
  AND email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
  
  -- Enhanced security checks
  AND name !~* '(script|javascript|iframe|img|onload|onerror|eval|alert|document)'
  AND email !~* '(script|javascript|iframe|img|onload|onerror|eval|alert|document)'
  
  -- Phone validation (if provided)
  AND (
    phone IS NULL 
    OR (
      length(TRIM(BOTH FROM phone)) >= 10 
      AND length(TRIM(BOTH FROM phone)) <= 15  -- Reduced from 20
      AND phone ~ '^[\+]?[0-9\s\-\(\)\.]+$'
      AND phone !~* '(script|javascript|iframe|img|onload|onerror|eval|alert|document)'
    )
  )
  
  -- Resume URL validation (if provided)
  AND (
    resume_url IS NULL 
    OR (
      length(resume_url) <= 300  -- Reduced from 500
      AND resume_url ~ '^https?://[A-Za-z0-9\-\._~:\/\?#\[\]@!\$&''()*+,;=%]+$'
      AND resume_url !~* '(script|javascript|iframe|img|onload|onerror|eval|alert|document)'
    )
  )
  
  -- Ensure no empty strings
  AND TRIM(BOTH FROM name) <> ''
  AND TRIM(BOTH FROM email) <> ''
);

-- 3. Create secure role assignment function (admin only)
CREATE OR REPLACE FUNCTION public.assign_user_role(
  target_user_id uuid,
  new_role app_role
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  current_admin_role boolean;
BEGIN
  -- Check if current user is admin
  SELECT current_user_has_admin_role() INTO current_admin_role;
  
  IF NOT current_admin_role THEN
    RAISE EXCEPTION 'Only administrators can assign roles';
  END IF;
  
  -- Prevent self-demotion from admin role
  IF auth.uid() = target_user_id AND new_role != 'admin' THEN
    RAISE EXCEPTION 'Administrators cannot remove their own admin role';
  END IF;
  
  -- Insert or update the role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (target_user_id, new_role)
  ON CONFLICT (user_id, role) DO NOTHING;
  
  -- Log the role assignment
  INSERT INTO public.security_events (
    user_id,
    event_type,
    event_details
  ) VALUES (
    target_user_id,
    'role_assigned',
    jsonb_build_object(
      'role', new_role,
      'assigned_by', auth.uid(),
      'timestamp', now()
    )
  );
  
  RETURN true;
END;
$$;

-- 4. Create secure role removal function (admin only)
CREATE OR REPLACE FUNCTION public.remove_user_role(
  target_user_id uuid,
  role_to_remove app_role
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  current_admin_role boolean;
BEGIN
  -- Check if current user is admin
  SELECT current_user_has_admin_role() INTO current_admin_role;
  
  IF NOT current_admin_role THEN
    RAISE EXCEPTION 'Only administrators can remove roles';
  END IF;
  
  -- Prevent self-removal of admin role
  IF auth.uid() = target_user_id AND role_to_remove = 'admin' THEN
    RAISE EXCEPTION 'Administrators cannot remove their own admin role';
  END IF;
  
  -- Remove the role
  DELETE FROM public.user_roles 
  WHERE user_id = target_user_id AND role = role_to_remove;
  
  -- Log the role removal
  INSERT INTO public.security_events (
    user_id,
    event_type,
    event_details
  ) VALUES (
    target_user_id,
    'role_removed',
    jsonb_build_object(
      'role', role_to_remove,
      'removed_by', auth.uid(),
      'timestamp', now()
    )
  );
  
  RETURN true;
END;
$$;

-- 5. Enhanced rate limiting for applications
CREATE OR REPLACE FUNCTION public.check_enhanced_application_rate_limit(
  p_email text,
  p_ip_address inet DEFAULT NULL,
  p_max_submissions integer DEFAULT 2,  -- Reduced from 3
  p_window_hours integer DEFAULT 24,
  p_block_hours integer DEFAULT 48  -- Increased from 24
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_record application_submission_limits%ROWTYPE;
  v_window_start TIMESTAMP WITH TIME ZONE;
  v_suspicious_activity boolean := false;
BEGIN
  v_window_start := now() - INTERVAL '1 hour' * p_window_hours;
  
  -- Check for suspicious patterns
  SELECT COUNT(*) > 5 INTO v_suspicious_activity
  FROM public.application_submission_limits
  WHERE ip_address = p_ip_address
    AND window_start > now() - INTERVAL '1 hour';
  
  IF v_suspicious_activity THEN
    -- Log suspicious activity
    INSERT INTO public.security_events (
      event_type,
      event_details
    ) VALUES (
      'suspicious_application_activity',
      jsonb_build_object(
        'ip_address', p_ip_address,
        'email', p_email,
        'detected_at', now()
      )
    );
    RETURN false;
  END IF;
  
  -- Get existing record for this email
  SELECT * INTO v_record
  FROM public.application_submission_limits
  WHERE email = p_email
    AND window_start > v_window_start;
  
  -- Check if currently blocked
  IF v_record.blocked_until IS NOT NULL AND v_record.blocked_until > now() THEN
    RETURN false;
  END IF;
  
  -- Create new record or reset if outside window
  IF v_record.id IS NULL OR v_record.window_start < v_window_start THEN
    INSERT INTO public.application_submission_limits (
      email, 
      ip_address, 
      submission_count, 
      window_start
    )
    VALUES (p_email, p_ip_address, 1, now())
    ON CONFLICT (email) 
    DO UPDATE SET
      submission_count = 1,
      window_start = now(),
      blocked_until = NULL,
      updated_at = now();
    RETURN true;
  END IF;
  
  -- Check if would exceed limit
  IF v_record.submission_count >= p_max_submissions THEN
    -- Block future submissions
    UPDATE public.application_submission_limits
    SET blocked_until = now() + INTERVAL '1 hour' * p_block_hours
    WHERE email = p_email;
    
    -- Log rate limit exceeded
    INSERT INTO public.security_events (
      event_type,
      event_details
    ) VALUES (
      'application_rate_limit_exceeded',
      jsonb_build_object(
        'email', p_email,
        'ip_address', p_ip_address,
        'submissions', v_record.submission_count,
        'blocked_until', now() + INTERVAL '1 hour' * p_block_hours
      )
    );
    
    RETURN false;
  END IF;
  
  -- Increment submission count
  UPDATE public.application_submission_limits
  SET 
    submission_count = submission_count + 1,
    updated_at = now()
  WHERE email = p_email;
  
  RETURN true;
END;
$$;

-- Grant execute permissions for the new functions
GRANT EXECUTE ON FUNCTION public.assign_user_role TO authenticated;
GRANT EXECUTE ON FUNCTION public.remove_user_role TO authenticated;
GRANT EXECUTE ON FUNCTION public.check_enhanced_application_rate_limit TO anon;
GRANT EXECUTE ON FUNCTION public.check_enhanced_application_rate_limit TO authenticated;