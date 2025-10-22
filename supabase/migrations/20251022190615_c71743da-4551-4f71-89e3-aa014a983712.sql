-- Create XML job feeds table for managing external job feed imports
CREATE TABLE IF NOT EXISTS public.xml_job_feeds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.company_profiles(id) ON DELETE CASCADE,
  feed_name TEXT NOT NULL,
  feed_url TEXT NOT NULL,
  field_mappings JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sync_frequency_hours INTEGER NOT NULL DEFAULT 24,
  last_sync_at TIMESTAMPTZ,
  last_sync_status TEXT,
  last_sync_error TEXT,
  jobs_imported INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  -- Validations
  CONSTRAINT valid_feed_name CHECK (length(trim(feed_name)) >= 2 AND length(trim(feed_name)) <= 100),
  CONSTRAINT valid_feed_url CHECK (feed_url ~* '^https?://'),
  CONSTRAINT valid_sync_frequency CHECK (sync_frequency_hours >= 1 AND sync_frequency_hours <= 168)
);

-- Enable RLS
ALTER TABLE public.xml_job_feeds ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Admins can manage all XML feeds"
ON public.xml_job_feeds
FOR ALL
USING (current_user_has_admin_role())
WITH CHECK (current_user_has_admin_role());

CREATE POLICY "Company owners can manage their feeds"
ON public.xml_job_feeds
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.company_profiles
    WHERE company_profiles.id = xml_job_feeds.company_id
    AND company_profiles.user_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.company_profiles
    WHERE company_profiles.id = xml_job_feeds.company_id
    AND company_profiles.user_id = auth.uid()
  )
);

-- Create trigger for updated_at
CREATE OR REPLACE FUNCTION public.update_xml_job_feeds_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_xml_job_feeds_updated_at
  BEFORE UPDATE ON public.xml_job_feeds
  FOR EACH ROW
  EXECUTE FUNCTION public.update_xml_job_feeds_updated_at();

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_xml_job_feeds_company ON public.xml_job_feeds(company_id);
CREATE INDEX IF NOT EXISTS idx_xml_job_feeds_active ON public.xml_job_feeds(is_active) WHERE is_active = true;