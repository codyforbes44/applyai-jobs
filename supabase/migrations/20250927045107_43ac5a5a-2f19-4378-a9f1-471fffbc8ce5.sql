-- Add missing RLS policies for production readiness

-- Ensure proper RLS for production - Admin access to applications  
DROP POLICY IF EXISTS "Admins can view all applications" ON public.applications;
CREATE POLICY "Admins can view all applications" 
ON public.applications 
FOR SELECT 
USING (current_user_has_admin_role() OR has_role('hr'::text));

-- Add system policy for AI analysis
DROP POLICY IF EXISTS "System can update applications with AI analysis" ON public.applications;
CREATE POLICY "System can update applications with AI analysis" 
ON public.applications 
FOR UPDATE 
USING ((auth.jwt() ->> 'role'::text) = 'service_role'::text);

-- Ensure transcript policies work for all user types
DROP POLICY IF EXISTS "Admins can view all transcripts" ON public.conversation_transcripts;
CREATE POLICY "Admins can view all transcripts" 
ON public.conversation_transcripts 
FOR SELECT 
USING (current_user_has_admin_role());

-- Add policy for anonymous profile viewing
DROP POLICY IF EXISTS "Admins can view anonymous profiles" ON public.anonymous_profiles;
CREATE POLICY "Admins can view anonymous profiles" 
ON public.anonymous_profiles 
FOR SELECT 
USING (current_user_has_admin_role());

-- Add production-ready analytics table if missing
CREATE TABLE IF NOT EXISTS public.platform_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  metric_name text NOT NULL,
  metric_value numeric NOT NULL,
  metric_type text NOT NULL DEFAULT 'counter',
  dimensions jsonb DEFAULT '{}',
  timestamp timestamp with time zone DEFAULT now(),
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS for analytics
ALTER TABLE public.platform_analytics ENABLE ROW LEVEL SECURITY;

-- Create analytics policy
DROP POLICY IF EXISTS "Admins can manage platform analytics" ON public.platform_analytics;
CREATE POLICY "Admins can manage platform analytics" 
ON public.platform_analytics 
FOR ALL 
USING (current_user_has_admin_role())
WITH CHECK (current_user_has_admin_role());

DROP POLICY IF EXISTS "Service role can insert platform analytics" ON public.platform_analytics;
CREATE POLICY "Service role can insert platform analytics" 
ON public.platform_analytics 
FOR INSERT 
WITH CHECK ((auth.jwt() ->> 'role'::text) = 'service_role'::text);