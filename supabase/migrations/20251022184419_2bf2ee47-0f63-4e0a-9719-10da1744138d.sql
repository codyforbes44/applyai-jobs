-- Add page access rule for ElevenLabs webhooks
INSERT INTO public.page_access_rules (page_path, admin_section_id, required_roles, priority) 
VALUES ('/admin/elevenlabs-webhooks', 'elevenlabs-webhooks', ARRAY['admin'::app_role], 80)
ON CONFLICT (page_path) DO NOTHING;