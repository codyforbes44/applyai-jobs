-- Create employer_leads table for secure lead storage
CREATE TABLE public.employer_leads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  company TEXT NOT NULL,
  needs TEXT NOT NULL,
  consent BOOLEAN NOT NULL DEFAULT false,
  ip_address INET,
  user_agent TEXT,
  submitted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add index for performance
CREATE INDEX idx_employer_leads_submitted_at ON public.employer_leads(submitted_at);
CREATE INDEX idx_employer_leads_email ON public.employer_leads(email);

-- Enable RLS
ALTER TABLE public.employer_leads ENABLE ROW LEVEL SECURITY;

-- Create policy for admin access only (using role check)
CREATE POLICY "Only admins can view employer leads" 
ON public.employer_leads 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.user_id = auth.uid() 
    AND profiles.role = 'admin'
  )
);

-- Create interview_audit_log table for security monitoring
CREATE TABLE public.interview_audit_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  job_id UUID,
  candidate_email TEXT,
  ip_address INET,
  user_agent TEXT,
  request_type TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add indexes for performance
CREATE INDEX idx_interview_audit_log_created_at ON public.interview_audit_log(created_at);
CREATE INDEX idx_interview_audit_log_ip_address ON public.interview_audit_log(ip_address);

-- Enable RLS
ALTER TABLE public.interview_audit_log ENABLE ROW LEVEL SECURITY;

-- Create policy for admin access only
CREATE POLICY "Only admins can view interview audit logs" 
ON public.interview_audit_log 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.user_id = auth.uid() 
    AND profiles.role = 'admin'
  )
);

-- Add trigger for updated_at on employer_leads
CREATE TRIGGER update_employer_leads_updated_at
  BEFORE UPDATE ON public.employer_leads
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();