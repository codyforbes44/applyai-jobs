-- Create jobs table with RLS and policies
CREATE TABLE IF NOT EXISTS public.jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  company text,
  location text,
  job_type text,
  description text,
  requirements text[] DEFAULT '{}'::text[],
  benefits text[] DEFAULT '{}'::text[],
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

-- Create trigger function for jobs updated_at if it doesn't exist
CREATE OR REPLACE FUNCTION public.update_jobs_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

-- updated_at trigger for jobs
DROP TRIGGER IF EXISTS update_jobs_updated_at ON public.jobs;
CREATE TRIGGER update_jobs_updated_at
BEFORE UPDATE ON public.jobs
FOR EACH ROW
EXECUTE FUNCTION public.update_jobs_updated_at();

-- Index for jobs status
CREATE INDEX IF NOT EXISTS idx_jobs_status ON public.jobs (status);

-- Policies for jobs
DROP POLICY IF EXISTS "Admins and HR can manage jobs" ON public.jobs;
CREATE POLICY "Admins and HR can manage jobs" ON public.jobs
FOR ALL
USING (user_has_role('admin') OR user_has_role('hr'))
WITH CHECK (user_has_role('admin') OR user_has_role('hr'));

DROP POLICY IF EXISTS "Authenticated users can read active jobs" ON public.jobs;
CREATE POLICY "Authenticated users can read active jobs" ON public.jobs
FOR SELECT
USING (auth.role() = 'authenticated' AND status = 'active');

-- Create matching_analysis table with RLS and policies
CREATE TABLE IF NOT EXISTS public.matching_analysis (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid,
  job_id uuid,
  model_results jsonb DEFAULT '{}'::jsonb,
  ensemble_score numeric,
  auc_scores jsonb DEFAULT '{}'::jsonb,
  feature_importance jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.matching_analysis ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins and HR can view matching analysis" ON public.matching_analysis;
CREATE POLICY "Admins and HR can view matching analysis" ON public.matching_analysis
FOR SELECT
USING (user_has_role('admin') OR user_has_role('hr'));

DROP POLICY IF EXISTS "System can insert matching analysis" ON public.matching_analysis;
CREATE POLICY "System can insert matching analysis" ON public.matching_analysis
FOR INSERT
WITH CHECK (true);

-- Create voice_agent_interactions table with RLS and policies
CREATE TABLE IF NOT EXISTS public.voice_agent_interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_session_id uuid,
  conversation_id text,
  agent_id text,
  interaction_type text,
  speaker text,
  content text,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.voice_agent_interactions ENABLE ROW LEVEL SECURITY;

-- Indexes for voice_agent_interactions
CREATE INDEX IF NOT EXISTS idx_voice_agent_interactions_conversation ON public.voice_agent_interactions (conversation_id);

-- updated_at trigger for voice_agent_interactions
DROP TRIGGER IF EXISTS update_voice_agent_interactions_updated_at ON public.voice_agent_interactions;
CREATE TRIGGER update_voice_agent_interactions_updated_at
BEFORE UPDATE ON public.voice_agent_interactions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Policies for voice_agent_interactions (no user_id column, so system-only access)
DROP POLICY IF EXISTS "Admins can view voice interactions" ON public.voice_agent_interactions;
CREATE POLICY "Admins can view voice interactions" ON public.voice_agent_interactions
FOR SELECT
USING (user_has_role('admin'));

DROP POLICY IF EXISTS "System can insert voice interactions" ON public.voice_agent_interactions;
CREATE POLICY "System can insert voice interactions" ON public.voice_agent_interactions
FOR INSERT
WITH CHECK (true);

DROP POLICY IF EXISTS "System can update voice interactions" ON public.voice_agent_interactions;
CREATE POLICY "System can update voice interactions" ON public.voice_agent_interactions
FOR UPDATE
USING (true);

-- Create partnership_chat_responses table with RLS and policies
CREATE TABLE IF NOT EXISTS public.partnership_chat_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL,
  user_message text NOT NULL,
  ai_response text,
  message_type text NOT NULL,
  user_context jsonb DEFAULT '{}'::jsonb,
  anonymous_user_id uuid,
  ip_address inet,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.partnership_chat_responses ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_partnership_chat_responses_session ON public.partnership_chat_responses (session_id);

-- updated_at trigger
DROP TRIGGER IF EXISTS update_partnership_chat_responses_updated_at ON public.partnership_chat_responses;
CREATE TRIGGER update_partnership_chat_responses_updated_at
BEFORE UPDATE ON public.partnership_chat_responses
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Policies for partnership_chat_responses (no user_id column for anonymous interactions)
DROP POLICY IF EXISTS "Admins can view partnership chat responses" ON public.partnership_chat_responses;
CREATE POLICY "Admins can view partnership chat responses" ON public.partnership_chat_responses
FOR SELECT
USING (user_has_role('admin'));

DROP POLICY IF EXISTS "System can insert partnership chat responses" ON public.partnership_chat_responses;
CREATE POLICY "System can insert partnership chat responses" ON public.partnership_chat_responses
FOR INSERT
WITH CHECK (true);

DROP POLICY IF EXISTS "System can update partnership chat responses" ON public.partnership_chat_responses;
CREATE POLICY "System can update partnership chat responses" ON public.partnership_chat_responses
FOR UPDATE
USING (true);