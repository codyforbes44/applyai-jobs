-- Create table for storing individual interview question responses
CREATE TABLE public.interview_responses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  interview_session_id UUID NOT NULL,
  question_id UUID NOT NULL,
  question_text TEXT NOT NULL,
  response_text TEXT,
  response_duration_seconds INTEGER,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on interview_responses
ALTER TABLE public.interview_responses ENABLE ROW LEVEL SECURITY;

-- Create policies for interview_responses
CREATE POLICY "Allow authenticated read access" 
ON public.interview_responses 
FOR SELECT 
USING (true);

CREATE POLICY "Allow authenticated write access" 
ON public.interview_responses 
FOR ALL 
USING (true);

-- Add foreign key constraints
ALTER TABLE public.interview_responses 
ADD CONSTRAINT fk_interview_responses_session 
FOREIGN KEY (interview_session_id) REFERENCES public.interview_sessions(id) ON DELETE CASCADE;

ALTER TABLE public.interview_responses 
ADD CONSTRAINT fk_interview_responses_question 
FOREIGN KEY (question_id) REFERENCES public.interview_questions(id) ON DELETE CASCADE;

-- Add missing foreign key for interview_sessions to applications
ALTER TABLE public.interview_sessions 
ADD CONSTRAINT fk_interview_sessions_application 
FOREIGN KEY (application_id) REFERENCES public.applications(id) ON DELETE CASCADE;

-- Add missing foreign key for applications to jobs
ALTER TABLE public.applications 
ADD CONSTRAINT fk_applications_job 
FOREIGN KEY (job_id) REFERENCES public.jobs(id) ON DELETE CASCADE;

-- Add missing foreign key for ai_analysis_results to applications
ALTER TABLE public.ai_analysis_results 
ADD CONSTRAINT fk_ai_analysis_results_application 
FOREIGN KEY (application_id) REFERENCES public.applications(id) ON DELETE CASCADE;

-- Create table for Zapier webhook configurations
CREATE TABLE public.zapier_webhooks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  webhook_url TEXT NOT NULL,
  trigger_event TEXT NOT NULL CHECK (trigger_event IN ('interview_completed', 'application_screened', 'application_rejected')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on zapier_webhooks
ALTER TABLE public.zapier_webhooks ENABLE ROW LEVEL SECURITY;

-- Create policies for zapier_webhooks
CREATE POLICY "Allow authenticated read access" 
ON public.zapier_webhooks 
FOR SELECT 
USING (true);

CREATE POLICY "Allow authenticated write access" 
ON public.zapier_webhooks 
FOR ALL 
USING (true);

-- Create triggers for updated_at timestamps
CREATE TRIGGER update_interview_responses_updated_at
BEFORE UPDATE ON public.interview_responses
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_zapier_webhooks_updated_at
BEFORE UPDATE ON public.zapier_webhooks
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX idx_interview_responses_session_id ON public.interview_responses(interview_session_id);
CREATE INDEX idx_interview_responses_question_id ON public.interview_responses(question_id);
CREATE INDEX idx_zapier_webhooks_trigger_event ON public.zapier_webhooks(trigger_event);
CREATE INDEX idx_zapier_webhooks_active ON public.zapier_webhooks(is_active);