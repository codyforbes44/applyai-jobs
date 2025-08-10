-- Create AI assistant access management system

-- Add ai_assistant role to existing roles
ALTER TYPE app_role ADD VALUE IF NOT EXISTS 'ai_assistant';

-- Create API keys table for external access
CREATE TABLE public.api_keys (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  key_hash TEXT NOT NULL UNIQUE,
  key_prefix TEXT NOT NULL,
  permissions JSONB NOT NULL DEFAULT '[]'::jsonb,
  expires_at TIMESTAMP WITH TIME ZONE,
  last_used_at TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on api_keys
ALTER TABLE public.api_keys ENABLE ROW LEVEL SECURITY;

-- Create policies for API keys
CREATE POLICY "Users can view their own API keys"
ON public.api_keys
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Admins can create API keys"
ON public.api_keys
FOR INSERT
WITH CHECK (has_role('admin'::text));

CREATE POLICY "Admins can update API keys"
ON public.api_keys
FOR UPDATE
USING (has_role('admin'::text));

CREATE POLICY "Admins can delete API keys"
ON public.api_keys
FOR DELETE
USING (has_role('admin'::text));

-- Create API access logs table
CREATE TABLE public.api_access_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  api_key_id UUID REFERENCES public.api_keys(id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL,
  method TEXT NOT NULL,
  ip_address INET,
  user_agent TEXT,
  success BOOLEAN NOT NULL DEFAULT true,
  error_message TEXT,
  response_time_ms INTEGER,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on api_access_logs
ALTER TABLE public.api_access_logs ENABLE ROW LEVEL SECURITY;

-- Create policies for API access logs
CREATE POLICY "Admins can view API access logs"
ON public.api_access_logs
FOR SELECT
USING (has_role('admin'::text));

CREATE POLICY "System can create API access logs"
ON public.api_access_logs
FOR INSERT
WITH CHECK (true);

-- Create function to validate API key
CREATE OR REPLACE FUNCTION public.validate_api_key(p_api_key TEXT)
RETURNS TABLE(
  key_id UUID,
  user_id UUID,
  permissions JSONB,
  is_valid BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_key_prefix TEXT;
  v_key_hash TEXT;
  v_record RECORD;
BEGIN
  -- Extract prefix and hash from API key
  IF LENGTH(p_api_key) < 12 THEN
    RETURN QUERY SELECT NULL::UUID, NULL::UUID, NULL::JSONB, false;
    RETURN;
  END IF;
  
  v_key_prefix := SUBSTRING(p_api_key FROM 1 FOR 8);
  v_key_hash := ENCODE(DIGEST(p_api_key, 'sha256'), 'hex');
  
  -- Find matching API key
  SELECT ak.* INTO v_record
  FROM public.api_keys ak
  WHERE ak.key_prefix = v_key_prefix
    AND ak.key_hash = v_key_hash
    AND ak.is_active = true
    AND (ak.expires_at IS NULL OR ak.expires_at > now());
  
  IF FOUND THEN
    -- Update last used timestamp
    UPDATE public.api_keys
    SET last_used_at = now()
    WHERE id = v_record.id;
    
    RETURN QUERY SELECT 
      v_record.id,
      v_record.user_id,
      v_record.permissions,
      true;
  ELSE
    RETURN QUERY SELECT NULL::UUID, NULL::UUID, NULL::JSONB, false;
  END IF;
END;
$function$;

-- Create function to generate API key
CREATE OR REPLACE FUNCTION public.generate_api_key()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
DECLARE
  v_prefix TEXT;
  v_suffix TEXT;
  v_api_key TEXT;
BEGIN
  -- Generate 8-character prefix
  v_prefix := SUBSTRING(ENCODE(gen_random_bytes(6), 'base64') FROM 1 FOR 8);
  v_prefix := REPLACE(REPLACE(v_prefix, '+', ''), '/', '');
  v_prefix := RPAD(v_prefix, 8, '0');
  
  -- Generate 32-character suffix
  v_suffix := ENCODE(gen_random_bytes(24), 'hex');
  v_suffix := SUBSTRING(v_suffix FROM 1 FOR 32);
  
  v_api_key := v_prefix || '_' || v_suffix;
  
  RETURN v_api_key;
END;
$function$;

-- Create AI assistant permissions table
CREATE TABLE public.ai_assistant_permissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  permission_name TEXT NOT NULL UNIQUE,
  description TEXT,
  category TEXT NOT NULL DEFAULT 'general',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Insert default AI assistant permissions
INSERT INTO public.ai_assistant_permissions (permission_name, description, category) VALUES
('read_jobs', 'Read job listings and details', 'jobs'),
('read_applications', 'Read job applications and candidate data', 'applications'),
('read_interviews', 'Read interview data and responses', 'interviews'),
('read_analytics', 'Read analytics and reporting data', 'analytics'),
('manage_jobs', 'Create, update, and delete job listings', 'jobs'),
('manage_applications', 'Update application status and feedback', 'applications'),
('manage_interviews', 'Schedule and manage interviews', 'interviews'),
('manage_users', 'Manage user accounts and profiles', 'users'),
('system_admin', 'Full system administration access', 'admin');

-- Enable RLS on ai_assistant_permissions
ALTER TABLE public.ai_assistant_permissions ENABLE ROW LEVEL SECURITY;

-- Create policy for AI assistant permissions
CREATE POLICY "Allow public read access to AI permissions"
ON public.ai_assistant_permissions
FOR SELECT
USING (true);

-- Add trigger for updating updated_at on api_keys
CREATE TRIGGER update_api_keys_updated_at
BEFORE UPDATE ON public.api_keys
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();