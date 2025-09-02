-- Drop existing policy first
DROP POLICY IF EXISTS "Admins and HR can view all company profiles" ON public.company_profiles;

-- 2) Add admin/HR visibility for company_profiles
CREATE POLICY "Admins and HR can view all company profiles"
ON public.company_profiles
FOR SELECT
USING (public.current_user_has_admin_role() OR public.has_role('hr'));

-- 3) Allow admins to manage ai_settings (insert/update)
DROP POLICY IF EXISTS "Admins can manage ai_settings" ON public.ai_settings;
CREATE POLICY "Admins can manage ai_settings"
ON public.ai_settings
FOR ALL
USING (public.current_user_has_admin_role())
WITH CHECK (public.current_user_has_admin_role());

-- 5) Enhance secure public company profiles function with rate limiting and per-record logging
DROP FUNCTION IF EXISTS public.get_public_company_profiles_secure(integer, integer);
DROP FUNCTION IF EXISTS public.get_public_company_profiles_secure(integer, integer, inet);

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
DROP TRIGGER IF EXISTS trg_company_profiles_updated_at ON public.company_profiles;
CREATE TRIGGER trg_company_profiles_updated_at 
BEFORE UPDATE ON public.company_profiles 
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trg_jobs_updated_at ON public.jobs;
CREATE TRIGGER trg_jobs_updated_at 
BEFORE UPDATE ON public.jobs 
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trg_ai_settings_updated_at ON public.ai_settings;
CREATE TRIGGER trg_ai_settings_updated_at 
BEFORE UPDATE ON public.ai_settings 
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trg_interviews_updated_at ON public.interviews;
CREATE TRIGGER trg_interviews_updated_at 
BEFORE UPDATE ON public.interviews 
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trg_interview_sessions_updated_at ON public.interview_sessions;
CREATE TRIGGER trg_interview_sessions_updated_at 
BEFORE UPDATE ON public.interview_sessions 
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trg_integrations_updated_at ON public.integrations;
CREATE TRIGGER trg_integrations_updated_at 
BEFORE UPDATE ON public.integrations 
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trg_conversation_transcripts_updated_at ON public.conversation_transcripts;
CREATE TRIGGER trg_conversation_transcripts_updated_at 
BEFORE UPDATE ON public.conversation_transcripts 
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();