-- Fix Security Definer View error by properly handling the existing table
-- The company_profiles_public is already a table, not a view

-- 1) First, let's check if there are any security definer issues with the table itself
-- Drop and recreate the sync trigger function with proper security settings
CREATE OR REPLACE FUNCTION public.sync_company_profiles_public()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    DELETE FROM public.company_profiles_public WHERE id = OLD.id;
    RETURN OLD;
  END IF;

  -- INSERT or UPDATE - explicitly exclude sensitive fields
  INSERT INTO public.company_profiles_public (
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
    updated_at = EXCLUDED.updated_at;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = 'public';

-- 2) Recreate the trigger
DROP TRIGGER IF EXISTS trg_sync_company_profiles_public ON public.company_profiles;
CREATE TRIGGER trg_sync_company_profiles_public
AFTER INSERT OR UPDATE OR DELETE ON public.company_profiles
FOR EACH ROW EXECUTE FUNCTION public.sync_company_profiles_public();

-- 3) Ensure the public table has no sensitive columns (should already be the case)
-- Remove any potential sensitive columns if they exist
DO $$
BEGIN
  -- Remove contact_email if it exists
  IF EXISTS (SELECT 1 FROM information_schema.columns 
             WHERE table_schema = 'public' 
             AND table_name = 'company_profiles_public' 
             AND column_name = 'contact_email') THEN
    ALTER TABLE public.company_profiles_public DROP COLUMN contact_email;
  END IF;
  
  -- Remove contact_phone if it exists
  IF EXISTS (SELECT 1 FROM information_schema.columns 
             WHERE table_schema = 'public' 
             AND table_name = 'company_profiles_public' 
             AND column_name = 'contact_phone') THEN
    ALTER TABLE public.company_profiles_public DROP COLUMN contact_phone;
  END IF;
END
$$;

-- 4) Ensure proper permissions (read-only public access)
GRANT SELECT ON public.company_profiles_public TO anon;
GRANT SELECT ON public.company_profiles_public TO authenticated;

-- 5) Revoke any potentially problematic permissions
REVOKE INSERT, UPDATE, DELETE ON public.company_profiles_public FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.company_profiles_public FROM authenticated;