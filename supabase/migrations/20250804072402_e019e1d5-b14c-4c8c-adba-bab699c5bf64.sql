-- Update RLS policies for better security

-- 1. JOBS table - Should be publicly readable but only admin-writable
DROP POLICY IF EXISTS "Allow authenticated read access" ON public.jobs;
DROP POLICY IF EXISTS "Allow authenticated write access" ON public.jobs;

CREATE POLICY "Allow public read access to active jobs" 
ON public.jobs 
FOR SELECT 
USING (status = 'active');

-- For now, allow authenticated users to manage jobs (until roles are implemented)
CREATE POLICY "Allow authenticated users to manage jobs" 
ON public.jobs 
FOR ALL 
TO authenticated
USING (true)
WITH CHECK (true);

-- 2. APPLICATIONS table - More restrictive access needed
DROP POLICY IF EXISTS "Allow authenticated read access" ON public.applications;
DROP POLICY IF EXISTS "Allow authenticated write access" ON public.applications;

-- Allow anyone to create applications (for job applicants)
CREATE POLICY "Allow anyone to create applications" 
ON public.applications 
FOR INSERT 
TO public
WITH CHECK (true);

-- Allow authenticated users to read all applications (for admin purposes)
CREATE POLICY "Allow authenticated read of applications" 
ON public.applications 
FOR SELECT 
TO authenticated
USING (true);

-- Allow authenticated users to update applications (for admin purposes)
CREATE POLICY "Allow authenticated update of applications" 
ON public.applications 
FOR UPDATE 
TO authenticated
USING (true)
WITH CHECK (true);

-- 3. INTERVIEW_RESPONSES - Restrict to authenticated users only
DROP POLICY IF EXISTS "Allow authenticated read access" ON public.interview_responses;
DROP POLICY IF EXISTS "Allow authenticated write access" ON public.interview_responses;

CREATE POLICY "Allow authenticated read access" 
ON public.interview_responses 
FOR SELECT 
TO authenticated
USING (true);

CREATE POLICY "Allow authenticated write access" 
ON public.interview_responses 
FOR ALL 
TO authenticated
USING (true)
WITH CHECK (true);

-- 4. ZAPIER_WEBHOOKS - Restrict to authenticated users only
DROP POLICY IF EXISTS "Allow authenticated read access" ON public.zapier_webhooks;
DROP POLICY IF EXISTS "Allow authenticated write access" ON public.zapier_webhooks;

CREATE POLICY "Allow authenticated read access" 
ON public.zapier_webhooks 
FOR SELECT 
TO authenticated
USING (true);

CREATE POLICY "Allow authenticated write access" 
ON public.zapier_webhooks 
FOR ALL 
TO authenticated
USING (true)
WITH CHECK (true);