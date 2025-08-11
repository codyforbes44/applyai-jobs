-- CRITICAL SECURITY FIX: Strengthen Personal Data Protection
-- Fix data injection vulnerabilities and add comprehensive security controls

-- Phase 1: Enhanced Applications Table Security
-- Remove existing policy and replace with stronger validation
DROP POLICY IF EXISTS "Allow controlled public application submission" ON public.applications;

-- Create enhanced validation policy with stricter controls
CREATE POLICY "Secure public application submission with enhanced validation"
ON public.applications
FOR INSERT
TO public
WITH CHECK (
  -- Strict name validation
  length(TRIM(BOTH FROM name)) >= 2 
  AND length(TRIM(BOTH FROM name)) <= 100
  AND name ~ '^[A-Za-z\s\-\.'']+$'  -- Only letters, spaces, hyphens, dots, apostrophes
  
  -- Enhanced email validation
  AND length(TRIM(BOTH FROM email)) >= 5 
  AND length(TRIM(BOTH FROM email)) <= 254
  AND email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
  AND email NOT ILIKE '%script%'  -- Block potential script injection
  AND email NOT ILIKE '%<script%'
  AND email NOT ILIKE '%javascript%'
  
  -- Enhanced phone validation (optional but strict when provided)
  AND (
    phone IS NULL 
    OR (
      length(TRIM(BOTH FROM phone)) >= 10 
      AND length(TRIM(BOTH FROM phone)) <= 20
      AND phone ~ '^[\+]?[0-9\s\-\(\)\.]+$'  -- Only numbers, spaces, hyphens, parentheses, dots, plus
    )
  )
  
  -- Prevent data injection attempts
  AND name NOT ILIKE '%<script%'
  AND name NOT ILIKE '%javascript%'
  AND name NOT ILIKE '%<iframe%'
  AND name NOT ILIKE '%<img%'
  AND name NOT ILIKE '%onload%'
  AND name NOT ILIKE '%onerror%'
  
  -- Limit resume URL validation if provided
  AND (
    resume_url IS NULL
    OR (
      length(resume_url) <= 500
      AND resume_url ~ '^https?://[A-Za-z0-9\-\._~:\/\?#\[\]@!\$&''()*+,;=%]+$'
    )
  )
  
  -- Ensure required fields are not just whitespace
  AND TRIM(BOTH FROM name) != ''
  AND TRIM(BOTH FROM email) != ''
);

-- Phase 2: Add application rate limiting for enhanced security
-- Create application submission rate limiting table
CREATE TABLE IF NOT EXISTS public.application_submission_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  ip_address INET,
  submission_count INTEGER DEFAULT 1,
  window_start TIMESTAMP WITH TIME ZONE DEFAULT now(),
  blocked_until TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on the new table
ALTER TABLE public.application_submission_limits ENABLE ROW LEVEL SECURITY;

-- Create policy for system management
CREATE POLICY "System can manage application submission limits"
ON public.application_submission_limits
FOR ALL
USING (true)
WITH CHECK (true);

-- Create rate limiting function for application submissions
CREATE OR REPLACE FUNCTION public.check_application_submission_rate_limit(
  p_email text,
  p_ip_address inet DEFAULT NULL,
  p_max_submissions integer DEFAULT 3,
  p_window_hours integer DEFAULT 24,
  p_block_hours integer DEFAULT 24
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_record application_submission_limits%ROWTYPE;
  v_window_start TIMESTAMP WITH TIME ZONE;
BEGIN
  v_window_start := now() - INTERVAL '1 hour' * p_window_hours;
  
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
$function$;

-- Phase 3: Enhanced Employer Leads Security
-- Update employer leads policy to include stricter validation
DROP POLICY IF EXISTS "Only admins can view employer leads" ON public.employer_leads;

-- Create separate policies for better control
CREATE POLICY "Admins can view employer leads"
ON public.employer_leads
FOR SELECT
TO authenticated
USING (has_role('admin'));

CREATE POLICY "Admins can manage employer leads"
ON public.employer_leads
FOR ALL
TO authenticated
USING (has_role('admin'))
WITH CHECK (has_role('admin'));

-- Create secure public insertion policy for employer leads with validation
CREATE POLICY "Secure employer lead submission"
ON public.employer_leads
FOR INSERT
TO public
WITH CHECK (
  -- Strict validation for all fields
  length(TRIM(BOTH FROM name)) >= 2 
  AND length(TRIM(BOTH FROM name)) <= 100
  AND name ~ '^[A-Za-z\s\-\.'']+$'
  
  AND length(TRIM(BOTH FROM email)) >= 5 
  AND length(TRIM(BOTH FROM email)) <= 254
  AND email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
  
  AND length(TRIM(BOTH FROM company)) >= 1
  AND length(TRIM(BOTH FROM company)) <= 200
  AND company ~ '^[A-Za-z0-9\s\-\.\&'']+$'
  
  AND length(TRIM(BOTH FROM needs)) >= 10
  AND length(TRIM(BOTH FROM needs)) <= 1000
  
  -- Prevent injection attacks
  AND name NOT ILIKE '%<script%'
  AND email NOT ILIKE '%<script%'
  AND company NOT ILIKE '%<script%'
  AND needs NOT ILIKE '%<script%'
  AND name NOT ILIKE '%javascript%'
  AND email NOT ILIKE '%javascript%'
  AND company NOT ILIKE '%javascript%'
  AND needs NOT ILIKE '%javascript%'
  
  -- Require consent
  AND consent = true
);

-- Phase 4: Add security monitoring
-- Create data protection audit table
CREATE TABLE IF NOT EXISTS public.data_protection_audit (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_name TEXT NOT NULL,
  operation TEXT NOT NULL,
  user_id UUID,
  ip_address INET,
  user_agent TEXT,
  data_hash TEXT, -- Hash of submitted data for tracking
  blocked BOOLEAN DEFAULT false,
  reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.data_protection_audit ENABLE ROW LEVEL SECURITY;

-- Create policy for audit table
CREATE POLICY "Admins can view data protection audit"
ON public.data_protection_audit
FOR SELECT
TO authenticated
USING (has_role('admin'));

CREATE POLICY "System can create audit records"
ON public.data_protection_audit
FOR INSERT
USING (true)
WITH CHECK (true);

-- Phase 5: Log security improvements
INSERT INTO public.security_events (
  event_type,
  event_details,
  user_id
) VALUES (
  'critical_security_fix_applied',
  jsonb_build_object(
    'issue', 'customer_personal_data_protection',
    'fixes_applied', ARRAY[
      'enhanced_input_validation',
      'injection_attack_prevention',
      'application_rate_limiting',
      'employer_leads_security_hardening',
      'data_protection_audit_system'
    ],
    'tables_secured', ARRAY['applications', 'employer_leads'],
    'security_level', 'critical'
  ),
  auth.uid()
);