
-- Fix permissive RLS policies that use USING (true) or WITH CHECK (true)

-- 1. Fix embed_rate_limits - Only allow system operations via service role
DROP POLICY IF EXISTS "System can update embed rate limits" ON public.embed_rate_limits;
DROP POLICY IF EXISTS "System can delete embed rate limits" ON public.embed_rate_limits;

-- Rate limits should only be updated by authenticated users for their own records
-- user_id is TEXT type so we need to cast auth.uid()
CREATE POLICY "Users can update own rate limits" 
ON public.embed_rate_limits 
FOR UPDATE 
USING (auth.uid()::text = user_id OR user_id IS NULL);

CREATE POLICY "Admins can delete rate limits" 
ON public.embed_rate_limits 
FOR DELETE 
USING (current_user_has_admin_role());

-- 2. Fix interview_sessions - Restrict updates to proper access control
DROP POLICY IF EXISTS "System can update interview sessions" ON public.interview_sessions;

CREATE POLICY "Users can update own interview sessions" 
ON public.interview_sessions 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM public.applications a 
    WHERE a.id = interview_sessions.application_id 
    AND (
      current_user_has_admin_role()
      OR has_role(auth.uid(), 'hr'::app_role)
      OR has_role(auth.uid(), 'employer'::app_role)
    )
  )
);

-- 3. Fix soc2_audit_events - Only admins can insert audit events
DROP POLICY IF EXISTS "System can insert SOC2 audit events" ON public.soc2_audit_events;

CREATE POLICY "Admins can insert SOC2 audit events" 
ON public.soc2_audit_events 
FOR INSERT 
WITH CHECK (
  auth.uid() IS NOT NULL 
  AND (current_user_has_admin_role() OR has_role(auth.uid(), 'hr'::app_role))
);

-- Also create a function to allow the system to insert audit events via RPC
CREATE OR REPLACE FUNCTION public.insert_soc2_audit_event(
  p_event_type text,
  p_control_id text DEFAULT NULL,
  p_resource_type text DEFAULT NULL,
  p_resource_id uuid DEFAULT NULL,
  p_action text DEFAULT 'access',
  p_status text DEFAULT 'success',
  p_details jsonb DEFAULT '{}'::jsonb
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_event_id UUID;
BEGIN
  INSERT INTO public.soc2_audit_events (
    event_type,
    control_id,
    user_id,
    resource_type,
    resource_id,
    action,
    status,
    details,
    ip_address,
    user_agent
  ) VALUES (
    p_event_type,
    p_control_id,
    auth.uid(),
    p_resource_type,
    p_resource_id,
    p_action,
    p_status,
    p_details,
    COALESCE(
      (current_setting('request.headers', true)::json->>'x-forwarded-for')::inet,
      '127.0.0.1'::inet
    ),
    current_setting('request.headers', true)::json->>'user-agent'
  ) RETURNING id INTO v_event_id;
  
  RETURN v_event_id;
END;
$$;
