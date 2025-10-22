-- Create page_access_rules table
CREATE TABLE IF NOT EXISTS public.page_access_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_path TEXT NOT NULL,
  admin_section_id TEXT,
  required_roles app_role[] NOT NULL DEFAULT '{}',
  is_public BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  priority INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(page_path)
);

-- Create page_access_logs table
CREATE TABLE IF NOT EXISTS public.page_access_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  page_path TEXT NOT NULL,
  admin_section_id TEXT,
  access_granted BOOLEAN NOT NULL,
  user_roles TEXT[] NOT NULL DEFAULT '{}',
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.page_access_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_access_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for page_access_rules
CREATE POLICY "Admins can manage page access rules"
  ON public.page_access_rules
  FOR ALL
  USING (current_user_has_admin_role())
  WITH CHECK (current_user_has_admin_role());

CREATE POLICY "Authenticated users can read active page access rules"
  ON public.page_access_rules
  FOR SELECT
  USING (auth.role() = 'authenticated' AND is_active = true);

-- RLS Policies for page_access_logs
CREATE POLICY "Admins can read all page access logs"
  ON public.page_access_logs
  FOR SELECT
  USING (current_user_has_admin_role());

CREATE POLICY "System can create page access logs"
  ON public.page_access_logs
  FOR INSERT
  WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');

-- Create security definer function to check page access
CREATE OR REPLACE FUNCTION public.check_page_access(
  p_user_id UUID,
  p_page_path TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_roles app_role[];
  v_required_roles app_role[];
  v_is_public BOOLEAN;
  v_is_admin BOOLEAN;
BEGIN
  -- Check if user is admin (admins bypass all checks)
  SELECT has_role(p_user_id, 'admin'::app_role) INTO v_is_admin;
  IF v_is_admin THEN
    RETURN true;
  END IF;

  -- Get the access rule for this page (highest priority)
  SELECT required_roles, is_public
  INTO v_required_roles, v_is_public
  FROM public.page_access_rules
  WHERE page_path = p_page_path
    AND is_active = true
  ORDER BY priority DESC
  LIMIT 1;

  -- If no rule found, deny access by default
  IF NOT FOUND THEN
    RETURN false;
  END IF;

  -- If page is public, allow access
  IF v_is_public THEN
    RETURN true;
  END IF;

  -- Get user's roles
  SELECT ARRAY_AGG(role)
  INTO v_user_roles
  FROM public.user_roles
  WHERE user_id = p_user_id;

  -- If user has no roles, deny access
  IF v_user_roles IS NULL OR array_length(v_user_roles, 1) IS NULL THEN
    RETURN false;
  END IF;

  -- Check if user has any of the required roles
  RETURN v_user_roles && v_required_roles;
END;
$$;

-- Create trigger for updated_at
CREATE TRIGGER update_page_access_rules_updated_at
  BEFORE UPDATE ON public.page_access_rules
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Seed default page access rules
INSERT INTO public.page_access_rules (page_path, admin_section_id, required_roles, priority) VALUES
  -- Admin pages
  ('/admin', NULL, ARRAY['admin'::app_role, 'hr'::app_role], 100),
  
  -- Core AI section
  ('/admin/ai-settings', 'ai-settings', ARRAY['admin'::app_role], 90),
  ('/admin/ai-access', 'ai-access', ARRAY['admin'::app_role], 90),
  ('/admin/advanced', 'advanced', ARRAY['admin'::app_role], 90),
  
  -- User & Analytics section
  ('/admin/users', 'users', ARRAY['admin'::app_role, 'hr'::app_role], 80),
  ('/admin/analytics', 'analytics', ARRAY['admin'::app_role, 'hr'::app_role], 80),
  
  -- Job Management section
  ('/admin/jobs', 'jobs', ARRAY['admin'::app_role, 'hr'::app_role], 80),
  ('/admin/interviews', 'interviews', ARRAY['admin'::app_role, 'hr'::app_role], 80),
  ('/admin/applications', 'applications', ARRAY['admin'::app_role, 'hr'::app_role], 80),
  ('/admin/taxonomy', 'taxonomy', ARRAY['admin'::app_role], 80),
  
  -- Specialized Tools section
  ('/admin/accessibility', 'accessibility', ARRAY['admin'::app_role, 'hr'::app_role], 70),
  ('/admin/cybersecurity', 'cybersecurity', ARRAY['admin'::app_role], 70),
  ('/admin/zapier', 'zapier', ARRAY['admin'::app_role], 70),
  ('/admin/partnership', 'partnership', ARRAY['admin'::app_role, 'hr'::app_role], 70),
  
  -- Security & Compliance section
  ('/admin/security', 'security', ARRAY['admin'::app_role], 100),
  ('/admin/soc2', 'soc2', ARRAY['admin'::app_role], 100),
  ('/admin/page-access', 'page-access', ARRAY['admin'::app_role], 100),
  
  -- System & Integrations section
  ('/admin/sigint', 'sigint', ARRAY['admin'::app_role], 90),
  ('/admin/production', 'production', ARRAY['admin'::app_role], 80)
ON CONFLICT (page_path) DO NOTHING;

-- Create index for performance
CREATE INDEX idx_page_access_rules_path ON public.page_access_rules(page_path) WHERE is_active = true;
CREATE INDEX idx_page_access_logs_user_id ON public.page_access_logs(user_id);
CREATE INDEX idx_page_access_logs_created_at ON public.page_access_logs(created_at DESC);