-- Add foreign key relationship between job_recommendations and jobs tables
ALTER TABLE public.job_recommendations 
ADD CONSTRAINT job_recommendations_job_id_fkey 
FOREIGN KEY (job_id) REFERENCES public.jobs(id) ON DELETE CASCADE;