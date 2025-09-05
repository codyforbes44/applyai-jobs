-- Tighten SEO table policies to require authenticated users only
-- Current policies allow any role to read active data, this restricts to authenticated users

-- Update seo_metadata policy to require authenticated role
DROP POLICY IF EXISTS "Authenticated users can read active SEO metadata" ON public.seo_metadata;
CREATE POLICY "Authenticated users can read active SEO metadata"
ON public.seo_metadata
FOR SELECT
USING (auth.role() = 'authenticated' AND is_active = true);

-- Update sitemap_entries policy to require authenticated role  
DROP POLICY IF EXISTS "Authenticated users can read active sitemap entries" ON public.sitemap_entries;
CREATE POLICY "Authenticated users can read active sitemap entries"
ON public.sitemap_entries
FOR SELECT
USING (auth.role() = 'authenticated' AND is_active = true);

-- Log this security enhancement
INSERT INTO public.security_audit_log (event_type, event_details, severity)
VALUES (
  'policy_hardening',
  jsonb_build_object(
    'tables', ARRAY['seo_metadata', 'sitemap_entries'],
    'change', 'restricted_public_access_to_authenticated_only',
    'timestamp', now()
  ),
  'medium'
);