-- Remove duplicate jobs, keeping the oldest entry for each unique combination
-- of title, company, and location

WITH duplicate_jobs AS (
  SELECT 
    id,
    title,
    company,
    location,
    created_at,
    ROW_NUMBER() OVER (
      PARTITION BY title, company, location 
      ORDER BY created_at ASC
    ) as row_num
  FROM public.jobs
),
jobs_to_delete AS (
  SELECT id 
  FROM duplicate_jobs 
  WHERE row_num > 1
)
DELETE FROM public.jobs 
WHERE id IN (SELECT id FROM jobs_to_delete);

-- Log the deduplication operation
INSERT INTO public.security_events (
  event_type,
  event_details
) VALUES (
  'jobs_deduplication',
  jsonb_build_object(
    'operation', 'remove_duplicates',
    'criteria', 'title + company + location',
    'performed_at', now(),
    'performed_by', 'system_admin'
  )
);