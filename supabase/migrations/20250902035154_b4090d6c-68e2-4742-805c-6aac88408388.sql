-- Replace problematic SECURITY DEFINER view with a denormalized public table
-- 1) Drop the view if it exists (removes Security Definer View linter error)
DROP VIEW IF EXISTS public.company_profiles_public;

-- 2) Create a public, denormalized table containing ONLY non-sensitive fields
CREATE TABLE IF NOT EXISTS public.company_profiles_public (
  id uuid PRIMARY KEY,
  company_name text,
  description text,
  industry text,
  location text,
  website text,
  logo_url text,
  company_size text,
  founded_year integer,
  culture_description text,
  benefits text[],
  created_at timestamptz,
  updated_at timestamptz
);

-- 3) Backfill from the source table (explicitly exclude contact_email/phone)
INSERT INTO public.company_profiles_public (
  id, company_name, description, industry, location, website, logo_url,
  company_size, founded_year, culture_description, benefits, created_at, updated_at
)
SELECT 
  id, company_name, description, industry, location, website, logo_url,
  company_size, founded_year, culture_description, benefits, created_at, updated_at
FROM public.company_profiles
ON CONFLICT (id) DO UPDATE SET
  company_name = EXCLUDED.company_name,
  description = EXCLUDED.description,
  industry = EXCLUDED.industry,
  location = EXCLUDED.location,
  website = EXCLUDED.website,
  logo_url = EXCLUDED.logo_url,
  company_size = EXCLUDED.company_size,
  founded_year = EXCLUDED.founded_year,
  culture_description = EXCLUDED.culture_description,
  benefits = EXCLUDED.benefits,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at;

-- 4) Trigger function to keep the public table in sync
CREATE OR REPLACE FUNCTION public.sync_company_profiles_public()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    DELETE FROM public.company_profiles_public WHERE id = OLD.id;
    RETURN OLD;
  END IF;

  -- INSERT or UPDATE
  INSERT INTO public.company_profiles_public AS cpp (
    id, company_name, description, industry, location, website, logo_url,
    company_size, founded_year, culture_description, benefits, created_at, updated_at
  ) VALUES (
    NEW.id, NEW.company_name, NEW.description, NEW.industry, NEW.location, NEW.website, NEW.logo_url,
    NEW.company_size, NEW.founded_year, NEW.culture_description, NEW.benefits, NEW.created_at, NEW.updated_at
  )
  ON CONFLICT (id) DO UPDATE SET
    company_name = EXCLUDED.company_name,
    description = EXCLUDED.description,
    industry = EXCLUDED.industry,
    location = EXCLUDED.location,
    website = EXCLUDED.website,
    logo_url = EXCLUDED.logo_url,
    company_size = EXCLUDED.company_size,
    founded_year = EXCLUDED.founded_year,
    culture_description = EXCLUDED.culture_description,
    benefits = EXCLUDED.benefits,
    created_at = EXCLUDED.created_at,
    updated_at = EXCLUDED.updated_at;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 5) Attach trigger to source table
DROP TRIGGER IF EXISTS trg_sync_company_profiles_public ON public.company_profiles;
CREATE TRIGGER trg_sync_company_profiles_public
AFTER INSERT OR UPDATE OR DELETE ON public.company_profiles
FOR EACH ROW EXECUTE FUNCTION public.sync_company_profiles_public();

-- 6) Indexes for performance
CREATE INDEX IF NOT EXISTS idx_company_profiles_public_created_at ON public.company_profiles_public (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_company_profiles_public_industry ON public.company_profiles_public (industry);
CREATE INDEX IF NOT EXISTS idx_company_profiles_public_location ON public.company_profiles_public (location);

-- 7) Explicit grants for read-only public access (no RLS needed)
GRANT SELECT ON public.company_profiles_public TO anon;
GRANT SELECT ON public.company_profiles_public TO authenticated;