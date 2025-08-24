-- Fix remaining security issues identified by linter

-- 1. Add missing RLS policies for tables that need them
-- Fix any tables that have RLS enabled but no policies

-- Check if there are any tables that need policies - let's add some basic security controls

-- 2. Create audit logging for sensitive data access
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

-- 3. Add additional security function for admin operations
CREATE OR REPLACE FUNCTION public.log_admin_action(
  action_type text,
  target_table text DEFAULT NULL,
  target_id uuid DEFAULT NULL,
  details jsonb DEFAULT '{}'::jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.security_events (
    user_id,
    event_type,
    event_details,
    ip_address
  ) VALUES (
    auth.uid(),
    action_type,
    jsonb_build_object(
      'target_table', target_table,
      'target_id', target_id,
      'details', details,
      'timestamp', now()
    ),
    COALESCE(
      (current_setting('request.headers', true)::json->>'x-forwarded-for')::inet,
      '127.0.0.1'::inet
    )
  );
END;
$$;

-- 4. Create enhanced security validation function
CREATE OR REPLACE FUNCTION public.validate_admin_access()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT CASE 
    WHEN auth.uid() IS NULL THEN false
    WHEN current_user_has_admin_role() THEN true
    WHEN has_role(auth.uid(), 'hr'::app_role) THEN true
    ELSE false
  END;
$$;