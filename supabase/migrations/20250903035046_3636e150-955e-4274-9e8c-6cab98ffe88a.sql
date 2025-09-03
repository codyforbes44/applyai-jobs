-- Critical Security Fixes - Phase 1: Database Policies and Access Control

-- Fix missing RLS policy for tables that have RLS enabled but no policies
-- First, let's check which table has RLS enabled but no policy by querying our existing tables

-- Add missing RLS policy for zapier_webhooks (critical fix)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'zapier_webhooks' AND table_schema = 'public') THEN
    -- Enable RLS if not already enabled
    ALTER TABLE public.zapier_webhooks ENABLE ROW LEVEL SECURITY;
    
    -- Add admin-only access policy
    CREATE POLICY "Admins can manage zapier webhooks" ON public.zapier_webhooks
    FOR ALL 
    USING (current_user_has_admin_role())
    WITH CHECK (current_user_has_admin_role());
  END IF;
END $$;

-- Add missing RLS policy for seo_metadata (from security scan)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'seo_metadata' AND table_schema = 'public') THEN
    -- Enable RLS if not already enabled
    ALTER TABLE public.seo_metadata ENABLE ROW LEVEL SECURITY;
    
    -- Add authenticated users can read, admins can manage
    CREATE POLICY "Authenticated users can read SEO metadata" ON public.seo_metadata
    FOR SELECT 
    USING (auth.role() = 'authenticated');
    
    CREATE POLICY "Admins can manage SEO metadata" ON public.seo_metadata
    FOR ALL 
    USING (current_user_has_admin_role())
    WITH CHECK (current_user_has_admin_role());
  END IF;
END $$;

-- Add missing RLS policy for sitemap_entries (from security scan)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'sitemap_entries' AND table_schema = 'public') THEN
    -- Enable RLS if not already enabled
    ALTER TABLE public.sitemap_entries ENABLE ROW LEVEL SECURITY;
    
    -- Add authenticated users can read, admins can manage
    CREATE POLICY "Authenticated users can read sitemap entries" ON public.sitemap_entries
    FOR SELECT 
    USING (auth.role() = 'authenticated');
    
    CREATE POLICY "Admins can manage sitemap entries" ON public.sitemap_entries
    FOR ALL 
    USING (current_user_has_admin_role())
    WITH CHECK (current_user_has_admin_role());
  END IF;
END $$;

-- Enhanced security for company profiles access
-- Add audit trigger for sensitive data access
CREATE OR REPLACE FUNCTION public.audit_sensitive_data_access_enhanced()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public', 'auth'
AS $$
DECLARE
  v_client_ip inet;
  v_user_agent text;
BEGIN
  -- Get client information
  BEGIN
    v_client_ip := COALESCE(
      current_setting('request.headers', true)::json->>'x-forwarded-for',
      current_setting('request.headers', true)::json->>'x-real-ip',
      '127.0.0.1'
    )::inet;
    
    v_user_agent := COALESCE(
      current_setting('request.headers', true)::json->>'user-agent',
      'unknown'
    );
  EXCEPTION
    WHEN OTHERS THEN
      v_client_ip := '127.0.0.1'::inet;
      v_user_agent := 'unknown';
  END;

  -- Log sensitive data access
  INSERT INTO public.security_events (
    user_id,
    event_type,
    event_details,
    ip_address
  ) VALUES (
    auth.uid(),
    'sensitive_data_access_enhanced',
    jsonb_build_object(
      'table', TG_TABLE_NAME,
      'operation', TG_OP,
      'record_id', COALESCE(NEW.id, OLD.id),
      'user_agent', v_user_agent,
      'timestamp', now()
    ),
    v_client_ip
  );
  
  RETURN COALESCE(NEW, OLD);
END;
$$;

-- Apply audit triggers to sensitive tables
DO $$
DECLARE
  table_name text;
BEGIN
  FOR table_name IN SELECT unnest(ARRAY['profiles', 'applications', 'employer_leads', 'conversation_transcripts']) LOOP
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = table_name AND table_schema = 'public') THEN
      EXECUTE format('DROP TRIGGER IF EXISTS audit_sensitive_access_%s ON public.%I', table_name, table_name);
      EXECUTE format('CREATE TRIGGER audit_sensitive_access_%s
        BEFORE SELECT OR INSERT OR UPDATE OR DELETE ON public.%I
        FOR EACH ROW EXECUTE FUNCTION public.audit_sensitive_data_access_enhanced()', table_name, table_name);
    END IF;
  END LOOP;
END $$;

-- Enhanced rate limiting for public APIs
CREATE OR REPLACE FUNCTION public.check_enhanced_rate_limit(
  p_identifier text,
  p_endpoint text,
  p_max_requests integer DEFAULT 10,
  p_window_minutes integer DEFAULT 60,
  p_block_minutes integer DEFAULT 15
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_request_count integer;
  v_window_start timestamp with time zone;
  v_blocked_until timestamp with time zone;
BEGIN
  v_window_start := now() - interval '1 minute' * p_window_minutes;
  
  -- Check if currently blocked
  SELECT blocked_until INTO v_blocked_until
  FROM public.api_access_logs
  WHERE ip_address = p_identifier::inet
    AND endpoint = p_endpoint
    AND blocked_until > now()
  ORDER BY created_at DESC
  LIMIT 1;
  
  IF v_blocked_until IS NOT NULL THEN
    RETURN false;
  END IF;
  
  -- Count recent requests
  SELECT COUNT(*) INTO v_request_count
  FROM public.api_access_logs
  WHERE ip_address = p_identifier::inet
    AND endpoint = p_endpoint
    AND created_at > v_window_start;
  
  -- Log this request
  INSERT INTO public.api_access_logs (
    ip_address,
    endpoint,
    method,
    success
  ) VALUES (
    p_identifier::inet,
    p_endpoint,
    'GET',
    v_request_count < p_max_requests
  );
  
  -- Block if limit exceeded
  IF v_request_count >= p_max_requests THEN
    UPDATE public.api_access_logs
    SET blocked_until = now() + interval '1 minute' * p_block_minutes
    WHERE ip_address = p_identifier::inet
      AND endpoint = p_endpoint
      AND created_at = (SELECT MAX(created_at) FROM public.api_access_logs WHERE ip_address = p_identifier::inet AND endpoint = p_endpoint);
    
    RETURN false;
  END IF;
  
  RETURN true;
END;
$$;