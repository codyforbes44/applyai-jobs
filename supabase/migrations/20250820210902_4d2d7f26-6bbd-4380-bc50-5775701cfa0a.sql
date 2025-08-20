-- Fix RLS policies for zapier_webhooks (no user_id column - admin-only table)

-- Enable RLS on zapier_webhooks if not already enabled
ALTER TABLE public.zapier_webhooks ENABLE ROW LEVEL SECURITY;

-- Add RLS policies for zapier_webhooks (admin-only since no user ownership)
CREATE POLICY "Only admins can manage zapier webhooks"
  ON public.zapier_webhooks
  FOR ALL
  USING (public.user_has_role('admin'::app_role))
  WITH CHECK (public.user_has_role('admin'::app_role));

-- Fix search_path for remaining functions (linter warnings)
-- Update functions to have proper search_path set

-- Update the trigger function to have search_path
CREATE OR REPLACE FUNCTION public.update_voice_interactions_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Update knowledge base trigger function
CREATE OR REPLACE FUNCTION public.update_knowledge_base_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Update jobs trigger function
CREATE OR REPLACE FUNCTION public.update_jobs_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

-- Log final cleanup
INSERT INTO public.security_events (
  event_type,
  event_details
) VALUES (
  'security_hardening',
  jsonb_build_object(
    'action', 'fix_rls_and_search_path',
    'timestamp', now(),
    'fixed_rls', 'zapier_webhooks_admin_only',
    'fixed_search_path', 'trigger_functions',
    'description', 'Fixed remaining RLS policy gaps and function security settings'
  )
);