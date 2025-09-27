-- Fix missing voice_agent_interactions table for production
CREATE TABLE IF NOT EXISTS public.voice_agent_interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_session_id uuid,
  conversation_id text,
  agent_id text,
  interaction_type text NOT NULL,
  speaker text NOT NULL,
  content text,
  metadata jsonb DEFAULT '{}',
  timestamp timestamp with time zone DEFAULT now(),
  anonymous_user_id uuid,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.voice_agent_interactions ENABLE ROW LEVEL SECURITY;

-- Create policies for voice interactions
DROP POLICY IF EXISTS "Service role can manage voice interactions" ON public.voice_agent_interactions;
CREATE POLICY "Service role can manage voice interactions" 
ON public.voice_agent_interactions 
FOR ALL 
USING ((auth.jwt() ->> 'role'::text) = 'service_role'::text)
WITH CHECK ((auth.jwt() ->> 'role'::text) = 'service_role'::text);

-- Create voice_interactions table for compatibility
CREATE TABLE IF NOT EXISTS public.voice_interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  anonymous_user_id uuid,
  conversation_id text,
  agent_id text,
  interaction_type text NOT NULL,
  content text,
  metadata jsonb DEFAULT '{}',
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS for voice_interactions
ALTER TABLE public.voice_interactions ENABLE ROW LEVEL SECURITY;