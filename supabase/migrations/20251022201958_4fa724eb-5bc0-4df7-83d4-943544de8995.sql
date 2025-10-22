-- Add ownership tracking to jobs table
ALTER TABLE public.jobs 
ADD COLUMN company_id UUID REFERENCES public.company_profiles(id) ON DELETE CASCADE,
ADD COLUMN created_by_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_jobs_company_id ON public.jobs(company_id);
CREATE INDEX IF NOT EXISTS idx_jobs_created_by_user_id ON public.jobs(created_by_user_id);

-- Update existing RLS policies on jobs table
DROP POLICY IF EXISTS "Authenticated users can read active jobs" ON public.jobs;
DROP POLICY IF EXISTS "Admins can manage all jobs" ON public.jobs;

-- Anyone can view active jobs (public job board)
CREATE POLICY "Anyone can view active jobs"
ON public.jobs
FOR SELECT
USING (status = 'active');

-- Employers can view their own jobs (any status)
CREATE POLICY "Employers can view their own jobs"
ON public.jobs
FOR SELECT
USING (
  company_id IN (
    SELECT id FROM public.company_profiles WHERE user_id = auth.uid()
  )
);

-- Employers can create jobs for their company
CREATE POLICY "Employers can create jobs for their company"
ON public.jobs
FOR INSERT
WITH CHECK (
  has_role(auth.uid(), 'employer'::app_role) AND
  company_id IN (
    SELECT id FROM public.company_profiles WHERE user_id = auth.uid()
  )
);

-- Employers can update their own jobs
CREATE POLICY "Employers can update their own jobs"
ON public.jobs
FOR UPDATE
USING (
  company_id IN (
    SELECT id FROM public.company_profiles WHERE user_id = auth.uid()
  )
);

-- Employers can delete their own jobs
CREATE POLICY "Employers can delete their own jobs"
ON public.jobs
FOR DELETE
USING (
  company_id IN (
    SELECT id FROM public.company_profiles WHERE user_id = auth.uid()
  )
);

-- Admins and HR can manage all jobs
CREATE POLICY "Admins and HR can manage all jobs"
ON public.jobs
FOR ALL
USING (current_user_has_admin_role() OR has_role(auth.uid(), 'hr'::app_role))
WITH CHECK (current_user_has_admin_role() OR has_role(auth.uid(), 'hr'::app_role));

-- ====================================================================
-- CRITICAL: Update applications RLS to isolate data by job ownership
-- ====================================================================

-- Drop existing view policy for applications
DROP POLICY IF EXISTS "Admins can view all applications" ON public.applications;

-- Employers can ONLY view applications for THEIR jobs
CREATE POLICY "Employers can view applications for their jobs"
ON public.applications
FOR SELECT
USING (
  job_id IN (
    SELECT j.id 
    FROM public.jobs j
    JOIN public.company_profiles cp ON j.company_id = cp.id
    WHERE cp.user_id = auth.uid()
  )
);

-- Admins and HR can view all applications
CREATE POLICY "Admins and HR can view all applications"
ON public.applications
FOR SELECT
USING (current_user_has_admin_role() OR has_role(auth.uid(), 'hr'::app_role));

-- Employers can update applications for their jobs (status changes, etc.)
CREATE POLICY "Employers can update applications for their jobs"
ON public.applications
FOR UPDATE
USING (
  job_id IN (
    SELECT j.id 
    FROM public.jobs j
    JOIN public.company_profiles cp ON j.company_id = cp.id
    WHERE cp.user_id = auth.uid()
  )
);

-- Create security definer function to verify job ownership
CREATE OR REPLACE FUNCTION public.is_job_owner(p_job_id UUID, p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.jobs j
    JOIN public.company_profiles cp ON j.company_id = cp.id
    WHERE j.id = p_job_id
      AND cp.user_id = p_user_id
  );
$$;

-- Create view for employers to see their application metrics
CREATE OR REPLACE VIEW public.employer_application_metrics AS
SELECT 
  j.id AS job_id,
  j.title AS job_title,
  j.company_id,
  COUNT(a.id) AS total_applications,
  COUNT(CASE WHEN a.status = 'pending' THEN 1 END) AS pending_count,
  COUNT(CASE WHEN a.status = 'interview_scheduled' THEN 1 END) AS interview_scheduled_count,
  COUNT(CASE WHEN a.status = 'accepted' THEN 1 END) AS accepted_count,
  COUNT(CASE WHEN a.status = 'rejected' THEN 1 END) AS rejected_count,
  MAX(a.created_at) AS latest_application_date
FROM public.jobs j
LEFT JOIN public.applications a ON j.id = a.job_id
GROUP BY j.id, j.title, j.company_id;

-- Grant access to the view
GRANT SELECT ON public.employer_application_metrics TO authenticated;

-- Add RLS to the view
ALTER VIEW public.employer_application_metrics SET (security_invoker = true);