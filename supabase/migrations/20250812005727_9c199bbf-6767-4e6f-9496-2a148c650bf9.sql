-- Create cybersecurity job taxonomy table
CREATE TABLE public.cybersecurity_taxonomy (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  position_title TEXT NOT NULL,
  category TEXT NOT NULL, -- e.g., 'analyst', 'engineer', 'architect', 'manager'
  core_duties TEXT[] NOT NULL DEFAULT '{}',
  primary_skills TEXT[] NOT NULL DEFAULT '{}',
  secondary_skills TEXT[] NOT NULL DEFAULT '{}',
  soft_skills TEXT[] NOT NULL DEFAULT '{}',
  experience_level TEXT NOT NULL DEFAULT 'entry', -- entry, mid, senior, expert
  certifications TEXT[] DEFAULT '{}',
  tools_technologies TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create company role customization table  
CREATE TABLE public.company_role_customizations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL,
  taxonomy_id UUID NOT NULL REFERENCES public.cybersecurity_taxonomy(id),
  job_id UUID NOT NULL REFERENCES public.jobs(id),
  primary_duties TEXT[] NOT NULL DEFAULT '{}', -- Which duties are primary for this company
  duty_weights JSONB DEFAULT '{}', -- Weight/importance of each duty
  custom_requirements TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(company_id, taxonomy_id, job_id)
);

-- Create accessibility accommodations table
CREATE TABLE public.accessibility_accommodations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  accommodation_type TEXT NOT NULL, -- 'colorblind', 'hearing', 'visual', 'neurological', 'other'
  description TEXT,
  extended_time_minutes INTEGER DEFAULT 0,
  verification_status TEXT NOT NULL DEFAULT 'pending', -- pending, verified, rejected
  verification_document_url TEXT,
  verification_type TEXT, -- 'schedule_a', 'doctor_letter', 'ssd_affirmation'
  verified_at TIMESTAMP WITH TIME ZONE,
  verified_by UUID,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create protected class data normalization log
CREATE TABLE public.data_normalization_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  application_id UUID REFERENCES public.applications(id),
  original_content TEXT,
  normalized_content TEXT,
  removed_elements JSONB DEFAULT '{}', -- What was stripped out
  normalization_type TEXT NOT NULL, -- 'religious', 'university', 'age', 'gender', etc.
  ai_model_used TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create matching analysis table for statistical models
CREATE TABLE public.matching_analysis (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  application_id UUID NOT NULL REFERENCES public.applications(id),
  job_id UUID NOT NULL REFERENCES public.jobs(id),
  model_type TEXT NOT NULL, -- 'logistic_regression', 'random_forest', 'gradient_boost'
  match_score DECIMAL(5,4) NOT NULL, -- 0.0000 to 1.0000
  auc_score DECIMAL(5,4),
  feature_importance JSONB DEFAULT '{}',
  prediction_confidence DECIMAL(5,4),
  model_version TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create AI employer applications table
CREATE TABLE public.ai_employer_applications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employer_id UUID NOT NULL,
  job_id UUID NOT NULL REFERENCES public.jobs(id),
  taxonomy_validation JSONB DEFAULT '{}',
  role_validation JSONB DEFAULT '{}',
  ai_generated_criteria TEXT,
  application_status TEXT NOT NULL DEFAULT 'active', -- active, paused, completed
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.cybersecurity_taxonomy ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_role_customizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accessibility_accommodations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_normalization_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matching_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_employer_applications ENABLE ROW LEVEL SECURITY;

-- RLS Policies for cybersecurity_taxonomy
CREATE POLICY "Public can read cybersecurity taxonomy" 
ON public.cybersecurity_taxonomy 
FOR SELECT 
USING (true);

CREATE POLICY "Admins and HR can manage cybersecurity taxonomy" 
ON public.cybersecurity_taxonomy 
FOR ALL 
USING (has_role('admin') OR has_role('hr'))
WITH CHECK (has_role('admin') OR has_role('hr'));

-- RLS Policies for company_role_customizations
CREATE POLICY "Admins and HR can manage role customizations" 
ON public.company_role_customizations 
FOR ALL 
USING (has_role('admin') OR has_role('hr'))
WITH CHECK (has_role('admin') OR has_role('hr'));

-- RLS Policies for accessibility_accommodations
CREATE POLICY "Users can manage their own accommodations" 
ON public.accessibility_accommodations 
FOR ALL 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can verify accommodations" 
ON public.accessibility_accommodations 
FOR UPDATE 
USING (has_role('admin'))
WITH CHECK (has_role('admin'));

-- RLS Policies for data_normalization_log
CREATE POLICY "Admins can view normalization logs" 
ON public.data_normalization_log 
FOR SELECT 
USING (has_role('admin'));

CREATE POLICY "System can create normalization logs" 
ON public.data_normalization_log 
FOR INSERT 
WITH CHECK (true);

-- RLS Policies for matching_analysis
CREATE POLICY "Admins and HR can view matching analysis" 
ON public.matching_analysis 
FOR SELECT 
USING (has_role('admin') OR has_role('hr'));

CREATE POLICY "System can create matching analysis" 
ON public.matching_analysis 
FOR INSERT 
WITH CHECK (true);

-- RLS Policies for ai_employer_applications
CREATE POLICY "Admins and HR can manage AI employer applications" 
ON public.ai_employer_applications 
FOR ALL 
USING (has_role('admin') OR has_role('hr'))
WITH CHECK (has_role('admin') OR has_role('hr'));

-- Create triggers for updated_at columns
CREATE TRIGGER update_cybersecurity_taxonomy_updated_at
BEFORE UPDATE ON public.cybersecurity_taxonomy
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_company_role_customizations_updated_at
BEFORE UPDATE ON public.company_role_customizations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_accessibility_accommodations_updated_at
BEFORE UPDATE ON public.accessibility_accommodations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_ai_employer_applications_updated_at
BEFORE UPDATE ON public.ai_employer_applications
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample cybersecurity taxonomy data
INSERT INTO public.cybersecurity_taxonomy (position_title, category, core_duties, primary_skills, secondary_skills, soft_skills, experience_level, certifications, tools_technologies) VALUES
('Cybersecurity Analyst', 'analyst', 
 ARRAY['Monitor security events', 'Investigate incidents', 'Analyze threats', 'Document findings', 'Implement security controls', 'Maintain security tools', 'Report to management', 'Coordinate with teams', 'Update security policies', 'Conduct risk assessments'],
 ARRAY['SIEM platforms', 'Incident response', 'Threat analysis', 'Log analysis'],
 ARRAY['Network security', 'Vulnerability assessment', 'Forensics', 'Compliance'],
 ARRAY['Analytical thinking', 'Communication', 'Attention to detail', 'Problem solving'],
 'entry',
 ARRAY['Security+', 'GCIH', 'CySA+'],
 ARRAY['Splunk', 'QRadar', 'Wireshark', 'Nessus']),

('Threat Hunter', 'analyst',
 ARRAY['Proactive threat hunting', 'Behavioral analysis', 'IOC development', 'Threat intelligence', 'Advanced analytics', 'Hunt hypothesis creation', 'Tool development', 'Threat landscape research', 'Collaboration with SOC', 'Training junior analysts'],
 ARRAY['Threat hunting methodologies', 'Advanced analytics', 'Threat intelligence', 'Behavioral analysis'],
 ARRAY['Malware analysis', 'Network forensics', 'YARA rules', 'Python scripting'],
 ARRAY['Critical thinking', 'Creativity', 'Persistence', 'Communication'],
 'senior',
 ARRAY['GCTI', 'GNFA', 'SANS FOR508'],
 ARRAY['Carbon Black', 'CrowdStrike', 'ELK Stack', 'MITRE ATT&CK']),

('Security Engineer', 'engineer',
 ARRAY['Design security solutions', 'Implement security controls', 'Architecture review', 'Automation development', 'Security testing', 'Integration planning', 'Performance optimization', 'Documentation', 'Vendor evaluation', 'Technical leadership'],
 ARRAY['Security architecture', 'DevSecOps', 'Cloud security', 'Automation'],
 ARRAY['Container security', 'IAM', 'PKI', 'Zero trust'],
 ARRAY['Technical leadership', 'Innovation', 'Collaboration', 'Project management'],
 'mid',
 ARRAY['CISSP', 'SABSA', 'AWS Security'],
 ARRAY['Kubernetes', 'Terraform', 'Jenkins', 'AWS/Azure']);