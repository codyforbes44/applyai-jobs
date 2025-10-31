-- Complete Platform Transformation: All Database Schema Updates
-- Phases 5, 6, 7, 8, 9 - Job Catalog, Pricing, Fraud Detection, Employer Customization

-- ============================================================
-- PHASE 6: Employer Position Contracts (Pricing Model)
-- ============================================================

CREATE TABLE employer_position_contracts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES company_profiles(id) ON DELETE CASCADE NOT NULL,
  position_annual_salary NUMERIC NOT NULL CHECK (position_annual_salary > 0),
  annual_fee NUMERIC GENERATED ALWAYS AS (position_annual_salary * 1.30) STORED,
  positions_count INTEGER NOT NULL CHECK (positions_count >= 1 AND positions_count <= 5),
  contract_start DATE NOT NULL,
  contract_end DATE NOT NULL CHECK (contract_end > contract_start),
  discount_percentage NUMERIC DEFAULT 0 CHECK (discount_percentage >= 0 AND discount_percentage <= 100),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'expired', 'cancelled', 'pending')),
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ============================================================
-- PHASE 5: Job Catalog System
-- ============================================================

CREATE TABLE job_catalog (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  position_category TEXT NOT NULL,
  position_title TEXT NOT NULL,
  standard_description TEXT,
  standard_requirements JSONB DEFAULT '[]' NOT NULL,
  standard_interview_questions JSONB DEFAULT '[]' NOT NULL,
  base_annual_salary NUMERIC CHECK (base_annual_salary > 0),
  is_active BOOLEAN DEFAULT true NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ============================================================
-- PHASE 8: Employer Job Customizations
-- ============================================================

CREATE TABLE employer_job_customizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES company_profiles(id) ON DELETE CASCADE NOT NULL,
  job_catalog_id UUID REFERENCES job_catalog(id) ON DELETE CASCADE NOT NULL,
  custom_questions JSONB DEFAULT '[]' NOT NULL,
  custom_requirements JSONB DEFAULT '[]',
  question_weights JSONB DEFAULT '{}',
  custom_compensation_range TEXT,
  is_active BOOLEAN DEFAULT true NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(company_id, job_catalog_id)
);

-- ============================================================
-- PHASE 7: Fraud Detection System
-- ============================================================

CREATE TABLE application_fraud_indicators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID REFERENCES applications(id) ON DELETE CASCADE NOT NULL,
  indicator_type TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  details JSONB DEFAULT '{}',
  auto_flagged BOOLEAN DEFAULT true,
  reviewed_by UUID,
  reviewed_at TIMESTAMPTZ,
  resolution_status TEXT DEFAULT 'pending' CHECK (resolution_status IN ('pending', 'cleared', 'confirmed_fraud', 'needs_review')),
  detected_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ============================================================
-- PHASE 5: Multi-Company Application Tracking
-- ============================================================

CREATE TABLE catalog_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  applicant_email TEXT NOT NULL,
  applicant_name TEXT NOT NULL,
  job_catalog_id UUID REFERENCES job_catalog(id) ON DELETE CASCADE NOT NULL,
  companies_applied JSONB DEFAULT '[]' NOT NULL, -- Array of company IDs
  total_interviews_required INTEGER DEFAULT 0,
  interviews_completed INTEGER DEFAULT 0,
  overall_status TEXT DEFAULT 'in_progress' CHECK (overall_status IN ('in_progress', 'completed', 'withdrawn')),
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ============================================================
-- Indexes for Performance
-- ============================================================

CREATE INDEX idx_employer_contracts_company ON employer_position_contracts(company_id);
CREATE INDEX idx_employer_contracts_status ON employer_position_contracts(status);
CREATE INDEX idx_job_catalog_category ON job_catalog(position_category);
CREATE INDEX idx_job_catalog_active ON job_catalog(is_active);
CREATE INDEX idx_employer_customizations_company ON employer_job_customizations(company_id);
CREATE INDEX idx_employer_customizations_catalog ON employer_job_customizations(job_catalog_id);
CREATE INDEX idx_employer_customizations_active ON employer_job_customizations(is_active);
CREATE INDEX idx_fraud_indicators_app ON application_fraud_indicators(application_id);
CREATE INDEX idx_fraud_indicators_severity ON application_fraud_indicators(severity);
CREATE INDEX idx_fraud_indicators_status ON application_fraud_indicators(resolution_status);
CREATE INDEX idx_catalog_apps_email ON catalog_applications(applicant_email);
CREATE INDEX idx_catalog_apps_catalog ON catalog_applications(job_catalog_id);
CREATE INDEX idx_catalog_apps_status ON catalog_applications(overall_status);

-- ============================================================
-- Row Level Security Policies
-- ============================================================

-- Employer Position Contracts
ALTER TABLE employer_position_contracts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Companies can view their own contracts"
ON employer_position_contracts FOR SELECT
USING (
  company_id IN (
    SELECT id FROM company_profiles WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Admins can view all contracts"
ON employer_position_contracts FOR SELECT
USING (current_user_has_admin_role());

CREATE POLICY "Admins can manage all contracts"
ON employer_position_contracts FOR ALL
USING (current_user_has_admin_role())
WITH CHECK (current_user_has_admin_role());

-- Job Catalog
ALTER TABLE job_catalog ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view active catalog jobs"
ON job_catalog FOR SELECT
USING (auth.role() = 'authenticated' AND is_active = true);

CREATE POLICY "Admins can manage job catalog"
ON job_catalog FOR ALL
USING (current_user_has_admin_role())
WITH CHECK (current_user_has_admin_role());

-- Employer Job Customizations
ALTER TABLE employer_job_customizations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Companies can manage their own customizations"
ON employer_job_customizations FOR ALL
USING (
  company_id IN (
    SELECT id FROM company_profiles WHERE user_id = auth.uid()
  )
)
WITH CHECK (
  company_id IN (
    SELECT id FROM company_profiles WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Admins can view all customizations"
ON employer_job_customizations FOR SELECT
USING (current_user_has_admin_role());

-- Application Fraud Indicators
ALTER TABLE application_fraud_indicators ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view all fraud indicators"
ON application_fraud_indicators FOR SELECT
USING (current_user_has_admin_role() OR has_role('hr'::text));

CREATE POLICY "System can create fraud indicators"
ON application_fraud_indicators FOR INSERT
WITH CHECK ((auth.jwt() ->> 'role'::text) = 'service_role'::text);

CREATE POLICY "Admins can update fraud indicators"
ON application_fraud_indicators FOR UPDATE
USING (current_user_has_admin_role())
WITH CHECK (current_user_has_admin_role());

-- Catalog Applications
ALTER TABLE catalog_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Applicants can view their own catalog applications"
ON catalog_applications FOR SELECT
USING (applicant_email = auth.email());

CREATE POLICY "System can create catalog applications"
ON catalog_applications FOR INSERT
WITH CHECK ((auth.jwt() ->> 'role'::text) = 'service_role'::text);

CREATE POLICY "System can update catalog applications"
ON catalog_applications FOR UPDATE
USING ((auth.jwt() ->> 'role'::text) = 'service_role'::text);

CREATE POLICY "Admins can view all catalog applications"
ON catalog_applications FOR SELECT
USING (current_user_has_admin_role() OR has_role('hr'::text));

-- ============================================================
-- Triggers for updated_at timestamps
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_employer_contracts_updated_at
  BEFORE UPDATE ON employer_position_contracts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_job_catalog_updated_at
  BEFORE UPDATE ON job_catalog
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_employer_customizations_updated_at
  BEFORE UPDATE ON employer_job_customizations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_catalog_applications_updated_at
  BEFORE UPDATE ON catalog_applications
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- Seed Data: Sample Job Catalog Positions
-- ============================================================

INSERT INTO job_catalog (position_category, position_title, standard_description, standard_requirements, base_annual_salary, is_active) VALUES
(
  'cybersecurity',
  'Cybersecurity Analyst',
  'Entry to mid-level position focused on monitoring security events, analyzing threats, and implementing security measures.',
  '["Bachelor''s degree in Cybersecurity or related field", "1-3 years of experience", "Knowledge of SIEM tools", "Understanding of network protocols", "Security certifications preferred (Security+, CEH)"]',
  75000,
  true
),
(
  'nursing',
  'Registered Nurse',
  'Provide direct patient care in a healthcare setting, administer medications, and coordinate with healthcare teams.',
  '["Active RN license", "BSN or ADN degree", "2+ years clinical experience preferred", "BLS certification required", "Strong communication skills"]',
  70000,
  true
),
(
  'trucking',
  'Commercial Truck Driver',
  'Long-haul or regional trucking position requiring valid CDL and clean driving record.',
  '["Valid Class A CDL", "Clean driving record", "2+ years OTR experience", "DOT physical certification", "Ability to lift 50+ lbs"]',
  60000,
  true
),
(
  'software_engineering',
  'Full Stack Developer',
  'Design, develop, and maintain web applications using modern frameworks and technologies.',
  '["Bachelor''s in Computer Science or equivalent", "3+ years experience", "Proficiency in React, Node.js", "Database experience (SQL/NoSQL)", "Git version control"]',
  95000,
  true
),
(
  'healthcare',
  'Medical Assistant',
  'Support physicians and nurses with patient care, administrative tasks, and clinical procedures.',
  '["Medical Assistant certification", "1+ year clinical experience", "Knowledge of EMR systems", "Strong interpersonal skills", "CPR certified"]',
  42000,
  true
);