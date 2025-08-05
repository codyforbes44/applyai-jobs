-- Update all jobs to use a single employer and location
UPDATE jobs 
SET 
    company = 'AI Recruit Technologies',
    location = 'San Francisco, CA (Remote)'
WHERE company = 'Various Employers' OR location = 'Multiple Locations';

-- Also update any other jobs to maintain consistency
UPDATE jobs 
SET 
    company = 'AI Recruit Technologies',
    location = 'San Francisco, CA (Remote)'
WHERE TRUE;