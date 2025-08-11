-- Fix Webhook URL Security Vulnerability
-- Restrict zapier_webhooks read access to admins and HR only

-- Drop the overly permissive policy that allows any authenticated user to read webhooks
DROP POLICY IF EXISTS "Allow authenticated read access" ON public.zapier_webhooks;

-- Create new restrictive policy for webhook read access
CREATE POLICY "Admins and HR can view zapier webhooks" 
ON public.zapier_webhooks 
FOR SELECT 
USING (
  current_user_has_admin_role() OR user_has_role('hr')
);

-- Update the management policy to be more explicit
DROP POLICY IF EXISTS "Admins can manage zapier webhooks" ON public.zapier_webhooks;

-- Create separate policies for better granular control
CREATE POLICY "Admins and HR can create zapier webhooks" 
ON public.zapier_webhooks 
FOR INSERT 
WITH CHECK (
  current_user_has_admin_role() OR user_has_role('hr')
);

CREATE POLICY "Admins and HR can update zapier webhooks" 
ON public.zapier_webhooks 
FOR UPDATE 
USING (
  current_user_has_admin_role() OR user_has_role('hr')
)
WITH CHECK (
  current_user_has_admin_role() OR user_has_role('hr')
);

CREATE POLICY "Admins and HR can delete zapier webhooks" 
ON public.zapier_webhooks 
FOR DELETE 
USING (
  current_user_has_admin_role() OR user_has_role('hr')
);

-- Log this security improvement
INSERT INTO public.security_events (
  event_type,
  event_details
) VALUES (
  'security_policy_updated',
  jsonb_build_object(
    'table', 'zapier_webhooks',
    'change', 'restricted_webhook_access',
    'description', 'Limited webhook URL access to admins and HR only',
    'previous_policy', 'any authenticated user could read',
    'new_policy', 'admins and HR only',
    'security_impact', 'prevents webhook URL theft by competitors',
    'updated_at', now()
  )
);