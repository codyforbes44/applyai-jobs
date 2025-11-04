-- Phase 1: Security Tables for Brute Force Protection
-- Create security_alerts table
CREATE TABLE IF NOT EXISTS public.security_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_type TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  description TEXT NOT NULL,
  details JSONB DEFAULT '{}',
  ip_address INET,
  user_id UUID REFERENCES auth.users(id),
  resolved BOOLEAN DEFAULT false,
  resolved_at TIMESTAMPTZ,
  resolved_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create request_fingerprints table
CREATE TABLE IF NOT EXISTS public.request_fingerprints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fingerprint_hash TEXT NOT NULL UNIQUE,
  ip_address INET NOT NULL,
  user_agent TEXT,
  first_seen TIMESTAMPTZ DEFAULT now(),
  last_seen TIMESTAMPTZ DEFAULT now(),
  request_count INTEGER DEFAULT 1,
  blocked BOOLEAN DEFAULT false,
  blocked_until TIMESTAMPTZ,
  block_reason TEXT
);

-- Create account_lockouts table
CREATE TABLE IF NOT EXISTS public.account_lockouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  locked_at TIMESTAMPTZ DEFAULT now(),
  locked_until TIMESTAMPTZ NOT NULL,
  reason TEXT NOT NULL,
  unlock_token TEXT UNIQUE,
  unlocked_at TIMESTAMPTZ,
  unlocked_by UUID REFERENCES auth.users(id)
);

-- Create device_fingerprints table
CREATE TABLE IF NOT EXISTS public.device_fingerprints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  fingerprint_hash TEXT NOT NULL,
  device_name TEXT,
  trusted BOOLEAN DEFAULT false,
  first_used TIMESTAMPTZ DEFAULT now(),
  last_used TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, fingerprint_hash)
);

-- Create blocked_ips table
CREATE TABLE IF NOT EXISTS public.blocked_ips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ip_address INET NOT NULL UNIQUE,
  blocked_at TIMESTAMPTZ DEFAULT now(),
  blocked_until TIMESTAMPTZ,
  reason TEXT NOT NULL,
  block_type TEXT DEFAULT 'manual' CHECK (block_type IN ('manual', 'auto', 'permanent')),
  blocked_by UUID REFERENCES auth.users(id)
);

-- Enable RLS on all security tables
ALTER TABLE public.security_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.request_fingerprints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account_lockouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.device_fingerprints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_ips ENABLE ROW LEVEL SECURITY;

-- RLS Policies for security_alerts (admin only)
CREATE POLICY "Admins can view all security alerts"
  ON public.security_alerts FOR SELECT
  USING (public.has_role('admin'));

CREATE POLICY "Admins can manage security alerts"
  ON public.security_alerts FOR ALL
  USING (public.has_role('admin'));

-- RLS Policies for request_fingerprints (admin only)
CREATE POLICY "Admins can view request fingerprints"
  ON public.request_fingerprints FOR SELECT
  USING (public.has_role('admin'));

CREATE POLICY "System can manage request fingerprints"
  ON public.request_fingerprints FOR ALL
  USING (true);

-- RLS Policies for account_lockouts
CREATE POLICY "Users can view their own lockouts"
  ON public.account_lockouts FOR SELECT
  USING (auth.uid() = user_id OR public.has_role('admin'));

CREATE POLICY "Admins can manage account lockouts"
  ON public.account_lockouts FOR ALL
  USING (public.has_role('admin'));

-- RLS Policies for device_fingerprints
CREATE POLICY "Users can view their own devices"
  ON public.device_fingerprints FOR SELECT
  USING (auth.uid() = user_id OR public.has_role('admin'));

CREATE POLICY "Users can manage their own devices"
  ON public.device_fingerprints FOR ALL
  USING (auth.uid() = user_id);

-- RLS Policies for blocked_ips (admin only)
CREATE POLICY "Admins can view blocked IPs"
  ON public.blocked_ips FOR SELECT
  USING (public.has_role('admin'));

CREATE POLICY "Admins can manage blocked IPs"
  ON public.blocked_ips FOR ALL
  USING (public.has_role('admin'));

-- Create progressive rate limiting function
CREATE OR REPLACE FUNCTION public.check_auth_rate_limit_progressive(p_identifier TEXT)
RETURNS TABLE(allowed BOOLEAN, delay_seconds INTEGER, attempts INTEGER) 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_attempts INTEGER;
  v_first_attempt TIMESTAMPTZ;
  v_blocked_until TIMESTAMPTZ;
  v_delay INTEGER := 0;
BEGIN
  -- Get rate limit record
  SELECT 
    auth_rate_limits.attempts,
    auth_rate_limits.first_attempt,
    auth_rate_limits.blocked_until
  INTO v_attempts, v_first_attempt, v_blocked_until
  FROM public.auth_rate_limits
  WHERE identifier = p_identifier 
    AND attempt_type = 'login';

  -- Check if blocked
  IF v_blocked_until IS NOT NULL AND v_blocked_until > now() THEN
    RETURN QUERY SELECT false, EXTRACT(EPOCH FROM (v_blocked_until - now()))::INTEGER, v_attempts;
    RETURN;
  END IF;

  -- Calculate progressive delay based on attempts
  IF v_attempts >= 3 AND v_attempts < 5 THEN
    v_delay := 2; -- 2 second delay
  ELSIF v_attempts >= 5 AND v_attempts < 8 THEN
    v_delay := 5; -- 5 second delay
  ELSIF v_attempts >= 8 THEN
    v_delay := 10; -- 10 second delay
  END IF;

  -- Return result
  RETURN QUERY SELECT true, v_delay, COALESCE(v_attempts, 0);
END;
$$;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_security_alerts_created_at ON public.security_alerts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_security_alerts_severity ON public.security_alerts(severity);
CREATE INDEX IF NOT EXISTS idx_request_fingerprints_ip ON public.request_fingerprints(ip_address);
CREATE INDEX IF NOT EXISTS idx_request_fingerprints_blocked ON public.request_fingerprints(blocked);
CREATE INDEX IF NOT EXISTS idx_blocked_ips_address ON public.blocked_ips(ip_address);
CREATE INDEX IF NOT EXISTS idx_account_lockouts_user_id ON public.account_lockouts(user_id);
CREATE INDEX IF NOT EXISTS idx_device_fingerprints_user_id ON public.device_fingerprints(user_id);