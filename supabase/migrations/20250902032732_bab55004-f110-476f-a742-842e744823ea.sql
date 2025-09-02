-- 1) Remove overly permissive jobs policy and keep only active jobs for public
DROP POLICY IF EXISTS "Public users can view all jobs" ON public.jobs;

-- 2) Add admin/HR visibility for company_profiles
CREATE POLICY "Admins and HR can view all company profiles"
ON public.company_profiles
FOR SELECT
USING (public.current_user_has_admin_role() OR public.has_role('hr'));

-- 3) Allow admins to manage ai_settings (insert/update)
CREATE POLICY "Admins can manage ai_settings"
ON public.ai_settings
FOR ALL
USING (public.current_user_has_admin_role())
WITH CHECK (public.current_user_has_admin_role());

-- 4) Tighten "System can ..." policies to service role for sensitive tables

-- api_access_logs (INSERT)
DROP POLICY IF EXISTS "System can create API access logs" ON public.api_access_logs;
CREATE POLICY "System can create API access logs"
ON public.api_access_logs
FOR INSERT
WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');

-- company_profile_access_log (INSERT)
DROP POLICY IF EXISTS "System can create company profile access logs" ON public.company_profile_access_log;
CREATE POLICY "System can create company profile access logs"
ON public.company_profile_access_log
FOR INSERT
WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');

-- anonymous_users (INSERT/UPDATE)
DROP POLICY IF EXISTS "System can create anonymous users" ON public.anonymous_users;
DROP POLICY IF EXISTS "System can update anonymous users" ON public.anonymous_users;
CREATE POLICY "System can create anonymous users"
ON public.anonymous_users
FOR INSERT
WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');
CREATE POLICY "System can update anonymous users"
ON public.anonymous_users
FOR UPDATE
USING ((auth.jwt() ->> 'role') = 'service_role');

-- anonymous_profiles (INSERT/UPDATE)
DROP POLICY IF EXISTS "System can create anonymous profiles" ON public.anonymous_profiles;
DROP POLICY IF EXISTS "System can update anonymous profiles" ON public.anonymous_profiles;
CREATE POLICY "System can create anonymous profiles"
ON public.anonymous_profiles
FOR INSERT
WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');
CREATE POLICY "System can update anonymous profiles"
ON public.anonymous_profiles
FOR UPDATE
USING ((auth.jwt() ->> 'role') = 'service_role');

-- analytics_events (INSERT)
DROP POLICY IF EXISTS "System can create analytics events" ON public.analytics_events;
CREATE POLICY "System can create analytics events"
ON public.analytics_events
FOR INSERT
WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');

-- conversation_transcripts (INSERT/UPDATE)
DROP POLICY IF EXISTS "System can create transcripts" ON public.conversation_transcripts;
DROP POLICY IF EXISTS "System can update transcripts" ON public.conversation_transcripts;
CREATE POLICY "System can create transcripts"
ON public.conversation_transcripts
FOR INSERT
WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');
CREATE POLICY "System can update transcripts"
ON public.conversation_transcripts
FOR UPDATE
USING ((auth.jwt() ->> 'role') = 'service_role');

-- ai_analysis_results (INSERT)
DROP POLICY IF EXISTS "System can create AI analysis results" ON public.ai_analysis_results;
CREATE POLICY "System can create AI analysis results"
ON public.ai_analysis_results
FOR INSERT
WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');

-- interview_responses (INSERT)
DROP POLICY IF EXISTS "System can create interview responses" ON public.interview_responses;
CREATE POLICY "System can create interview responses"
ON public.interview_responses
FOR INSERT
WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');

-- partnership_chat_responses (INSERT/UPDATE)
DROP POLICY IF EXISTS "System can create partnership chat responses" ON public.partnership_chat_responses;
DROP POLICY IF EXISTS "System can insert partnership chat responses" ON public.partnership_chat_responses;
DROP POLICY IF EXISTS "System can update partnership chat responses" ON public.partnership_chat_responses;
CREATE POLICY "System can insert partnership chat responses"
ON public.partnership_chat_responses
FOR INSERT
WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');
CREATE POLICY "System can update partnership chat responses"
ON public.partnership_chat_responses
FOR UPDATE
USING ((auth.jwt() ->> 'role') = 'service_role');