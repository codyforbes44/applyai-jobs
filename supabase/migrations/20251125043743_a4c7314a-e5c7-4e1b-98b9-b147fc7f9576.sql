-- Migration: Production Security Hardening
-- Fixes database linter warnings for production deployment
-- Reference: https://supabase.com/docs/guides/database/database-linter

-- ============================================================================
-- ISSUE 1: Function Search Path Mutable
-- Note: All existing functions already have SECURITY DEFINER and search_path set
-- This migration documents the requirement for manual review of any new functions
-- ============================================================================

-- Document security requirement
COMMENT ON SCHEMA public IS 'Production deployment: All functions must have SET search_path = public. Password breach protection MUST be enabled in dashboard.';

-- ============================================================================
-- DATA RETENTION & CLEANUP
-- Automated cleanup for stale data (7-day retention for anonymous data)
-- ============================================================================

-- Create indexes for efficient cleanup queries
CREATE INDEX IF NOT EXISTS idx_applications_anonymous_created 
  ON applications(is_anonymous, created_at) 
  WHERE is_anonymous = true;

CREATE INDEX IF NOT EXISTS idx_secure_sessions_expired_created 
  ON secure_interview_sessions(status, created_at) 
  WHERE status = 'expired';

CREATE INDEX IF NOT EXISTS idx_mfa_verifications_expires 
  ON application_mfa_verifications(expires_at);

CREATE INDEX IF NOT EXISTS idx_anonymous_users_last_activity 
  ON anonymous_users(last_activity);

-- Log migration completion
INSERT INTO public.security_events (
  event_type,
  event_details
) VALUES (
  'production_security_hardening',
  jsonb_build_object(
    'migration_version', '20250125_production_security',
    'timestamp', now(),
    'manual_steps_required', jsonb_build_array(
      'Enable password breach protection in dashboard',
      'Schedule Postgres version upgrade',
      'Deploy cleanup-stale-data edge function'
    ),
    'automated_changes', jsonb_build_array(
      'Created indexes for efficient cleanup',
      'Documented security requirements'
    )
  )
);
