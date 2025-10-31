-- Grant Super Administrator access to craig@m1growth.com
-- This migration adds the 'admin' role to the specified user

-- Insert admin role for craig@m1growth.com
INSERT INTO public.user_roles (user_id, role)
VALUES ('9127213b-72e0-43bb-8972-536112eb3c53', 'admin'::app_role)
ON CONFLICT (user_id, role) DO NOTHING;

-- Log the role assignment for audit purposes
INSERT INTO public.security_events (
  user_id,
  event_type,
  event_details
) VALUES (
  '9127213b-72e0-43bb-8972-536112eb3c53',
  'role_assigned',
  jsonb_build_object(
    'role', 'admin',
    'assigned_by', 'system_migration',
    'timestamp', now(),
    'reason', 'Super Administrator access granted'
  )
);

-- Verify the role was added
DO $$
DECLARE
  v_has_admin BOOLEAN;
BEGIN
  SELECT has_role('9127213b-72e0-43bb-8972-536112eb3c53', 'admin'::app_role) INTO v_has_admin;
  
  IF NOT v_has_admin THEN
    RAISE EXCEPTION 'Failed to grant admin role to user';
  END IF;
  
  RAISE NOTICE 'Successfully granted admin role to craig@m1growth.com (User ID: 9127213b-72e0-43bb-8972-536112eb3c53)';
END $$;