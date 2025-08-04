-- Create AI settings table
CREATE TABLE public.ai_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  default_ai_provider TEXT NOT NULL DEFAULT 'openai' CHECK (default_ai_provider IN ('openai', 'anthropic')),
  voice_enabled BOOLEAN NOT NULL DEFAULT true,
  auto_screening BOOLEAN NOT NULL DEFAULT true,
  interview_duration INTEGER NOT NULL DEFAULT 40,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create jobs table
CREATE TABLE public.jobs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  company TEXT NOT NULL,
  location TEXT NOT NULL,
  job_type TEXT NOT NULL DEFAULT 'full-time' CHECK (job_type IN ('full-time', 'part-time', 'contract', 'internship')),
  salary_range TEXT,
  description TEXT NOT NULL,
  requirements TEXT[] NOT NULL DEFAULT '{}',
  benefits TEXT[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'draft')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create applications table
CREATE TABLE public.applications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  resume_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'screened', 'interview_scheduled', 'interviewed', 'accepted', 'rejected')),
  ai_score INTEGER CHECK (ai_score >= 0 AND ai_score <= 100),
  ai_feedback TEXT,
  interview_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create interview sessions table
CREATE TABLE public.interview_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  application_id UUID NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
  score INTEGER CHECK (score >= 0 AND score <= 100),
  feedback TEXT,
  duration_minutes INTEGER,
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create interview questions table
CREATE TABLE public.interview_questions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  question_text TEXT NOT NULL,
  question_type TEXT NOT NULL DEFAULT 'general' CHECK (question_type IN ('technical', 'behavioral', 'situational', 'general')),
  difficulty_level TEXT NOT NULL DEFAULT 'medium' CHECK (difficulty_level IN ('easy', 'medium', 'hard')),
  job_category TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create AI analysis results table
CREATE TABLE public.ai_analysis_results (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  application_id UUID NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  ai_provider TEXT NOT NULL CHECK (ai_provider IN ('openai', 'anthropic')),
  analysis_type TEXT NOT NULL CHECK (analysis_type IN ('resume_screening', 'interview_evaluation', 'skill_assessment')),
  score INTEGER CHECK (score >= 0 AND score <= 100),
  feedback TEXT,
  raw_response JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.ai_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_analysis_results ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (allowing all authenticated users for admin functionality)
CREATE POLICY "Allow authenticated read access" ON public.ai_settings FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated write access" ON public.ai_settings FOR ALL TO authenticated USING (true);

CREATE POLICY "Allow authenticated read access" ON public.jobs FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated write access" ON public.jobs FOR ALL TO authenticated USING (true);

CREATE POLICY "Allow authenticated read access" ON public.applications FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated write access" ON public.applications FOR ALL TO authenticated USING (true);

CREATE POLICY "Allow authenticated read access" ON public.interview_sessions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated write access" ON public.interview_sessions FOR ALL TO authenticated USING (true);

CREATE POLICY "Allow authenticated read access" ON public.interview_questions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated write access" ON public.interview_questions FOR ALL TO authenticated USING (true);

CREATE POLICY "Allow authenticated read access" ON public.ai_analysis_results FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated write access" ON public.ai_analysis_results FOR ALL TO authenticated USING (true);

-- Create indexes for better performance
CREATE INDEX idx_applications_job_id ON public.applications(job_id);
CREATE INDEX idx_applications_status ON public.applications(status);
CREATE INDEX idx_applications_created_at ON public.applications(created_at);
CREATE INDEX idx_interview_sessions_application_id ON public.interview_sessions(application_id);
CREATE INDEX idx_interview_sessions_status ON public.interview_sessions(status);
CREATE INDEX idx_interview_questions_type ON public.interview_questions(question_type);
CREATE INDEX idx_interview_questions_active ON public.interview_questions(is_active);
CREATE INDEX idx_ai_analysis_application_id ON public.ai_analysis_results(application_id);
CREATE INDEX idx_jobs_status ON public.jobs(status);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_ai_settings_updated_at
  BEFORE UPDATE ON public.ai_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_jobs_updated_at
  BEFORE UPDATE ON public.jobs
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_applications_updated_at
  BEFORE UPDATE ON public.applications
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_interview_sessions_updated_at
  BEFORE UPDATE ON public.interview_sessions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_interview_questions_updated_at
  BEFORE UPDATE ON public.interview_questions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default AI settings
INSERT INTO public.ai_settings (default_ai_provider, voice_enabled, auto_screening, interview_duration)
VALUES ('openai', true, true, 40);

-- Insert sample jobs
INSERT INTO public.jobs (title, company, location, job_type, salary_range, description, requirements, benefits, status)
VALUES 
  (
    'Senior Software Engineer',
    'TechCorp Inc.',
    'Remote',
    'full-time',
    '$120,000 - $160,000',
    'We are looking for a senior software engineer to join our growing team. You will work on cutting-edge projects using React, TypeScript, and cloud technologies.',
    ARRAY['5+ years experience', 'React/TypeScript', 'Cloud platforms', 'Team leadership'],
    ARRAY['Health insurance', '401k matching', 'Flexible PTO', 'Remote work'],
    'active'
  ),
  (
    'Product Manager',
    'Innovation Labs',
    'San Francisco, CA',
    'full-time',
    '$140,000 - $180,000',
    'Lead product strategy and development for our AI-powered platform. Work with cross-functional teams to deliver exceptional user experiences.',
    ARRAY['3+ years PM experience', 'AI/ML knowledge', 'Agile methodology', 'Analytics tools'],
    ARRAY['Equity package', 'Health insurance', 'Commuter benefits', 'Learning budget'],
    'active'
  );

-- Insert sample interview questions
INSERT INTO public.interview_questions (question_text, question_type, difficulty_level, job_category, is_active)
VALUES 
  ('Tell me about yourself and your professional background.', 'general', 'easy', 'All', true),
  ('Describe a challenging project you worked on and how you overcame obstacles.', 'behavioral', 'medium', 'All', true),
  ('What is the difference between let, const, and var in JavaScript?', 'technical', 'easy', 'Software Engineering', true),
  ('How would you handle a situation where stakeholders have conflicting requirements?', 'situational', 'medium', 'Product Management', true),
  ('Explain the concept of closures in JavaScript with an example.', 'technical', 'medium', 'Software Engineering', true),
  ('How do you prioritize features when you have limited development resources?', 'behavioral', 'medium', 'Product Management', true),
  ('Implement a function to reverse a linked list.', 'technical', 'hard', 'Software Engineering', true),
  ('How would you go about launching a new product in a competitive market?', 'situational', 'hard', 'Product Management', true);