-- Allow public read access to interview_questions for admin interface
-- This enables viewing questions in the admin panel without authentication

-- First drop the existing restrictive policy
DROP POLICY IF EXISTS "Allow authenticated read access" ON public.interview_questions;

-- Create a public read policy for interview_questions
CREATE POLICY "Allow public read access to interview_questions" 
ON public.interview_questions 
FOR SELECT 
TO public
USING (true);

-- Keep write access restricted to authenticated users
DROP POLICY IF EXISTS "Allow authenticated write access" ON public.interview_questions;

CREATE POLICY "Allow authenticated write access" 
ON public.interview_questions 
FOR ALL 
TO authenticated
USING (true)
WITH CHECK (true);