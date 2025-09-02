-- 1) Remove overly permissive jobs policy and keep only active jobs for public
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'jobs' AND policyname = 'Public users can view all jobs'
  ) THEN
    EXECUTE 'DROP POLICY "Public users can view all jobs" ON public.jobs';
  END IF;
END
$$;

-- 2) Add admin/HR visibility for company_profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'company_profiles' AND policyname = 'Admins and HR can view all company profiles'
  ) THEN
    EXECUTE $$
      CREATE POLICY "Admins and HR can view all company profiles"
      ON public.company_profiles
      FOR SELECT
      USING (public.current_user_has_admin_role() OR public.has_role('hr'));
    $$;
  END IF;
END
$$;

-- 3) Allow admins to manage ai_settings (insert/update)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'ai_settings' AND policyname = 'Admins can manage ai_settings'
  ) THEN
    EXECUTE $$
      CREATE POLICY "Admins can manage ai_settings"
      ON public.ai_settings
      FOR ALL
      USING (public.current_user_has_admin_role())
      WITH CHECK (public.current_user_has_admin_role());
    $$;
  END IF;
END
$$;

-- 4) Tighten "System can ..." policies to service role for sensitive tables
-- Helper: function to check JWT role is service_role
-- Note: using direct condition in policies; no new function required

-- api_access_logs (INSERT)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'api_access_logs' AND policyname = 'System can create API access logs'
  ) THEN
    EXECUTE 'DROP POLICY "System can create API access logs" ON public.api_access_logs';
  END IF;
  EXECUTE $$
    CREATE POLICY "System can create API access logs"
    ON public.api_access_logs
    FOR INSERT
    WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');
  $$;
END
$$;

-- company_profile_access_log (INSERT)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'company_profile_access_log' AND policyname = 'System can create company profile access logs'
  ) THEN
    EXECUTE 'DROP POLICY "System can create company profile access logs" ON public.company_profile_access_log';
  END IF;
  EXECUTE $$
    CREATE POLICY "System can create company profile access logs"
    ON public.company_profile_access_log
    FOR INSERT
    WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');
  $$;
END
$$;

-- anonymous_users (INSERT/UPDATE)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'anonymous_users' AND policyname = 'System can create anonymous users'
  ) THEN
    EXECUTE 'DROP POLICY "System can create anonymous users" ON public.anonymous_users';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'anonymous_users' AND policyname = 'System can update anonymous users'
  ) THEN
    EXECUTE 'DROP POLICY "System can update anonymous users" ON public.anonymous_users';
  END IF;
  EXECUTE $$
    CREATE POLICY "System can create anonymous users"
    ON public.anonymous_users
    FOR INSERT
    WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');
  $$;
  EXECUTE $$
    CREATE POLICY "System can update anonymous users"
    ON public.anonymous_users
    FOR UPDATE
    USING ((auth.jwt() ->> 'role') = 'service_role');
  $$;
END
$$;

-- anonymous_profiles (INSERT/UPDATE)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'anonymous_profiles' AND policyname = 'System can create anonymous profiles'
  ) THEN
    EXECUTE 'DROP POLICY "System can create anonymous profiles" ON public.anonymous_profiles';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'anonymous_profiles' AND policyname = 'System can update anonymous profiles'
  ) THEN
    EXECUTE 'DROP POLICY "System can update anonymous profiles" ON public.anonymous_profiles';
  END IF;
  EXECUTE $$
    CREATE POLICY "System can create anonymous profiles"
    ON public.anonymous_profiles
    FOR INSERT
    WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');
  $$;
  EXECUTE $$
    CREATE POLICY "System can update anonymous profiles"
    ON public.anonymous_profiles
    FOR UPDATE
    USING ((auth.jwt() ->> 'role') = 'service_role');
  $$;
END
$$;

-- analytics_events (INSERT)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'analytics_events' AND policyname = 'System can create analytics events'
  ) THEN
    EXECUTE 'DROP POLICY "System can create analytics events" ON public.analytics_events';
  END IF;
  EXECUTE $$
    CREATE POLICY "System can create analytics events"
    ON public.analytics_events
    FOR INSERT
    WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');
  $$;
END
$$;

-- conversation_transcripts (INSERT/UPDATE)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'conversation_transcripts' AND policyname = 'System can create transcripts'
  ) THEN
    EXECUTE 'DROP POLICY "System can create transcripts" ON public.conversation_transcripts';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'conversation_transcripts' AND policyname = 'System can update transcripts'
  ) THEN
    EXECUTE 'DROP POLICY "System can update transcripts" ON public.conversation_transcripts';
  END IF;
  EXECUTE $$
    CREATE POLICY "System can create transcripts"
    ON public.conversation_transcripts
    FOR INSERT
    WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');
  $$;
  EXECUTE $$
    CREATE POLICY "System can update transcripts"
    ON public.conversation_transcripts
    FOR UPDATE
    USING ((auth.jwt() ->> 'role') = 'service_role');
  $$;
END
$$;

-- ai_analysis_results (INSERT)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'ai_analysis_results' AND policyname = 'System can create AI analysis results'
  ) THEN
    EXECUTE 'DROP POLICY "System can create AI analysis results" ON public.ai_analysis_results';
  END IF;
  EXECUTE $$
    CREATE POLICY "System can create AI analysis results"
    ON public.ai_analysis_results
    FOR INSERT
    WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');
  $$;
END
$$;

-- interview_responses (INSERT)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'interview_responses' AND policyname = 'System can create interview responses'
  ) THEN
    EXECUTE 'DROP POLICY "System can create interview responses" ON public.interview_responses';
  END IF;
  EXECUTE $$
    CREATE POLICY "System can create interview responses"
    ON public.interview_responses
    FOR INSERT
    WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');
  $$;
END
$$;

-- partnership_chat_responses (INSERT/UPDATE)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'partnership_chat_responses' AND policyname = 'System can create partnership chat responses'
  ) THEN
    EXECUTE 'DROP POLICY "System can create partnership chat responses" ON public.partnership_chat_responses';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'partnership_chat_responses' AND policyname = 'System can insert partnership chat responses'
  ) THEN
    EXECUTE 'DROP POLICY "System can insert partnership chat responses" ON public.partnership_chat_responses';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'partnership_chat_responses' AND policyname = 'System can update partnership chat responses'
  ) THEN
    EXECUTE 'DROP POLICY "System can update partnership chat responses" ON public.partnership_chat_responses';
  END IF;
  EXECUTE $$
    CREATE POLICY "System can insert partnership chat responses"
    ON public.partnership_chat_responses
    FOR INSERT
    WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');
  $$;
  EXECUTE $$
    CREATE POLICY "System can update partnership chat responses"
    ON public.partnership_chat_responses
    FOR UPDATE
    USING ((auth.jwt() ->> 'role') = 'service_role');
  $$;
END
$$;

-- 5) Enhance secure public company profiles function with rate limiting and per-record logging
-- Drop existing variants to avoid duplicates
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'get_public_company_profiles_secure' AND p.pronargs = 2
  ) THEN
    EXECUTE 'DROP FUNCTION public.get_public_company_profiles_secure(integer, integer)';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'get_public_company_profiles_secure' AND p.pronargs = 3
  ) THEN
    EXECUTE 'DROP FUNCTION public.get_public_company_profiles_secure(integer, integer, inet)';
  END IF;
END
$$;

CREATE OR REPLACE FUNCTION public.get_public_company_profiles_secure(
  p_limit integer DEFAULT 20,
  p_offset integer DEFAULT 0,
  p_ip_address inet DEFAULT NULL::inet
)
RETURNS TABLE(
  id uuid,
  company_name text,
  description text,
  industry text,
  location text,
  website text,
  logo_url text,
  company_size text,
  founded_year integer,
  culture_description text,
  benefits text[],
  created_at timestamp with time zone,
  updated_at timestamp with time zone
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_ip inet;
  v_user_agent text;
BEGIN
  -- Determine client IP and user agent
  v_ip := COALESCE(p_ip_address,
    NULLIF(current_setting('request.headers', true)::json->>'x-forwarded-for', '')::inet,
    NULLIF(current_setting('request.headers', true)::json->>'x-real-ip', '')::inet,
    '127.0.0.1'::inet
  );

  v_user_agent := COALESCE(
    NULLIF(current_setting('request.headers', true)::json->>'user-agent', ''),
    'unknown'
  );

  -- Rate limiting check
  IF NOT public.check_public_api_rate_limit(v_ip, 'company_profiles_public', 50, 60) THEN
    RAISE EXCEPTION 'Rate limit exceeded for company profiles access';
  END IF;

  RETURN QUERY
  WITH selected AS (
    SELECT 
      cp.id,
      cp.company_name,
      cp.description,
      cp.industry,
      cp.location,
      cp.website,
      cp.logo_url,
      cp.company_size,
      cp.founded_year,
      cp.culture_description,
      cp.benefits,
      cp.created_at,
      cp.updated_at
    FROM public.company_profiles_public cp
    ORDER BY cp.created_at DESC
    LIMIT LEAST(p_limit, 50)
    OFFSET p_offset
  ), logged AS (
    INSERT INTO public.company_profile_access_log (
      company_profile_id,
      accessor_user_id,
      access_type,
      ip_address,
      user_agent,
      accessed_fields
    )
    SELECT 
      s.id,
      auth.uid(),
      CASE WHEN auth.uid() IS NOT NULL THEN 'authenticated_public_view' ELSE 'anonymous_public_view' END,
      v_ip,
      v_user_agent,
      ARRAY['public_fields_only']
    FROM selected s
    RETURNING 1
  )
  SELECT * FROM selected;
END;
$$;

-- 6) Attach updated_at triggers to key tables
DO $$
BEGIN
  -- company_profiles
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgrelid = 'public.company_profiles'::regclass AND tgname = 'trg_company_profiles_updated_at'
  ) THEN
    EXECUTE 'CREATE TRIGGER trg_company_profiles_updated_at BEFORE UPDATE ON public.company_profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column()';
  END IF;

  -- jobs
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgrelid = 'public.jobs'::regclass AND tgname = 'trg_jobs_updated_at'
  ) THEN
    EXECUTE 'CREATE TRIGGER trg_jobs_updated_at BEFORE UPDATE ON public.jobs FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column()';
  END IF;

  -- ai_settings
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgrelid = 'public.ai_settings'::regclass AND tgname = 'trg_ai_settings_updated_at'
  ) THEN
    EXECUTE 'CREATE TRIGGER trg_ai_settings_updated_at BEFORE UPDATE ON public.ai_settings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column()';
  END IF;

  -- interviews
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgrelid = 'public.interviews'::regclass AND tgname = 'trg_interviews_updated_at'
  ) THEN
    EXECUTE 'CREATE TRIGGER trg_interviews_updated_at BEFORE UPDATE ON public.interviews FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column()';
  END IF;

  -- interview_sessions
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgrelid = 'public.interview_sessions'::regclass AND tgname = 'trg_interview_sessions_updated_at'
  ) THEN
    EXECUTE 'CREATE TRIGGER trg_interview_sessions_updated_at BEFORE UPDATE ON public.interview_sessions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column()';
  END IF;

  -- integrations
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgrelid = 'public.integrations'::regclass AND tgname = 'trg_integrations_updated_at'
  ) THEN
    EXECUTE 'CREATE TRIGGER trg_integrations_updated_at BEFORE UPDATE ON public.integrations FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column()';
  END IF;

  -- accessibility_accommodations
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgrelid = 'public.accessibility_accommodations'::regclass AND tgname = 'trg_accessibility_accommodations_updated_at'
  ) THEN
    EXECUTE 'CREATE TRIGGER trg_accessibility_accommodations_updated_at BEFORE UPDATE ON public.accessibility_accommodations FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column()';
  END IF;

  -- conversation_transcripts
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgrelid = 'public.conversation_transcripts'::regclass AND tgname = 'trg_conversation_transcripts_updated_at'
  ) THEN
    EXECUTE 'CREATE TRIGGER trg_conversation_transcripts_updated_at BEFORE UPDATE ON public.conversation_transcripts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column()';
  END IF;
END
$$;