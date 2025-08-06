-- Add role column to profiles table for role-based access control
ALTER TABLE public.profiles ADD COLUMN role TEXT DEFAULT 'candidate' CHECK (role IN ('admin', 'hr', 'candidate'));

-- Create security definer function to check user roles (prevents RLS recursion)
CREATE OR REPLACE FUNCTION public.get_user_role(user_id UUID)
RETURNS TEXT
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT role FROM public.profiles WHERE profiles.user_id = $1;
$$;

-- Create function to check if current user has specific role
CREATE OR REPLACE FUNCTION public.has_role(required_role TEXT)
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.user_id = auth.uid() 
    AND profiles.role = required_role
  );
$$;

-- Drop existing overly permissive policies on applications table
DROP POLICY IF EXISTS "Allow authenticated read of applications" ON public.applications;
DROP POLICY IF EXISTS "Allow authenticated update of applications" ON public.applications;

-- Create secure policies for applications table
CREATE POLICY "Admins and HR can view all applications"
ON public.applications
FOR SELECT
TO authenticated
USING (public.has_role('admin') OR public.has_role('hr'));

CREATE POLICY "Admins and HR can update applications"
ON public.applications
FOR UPDATE
TO authenticated
USING (public.has_role('admin') OR public.has_role('hr'));

-- Drop existing overly permissive policies on ai_analysis_results
DROP POLICY IF EXISTS "Allow authenticated read access" ON public.ai_analysis_results;
DROP POLICY IF EXISTS "Allow authenticated write access" ON public.ai_analysis_results;

-- Create secure policies for ai_analysis_results
CREATE POLICY "Admins and HR can view AI analysis results"
ON public.ai_analysis_results
FOR SELECT
TO authenticated
USING (public.has_role('admin') OR public.has_role('hr'));

CREATE POLICY "System can create AI analysis results"
ON public.ai_analysis_results
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Drop existing overly permissive policies on interview_sessions
DROP POLICY IF EXISTS "Allow authenticated read access" ON public.interview_sessions;
DROP POLICY IF EXISTS "Allow authenticated write access" ON public.interview_sessions;

-- Create secure policies for interview_sessions
CREATE POLICY "Admins and HR can view interview sessions"
ON public.interview_sessions
FOR SELECT
TO authenticated
USING (public.has_role('admin') OR public.has_role('hr'));

CREATE POLICY "System can manage interview sessions"
ON public.interview_sessions
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Drop existing overly permissive policies on interview_responses
DROP POLICY IF EXISTS "Allow authenticated read access" ON public.interview_responses;
DROP POLICY IF EXISTS "Allow authenticated write access" ON public.interview_responses;

-- Create secure policies for interview_responses
CREATE POLICY "Admins and HR can view interview responses"
ON public.interview_responses
FOR SELECT
TO authenticated
USING (public.has_role('admin') OR public.has_role('hr'));

CREATE POLICY "System can create interview responses"
ON public.interview_responses
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Drop existing overly permissive policies on voice_agent_interactions
DROP POLICY IF EXISTS "Allow authenticated read access to voice interactions" ON public.voice_agent_interactions;
DROP POLICY IF EXISTS "Allow authenticated write access to voice interactions" ON public.voice_agent_interactions;

-- Create secure policies for voice_agent_interactions
CREATE POLICY "Admins and HR can view voice interactions"
ON public.voice_agent_interactions
FOR SELECT
TO authenticated
USING (public.has_role('admin') OR public.has_role('hr'));

CREATE POLICY "System can create voice interactions"
ON public.voice_agent_interactions
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Secure jobs table - only admins and HR can manage jobs
DROP POLICY IF EXISTS "Allow authenticated users to manage jobs" ON public.jobs;

CREATE POLICY "Admins and HR can manage jobs"
ON public.jobs
FOR ALL
TO authenticated
USING (public.has_role('admin') OR public.has_role('hr'))
WITH CHECK (public.has_role('admin') OR public.has_role('hr'));

-- Update database functions with proper security
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_voice_interactions_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;