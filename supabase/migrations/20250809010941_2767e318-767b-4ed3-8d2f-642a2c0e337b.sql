-- Critical Security Fixes Migration

-- 1. Create interview_audit_log table for security event logging
CREATE TABLE public.interview_audit_log (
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

-- Create policy for interview_audit_log (admins can view, system can insert)
CREATE POLICY "Admins can view interview audit logs" 
ON public.interview_audit_log 
FOR SELECT 
USING (has_role('admin'));

CREATE POLICY "System can create interview audit logs" 
ON public.interview_audit_log 
FOR INSERT 
WITH CHECK (true);

-- 2. Create role_change_audit table 
CREATE TABLE public.role_change_audit (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  old_role TEXT,
  new_role TEXT,
  changed_by UUID,
  changed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  ip_address INET,
  user_agent TEXT
);

-- Enable RLS on role_change_audit
ALTER TABLE public.role_change_audit ENABLE ROW LEVEL SECURITY;

-- Create policies for role_change_audit
CREATE POLICY "Admins can view role change audit" 
ON public.role_change_audit 
FOR SELECT 
USING (has_role('admin'));

CREATE POLICY "System can create audit records" 
ON public.role_change_audit 
FOR INSERT 
WITH CHECK (true);

-- 3. Create secure function to get user role (prevents recursive RLS)
CREATE OR REPLACE FUNCTION public.get_user_role(user_id UUID)
RETURNS TEXT
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = 'public'
AS $function$
  SELECT role FROM public.profiles WHERE profiles.user_id = $1;
$function$;

-- 4. Create trigger function for role change auditing
CREATE OR REPLACE FUNCTION public.audit_role_changes()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $function$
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
$function$;

-- 5. Create trigger on profiles table for role changes
CREATE TRIGGER audit_role_changes_trigger
  AFTER UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.audit_role_changes();

-- 6. Drop existing problematic RLS policies on profiles
DROP POLICY IF EXISTS "Users can update their own profile data" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update user roles" ON public.profiles;

-- 7. Create new secure RLS policies for profiles
CREATE POLICY "Users can update their own profile data" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = user_id)
WITH CHECK (
  auth.uid() = user_id AND 
  -- Prevent users from changing their own role unless they're already admin
  (role IS NULL OR role = (SELECT profiles.role FROM public.profiles WHERE profiles.user_id = auth.uid()))
);

CREATE POLICY "Admins can update user roles" 
ON public.profiles 
FOR UPDATE 
USING (has_role('admin'))
WITH CHECK (has_role('admin'));

-- 8. Secure ai_settings table - restrict public write access
DROP POLICY IF EXISTS "Allow public write access to ai_settings" ON public.ai_settings;

CREATE POLICY "Admins can manage ai_settings" 
ON public.ai_settings 
FOR ALL 
USING (has_role('admin'))
WITH CHECK (has_role('admin'));

-- 9. Secure zapier_webhooks table - restrict to authenticated users with proper roles
DROP POLICY IF EXISTS "Allow authenticated write access" ON public.zapier_webhooks;

CREATE POLICY "Admins can manage zapier webhooks" 
ON public.zapier_webhooks 
FOR ALL 
USING (has_role('admin') OR has_role('hr'))
WITH CHECK (has_role('admin') OR has_role('hr'));

-- 10. Secure interview_questions table - restrict write access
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