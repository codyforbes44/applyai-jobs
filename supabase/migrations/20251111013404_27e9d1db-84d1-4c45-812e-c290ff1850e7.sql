-- Create secure interview sessions table for MFA-protected interviews
CREATE TABLE IF NOT EXISTS public.secure_interview_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  application_id UUID REFERENCES public.applications(id) ON DELETE CASCADE,
  job_id UUID NOT NULL,
  
  -- Candidate information
  candidate_email TEXT NOT NULL,
  candidate_name TEXT NOT NULL,
  candidate_phone TEXT,
  
  -- Session management
  session_token TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending_mfa',
  
  -- MFA verification
  mfa_verified BOOLEAN NOT NULL DEFAULT false,
  mfa_verified_at TIMESTAMP WITH TIME ZONE,
  mfa_method TEXT,
  
  -- Identity verification
  identity_verified BOOLEAN NOT NULL DEFAULT false,
  identity_verified_at TIMESTAMP WITH TIME ZONE,
  identity_verification_method TEXT,
  
  -- Interview details
  interview_started_at TIMESTAMP WITH TIME ZONE,
  interview_completed_at TIMESTAMP WITH TIME ZONE,
  interview_duration_seconds INTEGER,
  conversation_id TEXT,
  
  -- Security audit
  ip_address INET,
  user_agent TEXT,
  device_fingerprint TEXT,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + INTERVAL '2 hours'),
  
  CONSTRAINT valid_status CHECK (status IN ('pending_mfa', 'mfa_verified', 'identity_verified', 'in_progress', 'completed', 'expired', 'cancelled'))
);

-- Enable RLS
ALTER TABLE public.secure_interview_sessions ENABLE ROW LEVEL SECURITY;

-- Admins and HR can view all sessions
CREATE POLICY "Admins and HR can view secure interview sessions"
ON public.secure_interview_sessions
FOR SELECT
USING (
  current_user_has_admin_role() OR has_role('hr'::text)
);

-- System can create sessions
CREATE POLICY "System can create secure interview sessions"
ON public.secure_interview_sessions
FOR INSERT
WITH CHECK (
  (auth.jwt() ->> 'role'::text) = 'service_role'::text
);

-- System can update sessions
CREATE POLICY "System can update secure interview sessions"
ON public.secure_interview_sessions
FOR UPDATE
USING (
  (auth.jwt() ->> 'role'::text) = 'service_role'::text OR
  current_user_has_admin_role()
);

-- Create index for session token lookups
CREATE INDEX idx_secure_interview_sessions_token ON public.secure_interview_sessions(session_token);
CREATE INDEX idx_secure_interview_sessions_email ON public.secure_interview_sessions(candidate_email);
CREATE INDEX idx_secure_interview_sessions_status ON public.secure_interview_sessions(status);

-- Create audit log table for secure interview events
CREATE TABLE IF NOT EXISTS public.secure_interview_audit_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID REFERENCES public.secure_interview_sessions(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  event_details JSONB DEFAULT '{}'::jsonb,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on audit log
ALTER TABLE public.secure_interview_audit_log ENABLE ROW LEVEL SECURITY;

-- Admins can view audit logs
CREATE POLICY "Admins can view secure interview audit logs"
ON public.secure_interview_audit_log
FOR SELECT
USING (current_user_has_admin_role());

-- System can create audit logs
CREATE POLICY "System can create secure interview audit logs"
ON public.secure_interview_audit_log
FOR INSERT
WITH CHECK (
  (auth.jwt() ->> 'role'::text) = 'service_role'::text
);

-- Create index for audit log queries
CREATE INDEX idx_secure_interview_audit_log_session ON public.secure_interview_audit_log(session_id);
CREATE INDEX idx_secure_interview_audit_log_event ON public.secure_interview_audit_log(event_type);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_secure_interview_sessions_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for updated_at
CREATE TRIGGER update_secure_interview_sessions_updated_at
BEFORE UPDATE ON public.secure_interview_sessions
FOR EACH ROW
EXECUTE FUNCTION update_secure_interview_sessions_updated_at();