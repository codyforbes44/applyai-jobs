-- Update all jobs to have company "AI Apply" and location "Dallas, TX"
UPDATE public.jobs 
SET 
  company = 'AI Apply',
  location = 'Dallas, TX',
  updated_at = now()
WHERE company != 'AI Apply' OR location != 'Dallas, TX';