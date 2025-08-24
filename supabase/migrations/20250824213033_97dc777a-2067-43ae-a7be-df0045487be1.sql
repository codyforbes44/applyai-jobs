-- Phase 1: Critical Data Protection - Add missing RLS policies (Fixed)

-- 1. Secure anonymous_users table - restrict to system operations only
ALTER TABLE public.anonymous_users ENABLE ROW LEVEL SECURITY;

-- Remove overly permissive policy and add restricted access
DROP POLICY IF EXISTS "System can manage anonymous users" ON public.anonymous_users;

CREATE POLICY "System can create anonymous users" 
ON public.anonymous_users 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "System can update anonymous users" 
ON public.anonymous_users 
FOR UPDATE 
USING (true);

-- 2. Secure anonymous_profiles table - restrict to system operations only  
ALTER TABLE public.anonymous_profiles ENABLE ROW LEVEL SECURITY;

-- Remove overly permissive policy and add restricted access
DROP POLICY IF EXISTS "System can manage anonymous profiles" ON public.anonymous_profiles;

CREATE POLICY "System can create anonymous profiles" 
ON public.anonymous_profiles 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "System can update anonymous profiles" 
ON public.anonymous_profiles 
FOR UPDATE 
USING (true);

-- 3. Add missing RLS policies for company_role_customizations
ALTER TABLE public.company_role_customizations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view company role customizations"
ON public.company_role_customizations
FOR SELECT
USING (
  -- Users can view if they have admin/hr role
  current_user_has_admin_role() OR has_role(auth.uid(), 'hr'::app_role)
);

CREATE POLICY "Admins can manage company role customizations"
ON public.company_role_customizations
FOR ALL
USING (current_user_has_admin_role())
WITH CHECK (current_user_has_admin_role());

-- 4. Add missing RLS policies for interview_sessions
ALTER TABLE public.interview_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "System can create interview sessions"
ON public.interview_sessions
FOR INSERT
WITH CHECK (true);

CREATE POLICY "System can update interview sessions"
ON public.interview_sessions
FOR UPDATE
USING (true);

CREATE POLICY "Admins can view all interview sessions"
ON public.interview_sessions
FOR SELECT
USING (current_user_has_admin_role() OR has_role(auth.uid(), 'hr'::app_role));

-- 5. Add missing RLS policies for interviews table
ALTER TABLE public.interviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own interviews"
ON public.interviews
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own interviews"
ON public.interviews
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own interviews"
ON public.interviews
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all interviews"
ON public.interviews
FOR ALL
USING (current_user_has_admin_role())
WITH CHECK (current_user_has_admin_role());

-- 6. Create audit function for sensitive data access
CREATE OR REPLACE FUNCTION public.audit_sensitive_data_access()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.security_events (
    user_id,
    event_type,
    event_details,
    ip_address
  ) VALUES (
    auth.uid(),
    'sensitive_data_access',
    jsonb_build_object(
      'table', TG_TABLE_NAME,
      'operation', TG_OP,
      'record_id', COALESCE(NEW.id, OLD.id)
    ),
    COALESCE(
      (current_setting('request.headers', true)::json->>'x-forwarded-for')::inet,
      '127.0.0.1'::inet
    )
  );
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add audit triggers for sensitive tables (INSERT/UPDATE/DELETE only)
CREATE TRIGGER audit_company_profiles_access
  AFTER INSERT OR UPDATE OR DELETE ON public.company_profiles
  FOR EACH ROW EXECUTE FUNCTION public.audit_sensitive_data_access();

CREATE TRIGGER audit_interview_sessions_access
  AFTER INSERT OR UPDATE OR DELETE ON public.interview_sessions
  FOR EACH ROW EXECUTE FUNCTION public.audit_sensitive_data_access();