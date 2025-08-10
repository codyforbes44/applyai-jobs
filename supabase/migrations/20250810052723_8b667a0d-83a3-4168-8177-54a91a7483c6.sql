-- Fix remaining security definer functions without proper search_path

CREATE OR REPLACE FUNCTION public.check_embed_rate_limit(p_origin text, p_ip_address inet DEFAULT NULL::inet, p_max_requests integer DEFAULT 100, p_window_minutes integer DEFAULT 60, p_block_minutes integer DEFAULT 30)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_record embed_rate_limits%ROWTYPE;
  v_window_start timestamp with time zone;
BEGIN
  v_window_start := date_trunc('hour', now()) + 
    INTERVAL '1 hour' * floor(extract('epoch' from (now() - date_trunc('hour', now()))) / (p_window_minutes * 60));
  
  -- Get or create rate limit record
  SELECT * INTO v_record
  FROM public.embed_rate_limits
  WHERE origin = p_origin 
    AND (p_ip_address IS NULL OR ip_address = p_ip_address)
    AND window_start = v_window_start;
  
  -- Check if currently blocked
  IF v_record.blocked_until IS NOT NULL AND v_record.blocked_until > now() THEN
    RETURN false;
  END IF;
  
  -- Create new record if doesn't exist
  IF v_record.id IS NULL THEN
    INSERT INTO public.embed_rate_limits (origin, ip_address, request_count, window_start)
    VALUES (p_origin, p_ip_address, 1, v_window_start);
    RETURN true;
  END IF;
  
  -- Increment requests and check limit
  UPDATE public.embed_rate_limits
  SET 
    request_count = request_count + 1,
    updated_at = now(),
    blocked_until = CASE 
      WHEN request_count + 1 >= p_max_requests 
      THEN now() + INTERVAL '1 minute' * p_block_minutes
      ELSE NULL
    END
  WHERE id = v_record.id;
  
  -- Return whether request is allowed
  RETURN (v_record.request_count + 1) <= p_max_requests;
END;
$function$;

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

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.update_voice_interactions_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.audit_role_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- Only log when role actually changes
  IF OLD.role IS DISTINCT FROM NEW.role THEN
    INSERT INTO public.role_change_audit (
      user_id,
      old_role,
      new_role,
      changed_by
    ) VALUES (
      NEW.user_id,
      OLD.role,
      NEW.role,
      auth.uid()
    );
  END IF;
  
  RETURN NEW;
END;
$function$;