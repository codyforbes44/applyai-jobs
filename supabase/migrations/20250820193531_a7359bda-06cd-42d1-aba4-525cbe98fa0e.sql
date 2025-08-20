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

-- updated_at trigger for jobs
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'update_jobs_updated_at'
  ) THEN
    CREATE TRIGGER update_jobs_updated_at
    BEFORE UPDATE ON public.jobs
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;

-- Index for jobs status
CREATE INDEX IF NOT EXISTS idx_jobs_status ON public.jobs (status);

-- Policies for jobs
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'jobs' AND policyname = 'Admins and HR can manage jobs'
  ) THEN
    CREATE POLICY "Admins and HR can manage jobs" ON public.jobs
    FOR ALL
    USING (has_role('admin') OR has_role('hr'))
    WITH CHECK (has_role('admin') OR has_role('hr'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'jobs' AND policyname = 'Authenticated users can read active jobs'
  ) THEN
    CREATE POLICY "Authenticated users can read active jobs" ON public.jobs
    FOR SELECT
    USING (auth.role() = 'authenticated' AND status = 'active');
  END IF;
END $$;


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

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'matching_analysis' AND policyname = 'Admins and HR can view matching analysis'
  ) THEN
    CREATE POLICY "Admins and HR can view matching analysis" ON public.matching_analysis
    FOR SELECT
    USING (has_role('admin') OR has_role('hr'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'matching_analysis' AND policyname = 'System can insert matching analysis'
  ) THEN
    CREATE POLICY "System can insert matching analysis" ON public.matching_analysis
    FOR INSERT
    WITH CHECK (true);
  END IF;
END $$;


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
  user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.voice_agent_interactions ENABLE ROW LEVEL SECURITY;

-- Indexes for voice_agent_interactions
CREATE INDEX IF NOT EXISTS idx_voice_agent_interactions_user_id ON public.voice_agent_interactions (user_id);
CREATE INDEX IF NOT EXISTS idx_voice_agent_interactions_conversation ON public.voice_agent_interactions (conversation_id);

-- updated_at trigger for voice_agent_interactions
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'update_voice_agent_interactions_updated_at'
  ) THEN
    CREATE TRIGGER update_voice_agent_interactions_updated_at
    BEFORE UPDATE ON public.voice_agent_interactions
    FOR EACH ROW
    EXECUTE FUNCTION public.update_voice_interactions_updated_at();
  END IF;
END $$;

-- Policies for voice_agent_interactions
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'voice_agent_interactions' AND policyname = 'Admins can view voice interactions'
  ) THEN
    CREATE POLICY "Admins can view voice interactions" ON public.voice_agent_interactions
    FOR SELECT
    USING (has_role('admin'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'voice_agent_interactions' AND policyname = 'Users can view their own voice interactions'
  ) THEN
    CREATE POLICY "Users can view their own voice interactions" ON public.voice_agent_interactions
    FOR SELECT
    USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'voice_agent_interactions' AND policyname = 'System can insert voice interactions'
  ) THEN
    CREATE POLICY "System can insert voice interactions" ON public.voice_agent_interactions
    FOR INSERT
    WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'voice_agent_interactions' AND policyname = 'System can update voice interactions'
  ) THEN
    CREATE POLICY "System can update voice interactions" ON public.voice_agent_interactions
    FOR UPDATE
    USING (true);
  END IF;
END $$;


-- Create partnership_chat_responses table with RLS and policies
CREATE TABLE IF NOT EXISTS public.partnership_chat_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL,
  user_message text NOT NULL,
  ai_response text,
  message_type text NOT NULL,
  user_context jsonb DEFAULT '{}'::jsonb,
  anonymous_user_id uuid,
  user_id uuid,
  ip_address inet,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.partnership_chat_responses ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_partnership_chat_responses_user_id ON public.partnership_chat_responses (user_id);
CREATE INDEX IF NOT EXISTS idx_partnership_chat_responses_session ON public.partnership_chat_responses (session_id);

-- updated_at trigger for partnership_chat_responses
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'update_partnership_chat_responses_updated_at'
  ) THEN
    CREATE TRIGGER update_partnership_chat_responses_updated_at
    BEFORE UPDATE ON public.partnership_chat_responses
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;

-- Policies for partnership_chat_responses
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'partnership_chat_responses' AND policyname = 'Admins can view partnership chat responses'
  ) THEN
    CREATE POLICY "Admins can view partnership chat responses" ON public.partnership_chat_responses
    FOR SELECT
    USING (has_role('admin'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'partnership_chat_responses' AND policyname = 'Users can view their own partnership chat responses'
  ) THEN
    CREATE POLICY "Users can view their own partnership chat responses" ON public.partnership_chat_responses
    FOR SELECT
    USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'partnership_chat_responses' AND policyname = 'System can insert partnership chat responses'
  ) THEN
    CREATE POLICY "System can insert partnership chat responses" ON public.partnership_chat_responses
    FOR INSERT
    WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'partnership_chat_responses' AND policyname = 'System can update partnership chat responses'
  ) THEN
    CREATE POLICY "System can update partnership chat responses" ON public.partnership_chat_responses
    FOR UPDATE
    USING (true);
  END IF;
END $$;
