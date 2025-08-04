-- Remove duplicate foreign key constraints that are causing relationship conflicts

-- First, check what constraints exist
SELECT constraint_name, table_name 
FROM information_schema.table_constraints 
WHERE constraint_type = 'FOREIGN KEY' 
AND table_schema = 'public' 
AND table_name = 'applications';

-- Remove the duplicate foreign key constraint if it exists
DO $$ 
BEGIN
    -- Remove fk_applications_job if it exists (keeping the standard one)
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'fk_applications_job' 
        AND table_name = 'applications'
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.applications DROP CONSTRAINT fk_applications_job;
    END IF;
END $$;

-- Add proper foreign key constraints with explicit names
ALTER TABLE public.applications 
ADD CONSTRAINT applications_job_id_fkey 
FOREIGN KEY (job_id) REFERENCES public.jobs(id) ON DELETE CASCADE;

-- Add foreign key for interview_responses to interview_sessions
ALTER TABLE public.interview_responses 
ADD CONSTRAINT interview_responses_interview_session_id_fkey 
FOREIGN KEY (interview_session_id) REFERENCES public.interview_sessions(id) ON DELETE CASCADE;

-- Add foreign key for interview_responses to interview_questions  
ALTER TABLE public.interview_responses 
ADD CONSTRAINT interview_responses_question_id_fkey 
FOREIGN KEY (question_id) REFERENCES public.interview_questions(id) ON DELETE CASCADE;

-- Add foreign key for interview_sessions to applications
ALTER TABLE public.interview_sessions 
ADD CONSTRAINT interview_sessions_application_id_fkey 
FOREIGN KEY (application_id) REFERENCES public.applications(id) ON DELETE CASCADE;

-- Add foreign key for ai_analysis_results to applications
ALTER TABLE public.ai_analysis_results 
ADD CONSTRAINT ai_analysis_results_application_id_fkey 
FOREIGN KEY (application_id) REFERENCES public.applications(id) ON DELETE CASCADE;