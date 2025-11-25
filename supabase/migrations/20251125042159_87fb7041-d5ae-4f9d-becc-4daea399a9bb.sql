-- Create ATS partner handoffs table for candidate data transfer after interview
CREATE TABLE IF NOT EXISTS public.ats_partner_handoffs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_id UUID NOT NULL REFERENCES public.interview_sessions(id) ON DELETE CASCADE,
  application_id UUID NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  candidate_data JSONB NOT NULL,
  interview_data JSONB NOT NULL,
  job_data JSONB NOT NULL,
  handoff_status TEXT NOT NULL DEFAULT 'pending' CHECK (handoff_status IN ('pending', 'sent', 'completed', 'failed')),
  partner_response JSONB,
  redirect_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  sent_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);

-- Enable RLS
ALTER TABLE public.ats_partner_handoffs ENABLE ROW LEVEL SECURITY;

-- Service role can manage all handoffs
CREATE POLICY "Service role can manage ATS handoffs"
  ON public.ats_partner_handoffs
  FOR ALL
  USING ((auth.jwt() ->> 'role'::text) = 'service_role'::text)
  WITH CHECK ((auth.jwt() ->> 'role'::text) = 'service_role'::text);

-- Admins and HR can view handoffs
CREATE POLICY "Admins and HR can view ATS handoffs"
  ON public.ats_partner_handoffs
  FOR SELECT
  USING (current_user_has_admin_role() OR has_role('hr'::text));

-- Create indexes for performance
CREATE INDEX idx_ats_handoffs_interview_id ON public.ats_partner_handoffs(interview_id);
CREATE INDEX idx_ats_handoffs_application_id ON public.ats_partner_handoffs(application_id);
CREATE INDEX idx_ats_handoffs_job_id ON public.ats_partner_handoffs(job_id);
CREATE INDEX idx_ats_handoffs_status ON public.ats_partner_handoffs(handoff_status);
CREATE INDEX idx_ats_handoffs_created_at ON public.ats_partner_handoffs(created_at DESC);

-- Create trigger for updated_at
CREATE TRIGGER update_ats_partner_handoffs_updated_at
  BEFORE UPDATE ON public.ats_partner_handoffs
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

COMMENT ON TABLE public.ats_partner_handoffs IS 'Tracks candidate data handoffs to ATS partner system after interview completion. Partner handles resume collection and ATS integration.';
COMMENT ON COLUMN public.ats_partner_handoffs.candidate_data IS 'Candidate information: name, email, phone, applied_at';
COMMENT ON COLUMN public.ats_partner_handoffs.interview_data IS 'Interview results: status, score, feedback, completed_at, duration';
COMMENT ON COLUMN public.ats_partner_handoffs.job_data IS 'Job information: title, company for partner reference';
COMMENT ON COLUMN public.ats_partner_handoffs.redirect_url IS 'Partner URL where candidate will complete resume upload and ATS integration';