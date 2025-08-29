
-- Fix RLS policies for tables that have RLS enabled but no policies
-- Add comprehensive analytics and tracking tables
-- Add SEO optimization tables
-- Add advanced AI features tables

-- Create analytics events table for comprehensive tracking
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  anonymous_user_id UUID,
  session_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  event_category TEXT NOT NULL,
  event_action TEXT,
  event_label TEXT,
  event_value NUMERIC,
  page_url TEXT,
  referrer TEXT,
  user_agent TEXT,
  ip_address INET,
  country_code TEXT,
  city TEXT,
  device_type TEXT,
  browser TEXT,
  os TEXT,
  screen_resolution TEXT,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT now(),
  properties JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create performance metrics table
CREATE TABLE IF NOT EXISTS public.performance_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  session_id TEXT NOT NULL,
  metric_name TEXT NOT NULL,
  metric_value NUMERIC NOT NULL,
  metric_unit TEXT,
  page_url TEXT,
  user_agent TEXT,
  device_type TEXT,
  connection_type TEXT,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT now(),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create error tracking table
CREATE TABLE IF NOT EXISTS public.error_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  session_id TEXT,
  error_type TEXT NOT NULL,
  error_message TEXT NOT NULL,
  error_stack TEXT,
  page_url TEXT,
  user_agent TEXT,
  ip_address INET,
  severity TEXT DEFAULT 'error',
  context JSONB DEFAULT '{}',
  resolved BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create SEO metadata table
CREATE TABLE IF NOT EXISTS public.seo_metadata (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_path TEXT UNIQUE NOT NULL,
  title TEXT,
  description TEXT,
  keywords TEXT[],
  canonical_url TEXT,
  og_title TEXT,
  og_description TEXT,
  og_image TEXT,
  og_type TEXT DEFAULT 'website',
  twitter_card TEXT DEFAULT 'summary_large_image',
  twitter_title TEXT,
  twitter_description TEXT,
  twitter_image TEXT,
  structured_data JSONB,
  meta_robots TEXT DEFAULT 'index,follow',
  priority NUMERIC DEFAULT 0.5,
  change_frequency TEXT DEFAULT 'weekly',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create AI analysis sessions table
CREATE TABLE IF NOT EXISTS public.ai_analysis_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  session_type TEXT NOT NULL, -- 'resume_analysis', 'interview', 'job_matching'
  input_data JSONB NOT NULL,
  ai_provider TEXT NOT NULL,
  model_version TEXT,
  analysis_results JSONB,
  confidence_score NUMERIC,
  processing_time_ms INTEGER,
  tokens_used INTEGER,
  cost_cents INTEGER,
  status TEXT DEFAULT 'processing',
  error_message TEXT,
  language_code TEXT DEFAULT 'en',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Create voice interactions table for advanced voice features
CREATE TABLE IF NOT EXISTS public.voice_interactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  session_id TEXT NOT NULL,
  interaction_type TEXT NOT NULL, -- 'transcription', 'synthesis', 'analysis'
  language_code TEXT DEFAULT 'en',
  input_text TEXT,
  audio_url TEXT,
  transcription_text TEXT,
  confidence_score NUMERIC,
  duration_seconds NUMERIC,
  voice_model TEXT,
  processing_provider TEXT, -- 'openai', 'elevenlabs', 'google'
  emotions_detected JSONB,
  sentiment_score NUMERIC,
  quality_metrics JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create sitemap entries table
CREATE TABLE IF NOT EXISTS public.sitemap_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  url TEXT UNIQUE NOT NULL,
  last_modified TIMESTAMP WITH TIME ZONE DEFAULT now(),
  change_frequency TEXT DEFAULT 'weekly',
  priority NUMERIC DEFAULT 0.5,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create CDN cache control table
CREATE TABLE IF NOT EXISTS public.cdn_cache_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  path_pattern TEXT NOT NULL,
  cache_duration INTEGER NOT NULL, -- seconds
  cache_type TEXT DEFAULT 'public', -- 'public', 'private', 'no-cache'
  compression BOOLEAN DEFAULT true,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create ATS integration table
CREATE TABLE IF NOT EXISTS public.ats_integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.company_profiles(id),
  ats_provider TEXT NOT NULL, -- 'greenhouse', 'lever', 'workday', 'smartrecruiters'
  api_endpoint TEXT,
  api_key_encrypted TEXT,
  webhook_url TEXT,
  sync_frequency INTEGER DEFAULT 3600, -- seconds
  last_sync TIMESTAMP WITH TIME ZONE,
  sync_status TEXT DEFAULT 'active',
  mapping_config JSONB DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on all new tables
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.performance_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.error_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seo_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_analysis_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.voice_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sitemap_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cdn_cache_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ats_integrations ENABLE ROW LEVEL SECURITY;

-- Create comprehensive RLS policies

-- Analytics events policies
CREATE POLICY "Users can view their own analytics events" ON public.analytics_events
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can create analytics events" ON public.analytics_events
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can view all analytics events" ON public.analytics_events
  FOR SELECT USING (current_user_has_admin_role());

-- Performance metrics policies
CREATE POLICY "System can create performance metrics" ON public.performance_metrics
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can view their own performance metrics" ON public.performance_metrics
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all performance metrics" ON public.performance_metrics
  FOR SELECT USING (current_user_has_admin_role());

-- Error logs policies
CREATE POLICY "System can create error logs" ON public.error_logs
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can manage error logs" ON public.error_logs
  FOR ALL USING (current_user_has_admin_role());

-- SEO metadata policies (public read, admin write)
CREATE POLICY "Public can read active SEO metadata" ON public.seo_metadata
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can manage SEO metadata" ON public.seo_metadata
  FOR ALL USING (current_user_has_admin_role());

-- AI analysis sessions policies
CREATE POLICY "Users can manage their own AI sessions" ON public.ai_analysis_sessions
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all AI sessions" ON public.ai_analysis_sessions
  FOR SELECT USING (current_user_has_admin_role());

-- Voice interactions policies
CREATE POLICY "Users can manage their own voice interactions" ON public.voice_interactions
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Sitemap entries policies (public read, admin write)
CREATE POLICY "Public can read active sitemap entries" ON public.sitemap_entries
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can manage sitemap entries" ON public.sitemap_entries
  FOR ALL USING (current_user_has_admin_role());

-- CDN cache rules policies (admin only)
CREATE POLICY "Admins can manage CDN cache rules" ON public.cdn_cache_rules
  FOR ALL USING (current_user_has_admin_role());

-- ATS integrations policies
CREATE POLICY "Companies can manage their own ATS integrations" ON public.ats_integrations
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.company_profiles 
      WHERE id = company_id AND user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all ATS integrations" ON public.ats_integrations
  FOR SELECT USING (current_user_has_admin_role());

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_analytics_events_user_id ON public.analytics_events(user_id);
CREATE INDEX IF NOT EXISTS idx_analytics_events_session_id ON public.analytics_events(session_id);
CREATE INDEX IF NOT EXISTS idx_analytics_events_timestamp ON public.analytics_events(timestamp);
CREATE INDEX IF NOT EXISTS idx_performance_metrics_session_id ON public.performance_metrics(session_id);
CREATE INDEX IF NOT EXISTS idx_error_logs_created_at ON public.error_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_seo_metadata_page_path ON public.seo_metadata(page_path);
CREATE INDEX IF NOT EXISTS idx_ai_analysis_user_id ON public.ai_analysis_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_voice_interactions_user_id ON public.voice_interactions(user_id);
CREATE INDEX IF NOT EXISTS idx_ats_integrations_company_id ON public.ats_integrations(company_id);

-- Create triggers for updated_at columns
CREATE TRIGGER update_seo_metadata_updated_at
  BEFORE UPDATE ON public.seo_metadata
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_voice_interactions_updated_at
  BEFORE UPDATE ON public.voice_interactions
  FOR EACH ROW EXECUTE FUNCTION update_voice_interactions_updated_at();

CREATE TRIGGER update_ats_integrations_updated_at
  BEFORE UPDATE ON public.ats_integrations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert initial SEO metadata for key pages
INSERT INTO public.seo_metadata (page_path, title, description, keywords, structured_data, priority) VALUES
('/', 'AI Apply - Revolutionary AI-Powered Job Interviews & Career Matching', 'Skip traditional applications. Start instant AI voice interviews 24/7. Experience the future of hiring with real-time feedback, personalized job matching, and advanced AI recruitment technology.', ARRAY['AI interviews', 'job search', 'career matching', 'voice interviews', 'AI recruitment'], '{"@type": "Organization", "name": "AI Apply", "description": "AI-powered recruitment platform"}', 1.0),
('/jobs', 'AI-Powered Job Search & Career Opportunities | AI Apply', 'Discover personalized job opportunities with AI-powered matching. Browse thousands of positions with intelligent recommendations based on your skills and preferences.', ARRAY['job search', 'career opportunities', 'AI job matching', 'employment'], '{"@type": "JobPosting", "hiringOrganization": {"@type": "Organization", "name": "AI Apply"}}', 0.9),
('/profile', 'Complete Your AI-Optimized Career Profile | AI Apply', 'Build your professional profile with AI assistance. Get personalized career recommendations and match with perfect job opportunities.', ARRAY['career profile', 'professional development', 'AI career advice'], NULL, 0.8),
('/interview', 'AI-Powered Voice Interviews - Practice & Real Interviews | AI Apply', 'Experience next-generation AI voice interviews. Practice with our AI interviewer or take real interviews with advanced speech recognition and analysis.', ARRAY['AI interviews', 'voice interviews', 'interview practice', 'job interviews'], '{"@type": "Service", "name": "AI Voice Interviews"}', 0.9),
('/cybersecurity', 'Cybersecurity Jobs & Career Hub | AI Apply', 'Specialized cybersecurity job matching and career development. Connect with top security roles using AI-powered recruitment technology.', ARRAY['cybersecurity jobs', 'security careers', 'infosec opportunities'], NULL, 0.7),
('/employer-partnership', 'Enterprise AI Recruitment Solutions | AI Apply', 'Transform your hiring process with AI-powered recruitment. Advanced candidate screening, voice interviews, and intelligent matching for enterprise clients.', ARRAY['enterprise recruitment', 'AI hiring', 'talent acquisition', 'HR technology'], '{"@type": "Service", "name": "Enterprise Recruitment Solutions"}', 0.8);

-- Insert initial sitemap entries
INSERT INTO public.sitemap_entries (url, priority, change_frequency) VALUES
('/', 1.0, 'daily'),
('/jobs', 0.9, 'hourly'),
('/profile', 0.8, 'weekly'),
('/interview', 0.9, 'weekly'),
('/cybersecurity', 0.7, 'weekly'),
('/employer-partnership', 0.8, 'monthly'),
('/auth', 0.6, 'monthly'),
('/pricing', 0.7, 'monthly');

-- Insert CDN cache rules
INSERT INTO public.cdn_cache_rules (path_pattern, cache_duration, cache_type) VALUES
('/static/*', 31536000, 'public'), -- 1 year for static assets
('/*.js', 31536000, 'public'),
('/*.css', 31536000, 'public'),
('/*.png', 31536000, 'public'),
('/*.jpg', 31536000, 'public'),
('/*.svg', 31536000, 'public'),
('/api/*', 0, 'no-cache'),
('/', 3600, 'public'), -- 1 hour for homepage
('/jobs', 900, 'public'); -- 15 minutes for jobs page
