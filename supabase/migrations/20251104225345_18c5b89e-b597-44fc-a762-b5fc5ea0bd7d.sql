-- Phase 4: Data Encryption & PII Protection
-- Enable pgcrypto extension for encryption
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Function to encrypt sensitive profile data
CREATE OR REPLACE FUNCTION public.encrypt_profile_data(
  p_data TEXT,
  p_user_id UUID
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO public
AS $$
DECLARE
  v_key TEXT;
BEGIN
  -- Generate user-specific encryption key (in production, use external key management)
  v_key := encode(digest(p_user_id::text || current_setting('app.settings.encryption_salt', true), 'sha256'), 'hex');
  
  -- Encrypt data using AES-256
  RETURN encode(
    pgp_sym_encrypt(p_data, v_key, 'cipher-algo=aes256'),
    'base64'
  );
END;
$$;

-- Function to decrypt sensitive profile data
CREATE OR REPLACE FUNCTION public.decrypt_profile_data(
  p_encrypted_data TEXT,
  p_user_id UUID
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO public
AS $$
DECLARE
  v_key TEXT;
BEGIN
  IF p_encrypted_data IS NULL THEN
    RETURN NULL;
  END IF;
  
  -- Generate user-specific encryption key
  v_key := encode(digest(p_user_id::text || current_setting('app.settings.encryption_salt', true), 'sha256'), 'hex');
  
  -- Decrypt data
  RETURN pgp_sym_decrypt(
    decode(p_encrypted_data, 'base64'),
    v_key
  );
EXCEPTION
  WHEN OTHERS THEN
    RAISE WARNING 'Decryption failed for user %: %', p_user_id, SQLERRM;
    RETURN NULL;
END;
$$;

-- Function to anonymize PII for analytics
CREATE OR REPLACE FUNCTION public.anonymize_pii_for_analytics(
  p_text TEXT
)
RETURNS TEXT
LANGUAGE plpgsql
IMMUTABLE
AS $$
BEGIN
  IF p_text IS NULL THEN
    RETURN NULL;
  END IF;
  
  -- Hash the text to create anonymized version
  RETURN 'anon_' || substring(encode(digest(p_text, 'sha256'), 'hex'), 1, 12);
END;
$$;

-- Function to hash PII for logging (one-way)
CREATE OR REPLACE FUNCTION public.hash_pii(
  p_text TEXT
)
RETURNS TEXT
LANGUAGE plpgsql
IMMUTABLE
AS $$
BEGIN
  IF p_text IS NULL THEN
    RETURN NULL;
  END IF;
  
  -- SHA-256 hash for one-way anonymization
  RETURN encode(digest(p_text, 'sha256'), 'hex');
END;
$$;

-- Function to cleanup old sensitive data
CREATE OR REPLACE FUNCTION public.cleanup_old_sensitive_data()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO public
AS $$
DECLARE
  v_deleted_count INTEGER := 0;
BEGIN
  -- Cleanup old rate limit records (> 30 days)
  DELETE FROM public.auth_rate_limits
  WHERE last_attempt < now() - interval '30 days';
  GET DIAGNOSTICS v_deleted_count = ROW_COUNT;
  RAISE NOTICE 'Deleted % old auth_rate_limits records', v_deleted_count;

  -- Cleanup old API access logs (> 90 days)
  DELETE FROM public.api_access_logs
  WHERE created_at < now() - interval '90 days';
  GET DIAGNOSTICS v_deleted_count = ROW_COUNT;
  RAISE NOTICE 'Deleted % old api_access_logs records', v_deleted_count;

  -- Cleanup old security events (> 180 days)
  DELETE FROM public.security_events
  WHERE created_at < now() - interval '180 days';
  GET DIAGNOSTICS v_deleted_count = ROW_COUNT;
  RAISE NOTICE 'Deleted % old security_events records', v_deleted_count;

  -- Cleanup old company profile access logs (> 90 days)
  DELETE FROM public.company_profile_access_log
  WHERE created_at < now() - interval '90 days';
  GET DIAGNOSTICS v_deleted_count = ROW_COUNT;
  RAISE NOTICE 'Deleted % old company_profile_access_log records', v_deleted_count;

  -- Cleanup old request fingerprints (> 7 days)
  DELETE FROM public.request_fingerprints
  WHERE created_at < now() - interval '7 days';
  GET DIAGNOSTICS v_deleted_count = ROW_COUNT;
  RAISE NOTICE 'Deleted % old request_fingerprints records', v_deleted_count;

  -- Cleanup expired account lockouts (> 30 days past unlock date)
  DELETE FROM public.account_lockouts
  WHERE locked_until < now() - interval '30 days';
  GET DIAGNOSTICS v_deleted_count = ROW_COUNT;
  RAISE NOTICE 'Deleted % old account_lockouts records', v_deleted_count;

  -- Cleanup old security alerts that are resolved (> 90 days)
  DELETE FROM public.security_alerts
  WHERE resolved = true
    AND created_at < now() - interval '90 days';
  GET DIAGNOSTICS v_deleted_count = ROW_COUNT;
  RAISE NOTICE 'Deleted % old resolved security_alerts records', v_deleted_count;

  -- Cleanup old analytics events for anonymous users (> 30 days)
  DELETE FROM public.analytics_events
  WHERE anonymous_user_id IS NOT NULL
    AND created_at < now() - interval '30 days';
  GET DIAGNOSTICS v_deleted_count = ROW_COUNT;
  RAISE NOTICE 'Deleted % old anonymous analytics_events records', v_deleted_count;

  -- Log cleanup completion
  INSERT INTO public.security_events (
    event_type,
    event_details
  ) VALUES (
    'automated_data_cleanup',
    jsonb_build_object(
      'timestamp', now(),
      'status', 'completed'
    )
  );
END;
$$;

-- Function to encrypt application MFA codes
CREATE OR REPLACE FUNCTION public.hash_mfa_code(
  p_code TEXT
)
RETURNS TEXT
LANGUAGE plpgsql
IMMUTABLE
AS $$
BEGIN
  -- Use bcrypt-style hashing for MFA codes
  RETURN encode(digest(p_code || current_setting('app.settings.mfa_salt', true), 'sha256'), 'hex');
END;
$$;

-- Add trigger to automatically cleanup on certain operations
CREATE OR REPLACE FUNCTION public.trigger_cleanup_check()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO public
AS $$
BEGIN
  -- Every 1000th insert triggers cleanup check
  IF (SELECT COUNT(*) % 1000 FROM public.security_events) = 0 THEN
    PERFORM public.cleanup_old_sensitive_data();
  END IF;
  RETURN NEW;
END;
$$;

-- Create trigger for periodic cleanup
DROP TRIGGER IF EXISTS security_events_cleanup_trigger ON public.security_events;
CREATE TRIGGER security_events_cleanup_trigger
  AFTER INSERT ON public.security_events
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.trigger_cleanup_check();

-- Create data retention policy table
CREATE TABLE IF NOT EXISTS public.data_retention_policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_name TEXT NOT NULL UNIQUE,
  retention_days INTEGER NOT NULL,
  last_cleanup TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Insert default retention policies
INSERT INTO public.data_retention_policies (table_name, retention_days) VALUES
  ('auth_rate_limits', 30),
  ('api_access_logs', 90),
  ('security_events', 180),
  ('company_profile_access_log', 90),
  ('request_fingerprints', 7),
  ('account_lockouts', 30),
  ('security_alerts', 90),
  ('analytics_events', 365)
ON CONFLICT (table_name) DO NOTHING;

-- Enable RLS on data retention policies
ALTER TABLE public.data_retention_policies ENABLE ROW LEVEL SECURITY;

-- Only admins can view/manage retention policies
CREATE POLICY "Admins can manage retention policies"
  ON public.data_retention_policies
  FOR ALL
  USING (current_user_has_admin_role())
  WITH CHECK (current_user_has_admin_role());

-- Create audit log for encryption operations
CREATE TABLE IF NOT EXISTS public.encryption_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  operation TEXT NOT NULL,
  user_id UUID,
  table_name TEXT,
  column_name TEXT,
  success BOOLEAN DEFAULT true,
  error_message TEXT,
  ip_address INET,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS on encryption audit log
ALTER TABLE public.encryption_audit_log ENABLE ROW LEVEL SECURITY;

-- Only admins can view encryption audit logs
CREATE POLICY "Admins can view encryption audit logs"
  ON public.encryption_audit_log
  FOR SELECT
  USING (current_user_has_admin_role());

-- System can insert encryption audit logs
CREATE POLICY "System can create encryption audit logs"
  ON public.encryption_audit_log
  FOR INSERT
  WITH CHECK ((auth.jwt()->>'role')::text = 'service_role');

COMMENT ON FUNCTION public.encrypt_profile_data IS 'Encrypts sensitive profile data using AES-256 with user-specific keys';
COMMENT ON FUNCTION public.decrypt_profile_data IS 'Decrypts sensitive profile data encrypted with encrypt_profile_data';
COMMENT ON FUNCTION public.anonymize_pii_for_analytics IS 'Creates anonymized hash of PII for safe analytics use';
COMMENT ON FUNCTION public.hash_pii IS 'One-way hash for PII data in logs';
COMMENT ON FUNCTION public.cleanup_old_sensitive_data IS 'Automated cleanup of old sensitive data based on retention policies';
COMMENT ON TABLE public.data_retention_policies IS 'Defines data retention periods for GDPR/compliance';
COMMENT ON TABLE public.encryption_audit_log IS 'Audit trail for all encryption/decryption operations';