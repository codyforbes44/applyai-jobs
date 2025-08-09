-- Critical Security Fixes Migration (Updated)

-- 1. Create interview_audit_log table for security event logging (if not exists)
CREATE TABLE IF NOT EXISTS public.interview_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  user_id UUID,
  application_id UUID,
  interview_session_id UUID,
  details JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on interview_audit_log
ALTER TABLE public.interview_audit_log ENABLE ROW LEVEL SECURITY;

-- Create policies for interview_audit_log (if not exists)
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'interview_audit_log' AND policyname = 'Admins can view interview audit logs') THEN
    CREATE POLICY "Admins can view interview audit logs" 
    ON public.interview_audit_log 
    FOR SELECT 
    USING (has_role('admin'));
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'interview_audit_log' AND policyname = 'System can create interview audit logs') THEN
    CREATE POLICY "System can create interview audit logs" 
    ON public.interview_audit_log 
    FOR INSERT 
    WITH CHECK (true);
  END IF;
END $$;

-- 2. Update existing RLS policies on profiles to fix privilege escalation
DROP POLICY IF EXISTS "Users can update their own profile data" ON public.profiles;

CREATE POLICY "Users can update their own profile data" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = user_id)
WITH CHECK (
  auth.uid() = user_id AND 
  -- Prevent users from changing their own role unless they're already admin
  (role IS NULL OR role = (SELECT profiles.role FROM public.profiles WHERE profiles.user_id = auth.uid()))
);

-- 3. Secure ai_settings table - restrict public write access
DROP POLICY IF EXISTS "Allow public write access to ai_settings" ON public.ai_settings;

CREATE POLICY "Admins can manage ai_settings" 
ON public.ai_settings 
FOR ALL 
USING (has_role('admin'))
WITH CHECK (has_role('admin'));

-- 4. Secure zapier_webhooks table - restrict to authenticated users with proper roles
DROP POLICY IF EXISTS "Allow authenticated write access" ON public.zapier_webhooks;

CREATE POLICY "Admins can manage zapier webhooks" 
ON public.zapier_webhooks 
FOR ALL 
USING (has_role('admin') OR has_role('hr'))
WITH CHECK (has_role('admin') OR has_role('hr'));

-- 5. Secure interview_questions table - restrict write access
DROP POLICY IF EXISTS "Allow authenticated write access" ON public.interview_questions;

CREATE POLICY "Admins can manage interview questions" 
ON public.interview_questions 
FOR INSERT 
USING (has_role('admin') OR has_role('hr'))
WITH CHECK (has_role('admin') OR has_role('hr'));

CREATE POLICY "Admins can update interview questions" 
ON public.interview_questions 
FOR UPDATE 
USING (has_role('admin') OR has_role('hr'))
WITH CHECK (has_role('admin') OR has_role('hr'));

CREATE POLICY "Admins can delete interview questions" 
ON public.interview_questions 
FOR DELETE 
USING (has_role('admin') OR has_role('hr'));