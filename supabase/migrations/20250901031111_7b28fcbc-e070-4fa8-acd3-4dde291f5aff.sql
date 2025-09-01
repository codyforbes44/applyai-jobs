
-- SECURITY REMEDIATION: Tighten RLS across key tables

-- 1) PROFILES: users manage ONLY their own profiles; admins can manage all
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile"
  ON public.profiles
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can manage all profiles"
  ON public.profiles
  FOR ALL
  USING (current_user_has_admin_role())
  WITH CHECK (current_user_has_admin_role());


-- 2) APPLICATIONS: keep PII locked down; only Admin/HR can read/manage
-- (INSERT policy with validation already exists; keep it)
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin and HR can view applications"
  ON public.applications
  FOR SELECT
  USING (current_user_has_admin_role() OR has_role('hr'));

CREATE POLICY "Admin and HR can update applications"
  ON public.applications
  FOR UPDATE
  USING (current_user_has_admin_role() OR has_role('hr'))
  WITH CHECK (current_user_has_admin_role() OR has_role('hr'));

CREATE POLICY "Admins can delete applications"
  ON public.applications
  FOR DELETE
  USING (current_user_has_admin_role());


-- 3) EMPLOYER LEADS: restrict to Admin/HR; public can only submit (existing INSERT policy)
ALTER TABLE public.employer_leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin and HR can view employer leads"
  ON public.employer_leads
  FOR SELECT
  USING (current_user_has_admin_role() OR has_role('hr'));

CREATE POLICY "Admin and HR can update employer leads"
  ON public.employer_leads
  FOR UPDATE
  USING (current_user_has_admin_role() OR has_role('hr'))
  WITH CHECK (current_user_has_admin_role() OR has_role('hr'));

CREATE POLICY "Admins can delete employer leads"
  ON public.employer_leads
  FOR DELETE
  USING (current_user_has_admin_role());


-- 4) USER ROLES: users can read their own roles; admins can manage all
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own roles"
  ON public.user_roles
  FOR SELECT
  USING (auth.uid() = user_id OR current_user_has_admin_role());

CREATE POLICY "Admins can manage user roles"
  ON public.user_roles
  FOR ALL
  USING (current_user_has_admin_role())
  WITH CHECK (current_user_has_admin_role());


-- 5) SECURITY EVENTS: allow authenticated users to INSERT logs; only admins can read
ALTER TABLE public.security_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can insert security events"
  ON public.security_events
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admins can view security events"
  ON public.security_events
  FOR SELECT
  USING (current_user_has_admin_role());


-- 6) AI ANALYSIS RESULTS/SESSIONS visibility for admins (keep system inserts intact)
-- ai_analysis_results: INSERT already allowed for system; allow admin SELECT
ALTER TABLE public.ai_analysis_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view AI analysis results"
  ON public.ai_analysis_results
  FOR SELECT
  USING (current_user_has_admin_role());

-- ai_analysis_sessions already has users manage their own + admins SELECT;
-- ensure RLS is enabled (idempotent)
ALTER TABLE public.ai_analysis_sessions ENABLE ROW LEVEL SECURITY;


-- 7) PARTNERSHIP CHAT RESPONSES visibility already scoped to owner;
-- ensure RLS is enabled (idempotent)
ALTER TABLE public.partnership_chat_responses ENABLE ROW LEVEL SECURITY;


-- 8) COMPANY PROFILES: ensure RLS on private table; keep public view for anonymous
ALTER TABLE public.company_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own company profile"
  ON public.company_profiles
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own company profile"
  ON public.company_profiles
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert their own company profile"
  ON public.company_profiles
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can manage all company profiles"
  ON public.company_profiles
  FOR ALL
  USING (current_user_has_admin_role())
  WITH CHECK (current_user_has_admin_role());
