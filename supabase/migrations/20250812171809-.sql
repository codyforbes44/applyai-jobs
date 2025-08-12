-- Create table for partnership chat responses
CREATE TABLE public.partnership_chat_responses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  anonymous_user_id UUID REFERENCES public.anonymous_users(id) ON DELETE SET NULL,
  session_id TEXT NOT NULL,
  user_message TEXT NOT NULL,
  ai_response TEXT,
  message_type TEXT NOT NULL DEFAULT 'user', -- 'user', 'ai', 'system'
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  user_context JSONB DEFAULT '{}',
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.partnership_chat_responses ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Admins can view all partnership chat responses" 
ON public.partnership_chat_responses 
FOR SELECT 
USING (has_role('admin'::text));

CREATE POLICY "System can create partnership chat responses" 
ON public.partnership_chat_responses 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Users can view their own partnership chat responses" 
ON public.partnership_chat_responses 
FOR SELECT 
USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX idx_partnership_chat_responses_session_id ON public.partnership_chat_responses(session_id);
CREATE INDEX idx_partnership_chat_responses_user_id ON public.partnership_chat_responses(user_id);
CREATE INDEX idx_partnership_chat_responses_timestamp ON public.partnership_chat_responses(timestamp);
CREATE INDEX idx_partnership_chat_responses_anonymous_user_id ON public.partnership_chat_responses(anonymous_user_id);

-- Create trigger for updating updated_at
CREATE TRIGGER update_partnership_chat_responses_updated_at
BEFORE UPDATE ON public.partnership_chat_responses
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();