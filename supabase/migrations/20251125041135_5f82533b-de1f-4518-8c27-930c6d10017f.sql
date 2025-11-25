-- Migration: Job Catalog Simplification
-- Adds new fields for simplified job display and external linking

-- Add new columns to jobs table
ALTER TABLE jobs 
  ADD COLUMN IF NOT EXISTS general_statement TEXT,
  ADD COLUMN IF NOT EXISTS external_job_url TEXT,
  ADD COLUMN IF NOT EXISTS employer_contact TEXT;

-- Add check constraint for external_job_url format
ALTER TABLE jobs
  ADD CONSTRAINT jobs_external_job_url_check 
  CHECK (external_job_url IS NULL OR external_job_url ~ '^https?://');

-- Create index for faster queries on active jobs
CREATE INDEX IF NOT EXISTS idx_jobs_status_created 
  ON jobs(status, created_at DESC) 
  WHERE status = 'active';

-- Comment on new columns
COMMENT ON COLUMN jobs.general_statement IS 'Short 1-2 sentence description for job cards (replaces detailed description)';
COMMENT ON COLUMN jobs.external_job_url IS 'Link to employer''s full job posting on their website or ATS';
COMMENT ON COLUMN jobs.employer_contact IS 'Optional contact email/phone for candidate questions';
