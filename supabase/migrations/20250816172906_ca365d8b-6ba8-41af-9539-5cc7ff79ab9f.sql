-- Allow public access to view active jobs
CREATE POLICY "Public users can view active jobs" 
ON public.jobs 
FOR SELECT 
USING (status = 'active');

-- Since we want to show all jobs as requested, let's also allow public access to all jobs
CREATE POLICY "Public users can view all jobs" 
ON public.jobs 
FOR SELECT 
USING (true);