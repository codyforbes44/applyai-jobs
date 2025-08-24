-- Harden functions by setting immutable search_path and using auth schema

-- 1) Recreate audit_sensitive_data_access with fixed search_path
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
$$ LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO 'public', 'auth';

-- 2) Recreate log_admin_action with fixed search_path
CREATE OR REPLACE FUNCTION public.log_admin_action(
  action_type text,
  target_table text DEFAULT NULL,
  target_id uuid DEFAULT NULL,
  details jsonb DEFAULT '{}'::jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'auth'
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