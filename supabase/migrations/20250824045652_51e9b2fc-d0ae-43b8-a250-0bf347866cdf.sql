-- Create accessibility accommodations table and storage policies
-- This migration creates the table used by AccessibilityManager and a secure bucket for docs

-- 1) Table
CREATE TABLE IF NOT EXISTS public.accessibility_accommodations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  accommodation_type TEXT NOT NULL,
  description TEXT NULL,
  extended_time_minutes INTEGER NOT NULL DEFAULT 0,
  verification_status TEXT NOT NULL DEFAULT 'pending',
  verification_document_url TEXT NULL,
  verification_type TEXT NULL,
  verified_at TIMESTAMPTZ NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Helpful index
CREATE INDEX IF NOT EXISTS idx_access_accom_user_created
  ON public.accessibility_accommodations (user_id, created_at DESC);

-- Trigger to auto-update updated_at
CREATE OR REPLACE FUNCTION public.update_accessibility_accommodations_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public';

DROP TRIGGER IF EXISTS trg_update_accessibility_accommodations_updated_at ON public.accessibility_accommodations;
CREATE TRIGGER trg_update_accessibility_accommodations_updated_at
BEFORE UPDATE ON public.accessibility_accommodations
FOR EACH ROW EXECUTE FUNCTION public.update_accessibility_accommodations_updated_at();

-- 2) RLS
ALTER TABLE public.accessibility_accommodations ENABLE ROW LEVEL SECURITY;

-- Users can select their own records
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
      AND tablename = 'accessibility_accommodations' 
      AND policyname = 'Users can view their own accommodations'
  ) THEN
    CREATE POLICY "Users can view their own accommodations"
    ON public.accessibility_accommodations
    FOR SELECT
    USING (auth.uid() = user_id);
  END IF;
END $$;

-- Users can insert their own records
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
      AND tablename = 'accessibility_accommodations' 
      AND policyname = 'Users can create their own accommodations'
  ) THEN
    CREATE POLICY "Users can create their own accommodations"
    ON public.accessibility_accommodations
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- Users can update their own records
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
      AND tablename = 'accessibility_accommodations' 
      AND policyname = 'Users can update their own accommodations'
  ) THEN
    CREATE POLICY "Users can update their own accommodations"
    ON public.accessibility_accommodations
    FOR UPDATE
    USING (auth.uid() = user_id);
  END IF;
END $$;

-- Admins can verify/update any record
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
      AND tablename = 'accessibility_accommodations' 
      AND policyname = 'Admins can manage accommodations'
  ) THEN
    CREATE POLICY "Admins can manage accommodations"
    ON public.accessibility_accommodations
    FOR ALL TO authenticated
    USING (current_user_has_admin_role())
    WITH CHECK (current_user_has_admin_role());
  END IF;
END $$;

-- 3) Storage bucket for verification documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('accessibility-documents', 'accessibility-documents', false)
ON CONFLICT (id) DO NOTHING;

-- Storage Policies for bucket
-- Users can read their own docs in path: accommodations/<user_id>/...
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
      AND tablename = 'objects' 
      AND policyname = 'Users can view their own accessibility docs'
  ) THEN
    CREATE POLICY "Users can view their own accessibility docs"
    ON storage.objects
    FOR SELECT TO authenticated
    USING (
      bucket_id = 'accessibility-documents'
      AND (storage.foldername(name))[1] = 'accommodations'
      AND auth.uid()::text = (storage.foldername(name))[2]
    );
  END IF;
END $$;

-- Users can upload to their own folder
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
      AND tablename = 'objects' 
      AND policyname = 'Users can upload their own accessibility docs'
  ) THEN
    CREATE POLICY "Users can upload their own accessibility docs"
    ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (
      bucket_id = 'accessibility-documents'
      AND (storage.foldername(name))[1] = 'accommodations'
      AND auth.uid()::text = (storage.foldername(name))[2]
    );
  END IF;
END $$;

-- Users can update their own docs
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
      AND tablename = 'objects' 
      AND policyname = 'Users can update their own accessibility docs'
  ) THEN
    CREATE POLICY "Users can update their own accessibility docs"
    ON storage.objects
    FOR UPDATE TO authenticated
    USING (
      bucket_id = 'accessibility-documents'
      AND (storage.foldername(name))[1] = 'accommodations'
      AND auth.uid()::text = (storage.foldername(name))[2]
    );
  END IF;
END $$;

-- Admins can manage docs
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
      AND tablename = 'objects' 
      AND policyname = 'Admins can manage accessibility docs'
  ) THEN
    CREATE POLICY "Admins can manage accessibility docs"
    ON storage.objects
    FOR ALL TO authenticated
    USING (bucket_id = 'accessibility-documents' AND current_user_has_admin_role())
    WITH CHECK (bucket_id = 'accessibility-documents' AND current_user_has_admin_role());
  END IF;
END $$;