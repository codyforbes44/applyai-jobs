-- Add policies for voice_interactions
DROP POLICY IF EXISTS "Users can view their own voice interactions" ON public.voice_interactions;
CREATE POLICY "Users can view their own voice interactions" 
ON public.voice_interactions 
FOR SELECT 
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Service role can manage voice interactions compatibility" ON public.voice_interactions;
CREATE POLICY "Service role can manage voice interactions compatibility" 
ON public.voice_interactions 
FOR ALL 
USING ((auth.jwt() ->> 'role'::text) = 'service_role'::text)
WITH CHECK ((auth.jwt() ->> 'role'::text) = 'service_role'::text);

-- Enhance jobs table with better indexing for production performance
CREATE INDEX IF NOT EXISTS idx_jobs_status_created_at ON public.jobs (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_jobs_company ON public.jobs (company);
CREATE INDEX IF NOT EXISTS idx_jobs_location ON public.jobs (location);
CREATE INDEX IF NOT EXISTS idx_jobs_job_type ON public.jobs (job_type);

-- Add indexes for applications table
CREATE INDEX IF NOT EXISTS idx_applications_job_id ON public.applications (job_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON public.applications (status);
CREATE INDEX IF NOT EXISTS idx_applications_created_at ON public.applications (created_at DESC);

-- Add indexes for conversation_transcripts
CREATE INDEX IF NOT EXISTS idx_conversation_transcripts_user_id ON public.conversation_transcripts (user_id);
CREATE INDEX IF NOT EXISTS idx_conversation_transcripts_anonymous_user_id ON public.conversation_transcripts (anonymous_user_id);
CREATE INDEX IF NOT EXISTS idx_conversation_transcripts_conversation_id ON public.conversation_transcripts (conversation_id);

-- Add indexes for user_roles
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles (user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role ON public.user_roles (role);