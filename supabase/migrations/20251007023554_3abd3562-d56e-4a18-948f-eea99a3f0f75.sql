-- Create SOC2 compliance tracking tables

-- Table for compliance controls
CREATE TABLE IF NOT EXISTS public.soc2_controls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  control_id TEXT NOT NULL UNIQUE,
  control_name TEXT NOT NULL,
  category TEXT NOT NULL, -- Security, Availability, Processing Integrity, Confidentiality, Privacy
  description TEXT NOT NULL,
  implementation_status TEXT NOT NULL DEFAULT 'not_implemented', -- not_implemented, in_progress, implemented, verified
  last_verified_at TIMESTAMP WITH TIME ZONE,
  last_verified_by UUID REFERENCES auth.users(id),
  evidence_required TEXT[],
  automated_check BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Table for compliance audit events
CREATE TABLE IF NOT EXISTS public.soc2_audit_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  control_id TEXT REFERENCES public.soc2_controls(control_id),
  user_id UUID REFERENCES auth.users(id),
  resource_type TEXT,
  resource_id UUID,
  action TEXT NOT NULL,
  status TEXT NOT NULL, -- success, failure, warning
  details JSONB DEFAULT '{}'::jsonb,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Table for compliance reports
CREATE TABLE IF NOT EXISTS public.soc2_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_type TEXT NOT NULL, -- daily, weekly, monthly, annual, on-demand
  report_period_start TIMESTAMP WITH TIME ZONE NOT NULL,
  report_period_end TIMESTAMP WITH TIME ZONE NOT NULL,
  generated_by UUID REFERENCES auth.users(id),
  report_data JSONB NOT NULL,
  findings TEXT[],
  recommendations TEXT[],
  compliance_score INTEGER, -- 0-100
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Table for access reviews
CREATE TABLE IF NOT EXISTS public.soc2_access_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_period_start TIMESTAMP WITH TIME ZONE NOT NULL,
  review_period_end TIMESTAMP WITH TIME ZONE NOT NULL,
  reviewed_by UUID REFERENCES auth.users(id),
  users_reviewed INTEGER,
  roles_reviewed INTEGER,
  anomalies_found INTEGER,
  actions_taken TEXT[],
  review_data JSONB DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending', -- pending, in_progress, completed
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS
ALTER TABLE public.soc2_controls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.soc2_audit_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.soc2_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.soc2_access_reviews ENABLE ROW LEVEL SECURITY;

-- RLS Policies (Admin only)
CREATE POLICY "Admins can view all SOC2 controls"
  ON public.soc2_controls FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage SOC2 controls"
  ON public.soc2_controls FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can view SOC2 audit events"
  ON public.soc2_audit_events FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "System can insert SOC2 audit events"
  ON public.soc2_audit_events FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can view SOC2 reports"
  ON public.soc2_reports FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage SOC2 reports"
  ON public.soc2_reports FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can view access reviews"
  ON public.soc2_access_reviews FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage access reviews"
  ON public.soc2_access_reviews FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Create indexes for performance
CREATE INDEX idx_soc2_audit_events_created_at ON public.soc2_audit_events(created_at DESC);
CREATE INDEX idx_soc2_audit_events_control_id ON public.soc2_audit_events(control_id);
CREATE INDEX idx_soc2_audit_events_user_id ON public.soc2_audit_events(user_id);
CREATE INDEX idx_soc2_reports_created_at ON public.soc2_reports(created_at DESC);
CREATE INDEX idx_soc2_access_reviews_created_at ON public.soc2_access_reviews(created_at DESC);

-- Function to log SOC2 audit events
CREATE OR REPLACE FUNCTION public.log_soc2_audit_event(
  p_event_type TEXT,
  p_control_id TEXT DEFAULT NULL,
  p_resource_type TEXT DEFAULT NULL,
  p_resource_id UUID DEFAULT NULL,
  p_action TEXT DEFAULT 'access',
  p_status TEXT DEFAULT 'success',
  p_details JSONB DEFAULT '{}'::jsonb
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event_id UUID;
  v_ip_address INET;
  v_user_agent TEXT;
BEGIN
  -- Get client information
  BEGIN
    v_ip_address := COALESCE(
      (current_setting('request.headers', true)::json->>'x-forwarded-for')::inet,
      '127.0.0.1'::inet
    );
    v_user_agent := current_setting('request.headers', true)::json->>'user-agent';
  EXCEPTION
    WHEN OTHERS THEN
      v_ip_address := '127.0.0.1'::inet;
      v_user_agent := 'unknown';
  END;

  -- Insert audit event
  INSERT INTO public.soc2_audit_events (
    event_type,
    control_id,
    user_id,
    resource_type,
    resource_id,
    action,
    status,
    details,
    ip_address,
    user_agent
  ) VALUES (
    p_event_type,
    p_control_id,
    auth.uid(),
    p_resource_type,
    p_resource_id,
    p_action,
    p_status,
    p_details,
    v_ip_address,
    v_user_agent
  ) RETURNING id INTO v_event_id;

  RETURN v_event_id;
END;
$$;

-- Function to check SOC2 compliance status
CREATE OR REPLACE FUNCTION public.get_soc2_compliance_status()
RETURNS TABLE(
  total_controls INTEGER,
  implemented_controls INTEGER,
  in_progress_controls INTEGER,
  not_implemented_controls INTEGER,
  compliance_percentage NUMERIC,
  last_audit_date TIMESTAMP WITH TIME ZONE,
  critical_findings INTEGER
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total INTEGER;
  v_implemented INTEGER;
  v_in_progress INTEGER;
  v_not_implemented INTEGER;
  v_last_audit TIMESTAMP WITH TIME ZONE;
  v_critical INTEGER;
BEGIN
  -- Count controls by status
  SELECT COUNT(*) INTO v_total FROM public.soc2_controls;
  
  SELECT COUNT(*) INTO v_implemented 
  FROM public.soc2_controls 
  WHERE implementation_status = 'implemented' OR implementation_status = 'verified';
  
  SELECT COUNT(*) INTO v_in_progress 
  FROM public.soc2_controls 
  WHERE implementation_status = 'in_progress';
  
  SELECT COUNT(*) INTO v_not_implemented 
  FROM public.soc2_controls 
  WHERE implementation_status = 'not_implemented';
  
  -- Get last audit date
  SELECT MAX(created_at) INTO v_last_audit 
  FROM public.soc2_reports;
  
  -- Count critical findings from last 30 days
  SELECT COUNT(*) INTO v_critical
  FROM public.soc2_audit_events
  WHERE status = 'failure'
    AND created_at > now() - interval '30 days';

  RETURN QUERY SELECT
    v_total,
    v_implemented,
    v_in_progress,
    v_not_implemented,
    CASE WHEN v_total > 0 THEN ROUND((v_implemented::numeric / v_total::numeric) * 100, 2) ELSE 0 END,
    v_last_audit,
    v_critical;
END;
$$;

-- Insert baseline SOC2 controls
INSERT INTO public.soc2_controls (control_id, control_name, category, description, evidence_required, automated_check, implementation_status) VALUES
-- Security Controls
('CC6.1', 'Logical Access Controls', 'Security', 'The entity implements logical access security software, infrastructure, and architectures over protected information assets to protect them from security events.', ARRAY['access_logs', 'authentication_logs', 'authorization_policies'], true, 'implemented'),
('CC6.2', 'Authentication', 'Security', 'Prior to issuing system credentials and granting system access, the entity registers and authorizes new internal and external users.', ARRAY['user_provisioning_logs', 'role_assignments'], true, 'implemented'),
('CC6.3', 'Authorization', 'Security', 'The entity authorizes, modifies, or removes access to data, software, functions, and other protected information assets based on roles, responsibilities, or the system design and changes.', ARRAY['role_changes', 'access_reviews'], true, 'implemented'),
('CC6.6', 'Encryption', 'Security', 'The entity implements logical access security measures to protect against threats from sources outside its system boundaries.', ARRAY['encryption_status', 'tls_configuration'], true, 'implemented'),
('CC6.7', 'Access Removal', 'Security', 'The entity restricts the transmission, movement, and removal of information to authorized internal and external users and processes.', ARRAY['deprovisioning_logs'], true, 'implemented'),
('CC7.1', 'Security Monitoring', 'Security', 'To meet its objectives, the entity uses detection and monitoring procedures to identify anomalies.', ARRAY['monitoring_logs', 'alert_configurations'], true, 'implemented'),
('CC7.2', 'Incident Response', 'Security', 'The entity monitors system components and the operation of those components for anomalies that are indicative of malicious acts, natural disasters, and errors.', ARRAY['incident_logs', 'response_procedures'], true, 'implemented'),
('CC7.3', 'Incident Evaluation', 'Security', 'The entity evaluates security events to determine whether they could or have resulted in a failure of the entity to meet its objectives.', ARRAY['security_event_analysis'], true, 'implemented'),
('CC7.4', 'Incident Communication', 'Security', 'The entity responds to identified security incidents by executing a defined incident response program.', ARRAY['incident_reports', 'stakeholder_notifications'], false, 'implemented'),

-- Availability Controls
('A1.1', 'System Availability', 'Availability', 'The entity maintains, monitors, and evaluates current processing capacity and use of system components.', ARRAY['uptime_reports', 'performance_metrics'], true, 'implemented'),
('A1.2', 'System Recovery', 'Availability', 'The entity authorizes, designs, develops or acquires, implements, operates, approves, maintains, and monitors environmental protections.', ARRAY['backup_logs', 'recovery_tests'], false, 'in_progress'),

-- Processing Integrity Controls  
('PI1.1', 'Data Processing', 'Processing Integrity', 'The entity obtains or generates, uses, and communicates relevant, quality information regarding the objectives related to processing.', ARRAY['data_validation_logs', 'error_handling'], true, 'implemented'),
('PI1.2', 'Data Quality', 'Processing Integrity', 'The entity implements policies and procedures over system inputs, including controls over completeness and accuracy.', ARRAY['input_validation', 'data_quality_checks'], true, 'implemented'),

-- Confidentiality Controls
('C1.1', 'Data Classification', 'Confidentiality', 'The entity identifies and maintains confidential information to meet the entitys objectives related to confidentiality.', ARRAY['data_classification_policy', 'confidential_data_inventory'], false, 'implemented'),
('C1.2', 'Data Disposal', 'Confidentiality', 'The entity disposes of confidential information to meet the entitys objectives related to confidentiality.', ARRAY['data_disposal_logs', 'secure_deletion_procedures'], false, 'implemented'),

-- Privacy Controls
('P1.1', 'Privacy Notice', 'Privacy', 'The entity provides notice to data subjects about its privacy practices.', ARRAY['privacy_policy', 'user_consent_records'], false, 'implemented'),
('P2.1', 'Privacy Consent', 'Privacy', 'The entity communicates choices available regarding the collection, use, retention, disclosure, and disposal of personal information.', ARRAY['consent_logs', 'opt_out_mechanisms'], false, 'implemented'),
('P3.1', 'Data Collection', 'Privacy', 'The entity collects personal information only for the purposes identified in the notice.', ARRAY['data_collection_logs', 'purpose_limitation'], true, 'implemented'),
('P4.1', 'Data Access', 'Privacy', 'The entity grants identified and authenticated data subjects the ability to access their stored personal information.', ARRAY['access_request_logs', 'data_export_logs'], false, 'implemented'),
('P5.1', 'Data Deletion', 'Privacy', 'The entity provides data subjects with the ability to request deletion of their personal information.', ARRAY['deletion_request_logs', 'data_removal_verification'], false, 'implemented')
ON CONFLICT (control_id) DO NOTHING;

-- Trigger to update updated_at
CREATE TRIGGER update_soc2_controls_updated_at
  BEFORE UPDATE ON public.soc2_controls
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
