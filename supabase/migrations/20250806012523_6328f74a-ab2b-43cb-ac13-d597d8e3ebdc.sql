-- Create profiles table for user management
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  full_name TEXT,
  email TEXT,
  avatar_url TEXT,
  bio TEXT,
  skills TEXT[],
  experience_level TEXT DEFAULT 'entry'::text,
  preferred_location TEXT,
  desired_salary_range TEXT,
  role_preferences TEXT[],
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create policies for profiles
CREATE POLICY "Users can view their own profile" 
ON public.profiles 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" 
ON public.profiles 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create job_recommendations table
CREATE TABLE public.job_recommendations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  job_id UUID NOT NULL,
  match_score INTEGER NOT NULL,
  reasons TEXT[],
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.job_recommendations ENABLE ROW LEVEL SECURITY;

-- Create policies for job recommendations
CREATE POLICY "Users can view their own recommendations" 
ON public.job_recommendations 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "System can create recommendations" 
ON public.job_recommendations 
FOR INSERT 
WITH CHECK (true);

-- Create interview_preparation table
CREATE TABLE public.interview_preparation (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  job_id UUID,
  preparation_type TEXT NOT NULL,
  content JSONB NOT NULL,
  progress INTEGER DEFAULT 0,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.interview_preparation ENABLE ROW LEVEL SECURITY;

-- Create policies for interview preparation
CREATE POLICY "Users can manage their own preparation" 
ON public.interview_preparation 
FOR ALL 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Create webhook_analytics table
CREATE TABLE public.webhook_analytics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  webhook_id UUID NOT NULL,
  event_type TEXT NOT NULL,
  response_time_ms INTEGER,
  status_code INTEGER,
  payload_size INTEGER,
  success BOOLEAN NOT NULL DEFAULT true,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.webhook_analytics ENABLE ROW LEVEL SECURITY;

-- Create policies for webhook analytics
CREATE POLICY "Allow authenticated read access to webhook analytics" 
ON public.webhook_analytics 
FOR SELECT 
USING (true);

CREATE POLICY "Allow system write access to webhook analytics" 
ON public.webhook_analytics 
FOR INSERT 
WITH CHECK (true);

-- Create integrations table
CREATE TABLE public.integrations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  icon_url TEXT,
  provider_name TEXT NOT NULL,
  config_schema JSONB,
  is_featured BOOLEAN DEFAULT false,
  pricing_model TEXT,
  rating DECIMAL(2,1),
  install_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.integrations ENABLE ROW LEVEL SECURITY;

-- Create policies for integrations
CREATE POLICY "Allow public read access to integrations" 
ON public.integrations 
FOR SELECT 
USING (true);

-- Create user_integrations table
CREATE TABLE public.user_integrations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  integration_id UUID NOT NULL,
  config JSONB,
  is_active BOOLEAN DEFAULT true,
  installed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, integration_id)
);

-- Enable RLS
ALTER TABLE public.user_integrations ENABLE ROW LEVEL SECURITY;

-- Create policies for user integrations
CREATE POLICY "Users can manage their own integrations" 
ON public.user_integrations 
FOR ALL 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Add triggers for updated_at columns
CREATE TRIGGER update_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_interview_preparation_updated_at
BEFORE UPDATE ON public.interview_preparation
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_integrations_updated_at
BEFORE UPDATE ON public.integrations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample integrations
INSERT INTO public.integrations (name, description, category, provider_name, config_schema, is_featured, pricing_model, rating, install_count) VALUES
('Slack Notifications', 'Send interview updates and notifications to Slack channels', 'Communication', 'Slack', '{"webhook_url": {"type": "string", "required": true}}', true, 'Free', 4.8, 15420),
('Google Calendar', 'Automatically schedule interviews in Google Calendar', 'Scheduling', 'Google', '{"calendar_id": {"type": "string", "required": true}}', true, 'Free', 4.7, 12300),
('Microsoft Teams', 'Video interview integration with Microsoft Teams', 'Communication', 'Microsoft', '{"tenant_id": {"type": "string", "required": true}}', false, 'Free', 4.5, 8900),
('LinkedIn Integration', 'Import candidate profiles from LinkedIn', 'Recruitment', 'LinkedIn', '{"api_key": {"type": "string", "required": true}}', true, 'Premium', 4.9, 7600),
('Zoom Meetings', 'Create and manage video interviews via Zoom', 'Video Conferencing', 'Zoom', '{"api_key": {"type": "string", "required": true}, "api_secret": {"type": "string", "required": true}}', true, 'Freemium', 4.6, 11200);