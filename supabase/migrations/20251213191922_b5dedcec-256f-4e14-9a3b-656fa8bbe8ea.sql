-- Drop the existing INSERT policy that's too restrictive
DROP POLICY IF EXISTS "Secure application submission with PII protection" ON applications;

-- Create a new INSERT policy that explicitly allows anonymous inserts
CREATE POLICY "Allow anonymous application submission" 
ON applications
FOR INSERT
TO public
WITH CHECK (
  -- Allow if user is authenticated OR if it's marked as anonymous
  (auth.uid() IS NOT NULL OR is_anonymous = true)
  -- Plus all the existing validation rules:
  AND length(TRIM(name)) >= 2 
  AND length(TRIM(name)) <= 50
  AND name ~ '^[A-Za-z\s\-\.'']+$'
  AND length(TRIM(email)) >= 5 
  AND length(TRIM(email)) <= 254
  AND email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
  -- XSS protection
  AND name !~* '(script|javascript|iframe|img|onload|onerror|eval|alert|document)'
  AND email !~* '(script|javascript|iframe|img|onload|onerror|eval|alert|document)'
  -- Phone validation (if provided)
  AND (phone IS NULL OR (
    length(TRIM(phone)) >= 10 
    AND length(TRIM(phone)) <= 15
    AND phone ~ '^[\+]?[0-9\s\-\(\)\.]+$'
    AND phone !~* '(script|javascript|iframe|img|onload|onerror|eval|alert|document)'
  ))
  -- Resume URL validation (if provided)
  AND (resume_url IS NULL OR (
    length(resume_url) <= 300
    AND resume_url ~ '^https?://[A-Za-z0-9\-\._~:\/\?#\[\]@!\$&''()*+,;=%]+$'
    AND resume_url !~* '(script|javascript|iframe|img|onload|onerror|eval|alert|document)'
  ))
  AND TRIM(name) <> ''
  AND TRIM(email) <> ''
);