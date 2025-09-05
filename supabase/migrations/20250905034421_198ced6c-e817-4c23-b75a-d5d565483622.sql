
-- Ensure RLS is enabled (idempotent)
ALTER TABLE public.seo_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sitemap_entries ENABLE ROW LEVEL SECURITY;

-- Restrict SEO metadata to authenticated users and active rows only
DROP POLICY IF EXISTS "Authenticated users can read active SEO metadata" ON public.seo_metadata;
CREATE POLICY "Authenticated users can read active SEO metadata"
ON public.seo_metadata
FOR SELECT
USING (auth.role() = 'authenticated' AND is_active = true);

-- Restrict sitemap entries to authenticated users and active rows only
DROP POLICY IF EXISTS "Authenticated users can read active sitemap entries" ON public.sitemap_entries;
CREATE POLICY "Authenticated users can read active sitemap entries"
ON public.sitemap_entries
FOR SELECT
USING (auth.role() = 'authenticated' AND is_active = true);
