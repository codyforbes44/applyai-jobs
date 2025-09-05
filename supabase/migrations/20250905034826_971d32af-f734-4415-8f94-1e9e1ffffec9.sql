-- CRITICAL SECURITY FIX: Lock down system tables to prevent abuse
-- Replace overly permissive INSERT policies (with_check = true) with service_role-only policies

-- 1. security_events table
DROP POLICY IF EXISTS "System can create security events" ON public.security_events;
CREATE POLICY "Service role can create security events"
ON public.security_events
FOR INSERT
WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');

-- 2. error_logs table  
DROP POLICY IF EXISTS "System can create error logs" ON public.error_logs;
CREATE POLICY "Service role can create error logs"
ON public.error_logs
FOR INSERT
WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');

-- 3. candidate_interaction_history table
DROP POLICY IF EXISTS "System can create interaction history" ON public.candidate_interaction_history;
CREATE POLICY "Service role can create interaction history"
ON public.candidate_interaction_history
FOR INSERT
WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');

-- 4. embed_rate_limits table
DROP POLICY IF EXISTS "System can create embed rate limits" ON public.embed_rate_limits;
CREATE POLICY "Service role can create embed rate limits"
ON public.embed_rate_limits
FOR INSERT
WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');

-- 5. interview_sessions table
DROP POLICY IF EXISTS "System can create interview sessions" ON public.interview_sessions;
CREATE POLICY "Service role can create interview sessions"
ON public.interview_sessions
FOR INSERT
WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');

-- 6. job_recommendations table
DROP POLICY IF EXISTS "System can create recommendations" ON public.job_recommendations;
CREATE POLICY "Service role can create recommendations"
ON public.job_recommendations
FOR INSERT
WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');

-- 7. user_interactions table
DROP POLICY IF EXISTS "System can create interactions" ON public.user_interactions;
CREATE POLICY "Service role can create interactions"
ON public.user_interactions
FOR INSERT
WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');

-- 8. voice_agent_interactions table (clean up duplicate policies)
DROP POLICY IF EXISTS "System can create voice interactions" ON public.voice_agent_interactions;
DROP POLICY IF EXISTS "System can insert voice interactions" ON public.voice_agent_interactions;
CREATE POLICY "Service role can create voice interactions"
ON public.voice_agent_interactions
FOR INSERT
WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');

-- 9. performance_metrics table (if exists)
DROP POLICY IF EXISTS "System can create performance metrics" ON public.performance_metrics;
CREATE POLICY "Service role can create performance metrics"
ON public.performance_metrics
FOR INSERT
WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');