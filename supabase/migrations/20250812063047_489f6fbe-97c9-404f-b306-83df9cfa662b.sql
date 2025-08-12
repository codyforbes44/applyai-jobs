-- Enhanced Database Schema for Maximum Potential Features

-- 1. TAXONOMY ENHANCEMENTS

-- Taxonomy versioning and audit trails
CREATE TABLE public.taxonomy_versions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  taxonomy_id UUID NOT NULL REFERENCES public.cybersecurity_taxonomy(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  changes JSONB NOT NULL DEFAULT '{}',
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  change_reason TEXT
);

-- Custom taxonomy templates
CREATE TABLE public.taxonomy_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  organization_type TEXT NOT NULL, -- startup, enterprise, government, etc.
  template_data JSONB NOT NULL,
  is_public BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Skills trending and market data
CREATE TABLE public.skills_market_data (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  skill_name TEXT NOT NULL,
  demand_score INTEGER NOT NULL DEFAULT 0, -- 1-100
  average_salary DECIMAL(10,2),
  growth_rate DECIMAL(5,2), -- percentage
  region TEXT,
  data_source TEXT,
  collected_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(skill_name, region, collected_at)
);

-- NIST framework mapping
CREATE TABLE public.nist_framework_mapping (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  taxonomy_id UUID NOT NULL REFERENCES public.cybersecurity_taxonomy(id),
  nist_category TEXT NOT NULL, -- Identify, Protect, Detect, Respond, Recover
  nist_subcategory TEXT NOT NULL,
  mapping_strength INTEGER NOT NULL DEFAULT 1, -- 1-5 scale
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 2. ACCESSIBILITY ENHANCEMENTS

-- Accommodation templates by role/industry
CREATE TABLE public.accommodation_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  industry TEXT,
  role_type TEXT,
  accommodation_type TEXT NOT NULL,
  description TEXT,
  extended_time_minutes INTEGER DEFAULT 0,
  assistive_technologies JSONB DEFAULT '[]',
  implementation_notes TEXT,
  compliance_standards TEXT[], -- ADA, WCAG, Section 508, etc.
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- User behavior tracking for AI recommendations
CREATE TABLE public.accessibility_user_behavior (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  interaction_type TEXT NOT NULL, -- click, scroll, keyboard_nav, voice_command
  element_type TEXT, -- button, form, text, etc.
  difficulty_indicators JSONB, -- time_spent, retry_count, etc.
  context JSONB, -- page, feature, etc.
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Compliance reporting
CREATE TABLE public.compliance_reports (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  report_type TEXT NOT NULL, -- ADA, WCAG, etc.
  organization_id UUID,
  compliance_score INTEGER, -- 0-100
  violations JSONB DEFAULT '[]',
  recommendations JSONB DEFAULT '[]',
  generated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  generated_by UUID REFERENCES auth.users(id)
);

-- Real-time accommodation sessions
CREATE TABLE public.accommodation_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  session_type TEXT NOT NULL, -- interview, assessment, training
  accommodations_applied JSONB NOT NULL DEFAULT '[]',
  session_start TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  session_end TIMESTAMP WITH TIME ZONE,
  effectiveness_rating INTEGER, -- 1-5
  notes TEXT
);

-- 3. CYBERSECURITY HUB ENHANCEMENTS

-- Career path recommendations
CREATE TABLE public.career_paths (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  starting_position UUID REFERENCES public.cybersecurity_taxonomy(id),
  target_position UUID REFERENCES public.cybersecurity_taxonomy(id),
  estimated_duration_months INTEGER,
  required_certifications TEXT[],
  skill_progression JSONB NOT NULL DEFAULT '[]',
  difficulty_level INTEGER NOT NULL DEFAULT 1, -- 1-5
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- User career progression tracking
CREATE TABLE public.user_career_progress (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  career_path_id UUID REFERENCES public.career_paths(id),
  current_skills JSONB DEFAULT '[]',
  completed_certifications TEXT[],
  progress_percentage INTEGER DEFAULT 0,
  estimated_completion_date DATE,
  last_updated TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Certification roadmaps
CREATE TABLE public.certification_roadmaps (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  provider TEXT NOT NULL,
  difficulty_level INTEGER NOT NULL DEFAULT 1,
  estimated_study_hours INTEGER,
  prerequisites TEXT[],
  cost_estimate DECIMAL(10,2),
  validity_years INTEGER,
  exam_format TEXT,
  career_impact_score INTEGER DEFAULT 1, -- 1-10
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- User learning paths
CREATE TABLE public.learning_paths (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  title TEXT NOT NULL,
  description TEXT,
  target_skills JSONB DEFAULT '[]',
  learning_modules JSONB DEFAULT '[]',
  estimated_duration_weeks INTEGER,
  difficulty_level INTEGER DEFAULT 1,
  progress_percentage INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Mentorship system
CREATE TABLE public.mentorship_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  is_mentor BOOLEAN NOT NULL DEFAULT false,
  expertise_areas TEXT[],
  experience_years INTEGER,
  availability_hours INTEGER DEFAULT 0, -- hours per week
  mentorship_style TEXT,
  bio TEXT,
  linkedin_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.mentorship_matches (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  mentor_id UUID NOT NULL REFERENCES auth.users(id),
  mentee_id UUID NOT NULL REFERENCES auth.users(id),
  matching_score INTEGER DEFAULT 0, -- AI calculated
  status TEXT NOT NULL DEFAULT 'pending', -- pending, active, completed, cancelled
  goals TEXT,
  duration_weeks INTEGER DEFAULT 12,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Salary benchmarking data
CREATE TABLE public.salary_benchmarks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  position_title TEXT NOT NULL,
  location TEXT NOT NULL,
  experience_level TEXT NOT NULL,
  company_size TEXT,
  industry TEXT,
  min_salary DECIMAL(10,2),
  max_salary DECIMAL(10,2),
  median_salary DECIMAL(10,2),
  data_source TEXT,
  collected_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Training modules and progress
CREATE TABLE public.training_modules (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  difficulty_level INTEGER DEFAULT 1,
  estimated_duration_minutes INTEGER,
  content_type TEXT NOT NULL, -- video, article, hands-on, quiz
  content_url TEXT,
  learning_objectives JSONB DEFAULT '[]',
  prerequisites JSONB DEFAULT '[]',
  tags TEXT[],
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.user_training_progress (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  module_id UUID NOT NULL REFERENCES public.training_modules(id),
  status TEXT NOT NULL DEFAULT 'not_started', -- not_started, in_progress, completed
  progress_percentage INTEGER DEFAULT 0,
  time_spent_minutes INTEGER DEFAULT 0,
  last_accessed TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  quiz_score INTEGER,
  UNIQUE(user_id, module_id)
);

-- Enable RLS on all new tables
ALTER TABLE public.taxonomy_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.taxonomy_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills_market_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nist_framework_mapping ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accommodation_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accessibility_user_behavior ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.compliance_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accommodation_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.career_paths ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_career_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certification_roadmaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_paths ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentorship_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentorship_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.salary_benchmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.training_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_training_progress ENABLE ROW LEVEL SECURITY;