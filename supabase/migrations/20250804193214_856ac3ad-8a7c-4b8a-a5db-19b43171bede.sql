-- Create table to store ElevenLabs voice agent interactions
CREATE TABLE public.voice_agent_interactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  interview_session_id UUID NOT NULL,
  conversation_id TEXT,
  agent_id TEXT,
  interaction_type TEXT NOT NULL DEFAULT 'message', -- 'message', 'response', 'system_event'
  speaker TEXT NOT NULL, -- 'agent', 'candidate', 'system'
  content TEXT,
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.voice_agent_interactions ENABLE ROW LEVEL SECURITY;

-- Create policies for voice agent interactions
CREATE POLICY "Allow authenticated read access to voice interactions" 
ON public.voice_agent_interactions 
FOR SELECT 
USING (true);

CREATE POLICY "Allow authenticated write access to voice interactions" 
ON public.voice_agent_interactions 
FOR ALL 
USING (true)
WITH CHECK (true);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_voice_interactions_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_voice_interactions_updated_at
  BEFORE UPDATE ON public.voice_agent_interactions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_voice_interactions_updated_at();

-- Add index for better performance
CREATE INDEX idx_voice_interactions_session_id ON public.voice_agent_interactions(interview_session_id);
CREATE INDEX idx_voice_interactions_conversation_id ON public.voice_agent_interactions(conversation_id);
CREATE INDEX idx_voice_interactions_timestamp ON public.voice_agent_interactions(timestamp);