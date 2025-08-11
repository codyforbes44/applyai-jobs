-- Phase 1: Fix Database Function Security - Add search path protection
-- Update security definer functions to prevent schema manipulation attacks

-- Fix get_current_user_role_secure function
CREATE OR REPLACE FUNCTION public.get_current_user_role_secure()
RETURNS text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT role FROM public.profiles WHERE user_id = auth.uid();
$function$;

-- Fix has_role function
CREATE OR REPLACE FUNCTION public.has_role(required_role text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.user_id = auth.uid() 
    AND profiles.role = required_role
  );
$function$;

-- Fix get_user_role function
CREATE OR REPLACE FUNCTION public.get_user_role(user_id uuid)
RETURNS text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT role FROM public.profiles WHERE profiles.user_id = $1;
$function$;

-- Fix validate_api_key function
CREATE OR REPLACE FUNCTION public.validate_api_key(p_api_key text)
RETURNS TABLE(key_id uuid, user_id uuid, permissions jsonb, is_valid boolean)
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

-- Fix generate_api_key function
CREATE OR REPLACE FUNCTION public.generate_api_key()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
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

-- Phase 2: System Information Protection - Restrict public access to system tables

-- Remove public access from ai_assistant_permissions table
DROP POLICY IF EXISTS "Allow public read access to AI permissions" ON public.ai_assistant_permissions;

-- Create restricted policy for ai_assistant_permissions (only authenticated users)
CREATE POLICY "Authenticated users can read AI permissions"
ON public.ai_assistant_permissions
FOR SELECT
TO authenticated
USING (true);

-- Remove public access from integrations table
DROP POLICY IF EXISTS "Allow public read access to integrations" ON public.integrations;

-- Create restricted policy for integrations (only authenticated users)
CREATE POLICY "Authenticated users can read integrations"
ON public.integrations
FOR SELECT
TO authenticated
USING (true);

-- Update embed_rate_limits to admin-only access
DROP POLICY IF EXISTS "System can manage embed rate limits" ON public.embed_rate_limits;

-- Create admin-only policy for embed_rate_limits viewing
CREATE POLICY "Admins can view embed rate limits"
ON public.embed_rate_limits
FOR SELECT
TO authenticated
USING (has_role('admin'));

-- System can still manage embed rate limits (for rate limiting functionality)
CREATE POLICY "System can manage embed rate limits"
ON public.embed_rate_limits
FOR ALL
USING (true)
WITH CHECK (true);

-- Add security event logging for these policy changes
INSERT INTO public.security_events (
  event_type,
  event_details,
  user_id
) VALUES (
  'security_policy_update',
  jsonb_build_object(
    'action', 'restrict_system_table_access',
    'tables_affected', ARRAY['ai_assistant_permissions', 'integrations', 'embed_rate_limits'],
    'change_type', 'removed_public_access'
  ),
  auth.uid()
);