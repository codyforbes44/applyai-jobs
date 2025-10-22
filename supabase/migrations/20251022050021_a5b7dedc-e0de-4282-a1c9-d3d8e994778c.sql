-- Add new columns to applications table for applicant-provided job details
ALTER TABLE applications 
ADD COLUMN IF NOT EXISTS company_from_applicant TEXT,
ADD COLUMN IF NOT EXISTS job_title_from_applicant TEXT,
ADD COLUMN IF NOT EXISTS ad_source TEXT,
ADD COLUMN IF NOT EXISTS reference_number TEXT,
ADD COLUMN IF NOT EXISTS compensation_acknowledged BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS compensation_acknowledged_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS mfa_verified BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS mfa_verified_at TIMESTAMP WITH TIME ZONE;

-- Create application_mfa_verifications table
CREATE TABLE IF NOT EXISTS application_mfa_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID REFERENCES applications(id) ON DELETE CASCADE,
  contact_info TEXT NOT NULL,
  verification_code_hash TEXT NOT NULL,
  verification_method TEXT NOT NULL CHECK (verification_method IN ('email', 'sms')),
  code_sent_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  verified_at TIMESTAMP WITH TIME ZONE,
  attempts INTEGER NOT NULL DEFAULT 0,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_mfa_verifications_application_id ON application_mfa_verifications(application_id);
CREATE INDEX IF NOT EXISTS idx_mfa_verifications_expires_at ON application_mfa_verifications(expires_at);

-- Enable RLS on application_mfa_verifications
ALTER TABLE application_mfa_verifications ENABLE ROW LEVEL SECURITY;

-- RLS policies for MFA verifications
CREATE POLICY "Service role can manage MFA verifications"
ON application_mfa_verifications
FOR ALL
USING (auth.jwt()->>'role' = 'service_role')
WITH CHECK (auth.jwt()->>'role' = 'service_role');

-- Create application_security_checks table
CREATE TABLE IF NOT EXISTS application_security_checks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  check_type TEXT NOT NULL CHECK (check_type IN ('location_verification', 'background_consent', 'kba')),
  applicant_response TEXT NOT NULL,
  approved BOOLEAN DEFAULT NULL,
  approved_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_security_checks_application_id ON application_security_checks(application_id);
CREATE INDEX IF NOT EXISTS idx_security_checks_check_type ON application_security_checks(check_type);

-- Enable RLS on application_security_checks
ALTER TABLE application_security_checks ENABLE ROW LEVEL SECURITY;

-- RLS policies for security checks
CREATE POLICY "Service role can manage security checks"
ON application_security_checks
FOR ALL
USING (auth.jwt()->>'role' = 'service_role')
WITH CHECK (auth.jwt()->>'role' = 'service_role');

CREATE POLICY "Admins and HR can view security checks"
ON application_security_checks
FOR SELECT
USING (current_user_has_admin_role() OR has_role('hr'));

-- Add updated_at trigger for new tables
CREATE TRIGGER update_application_mfa_verifications_updated_at
BEFORE UPDATE ON application_mfa_verifications
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_application_security_checks_updated_at
BEFORE UPDATE ON application_security_checks
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();