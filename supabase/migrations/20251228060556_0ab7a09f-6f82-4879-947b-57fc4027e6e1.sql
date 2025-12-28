-- Fix all functions with mutable search_path

-- 1. anonymize_pii_for_analytics
CREATE OR REPLACE FUNCTION public.anonymize_pii_for_analytics(p_text text)
 RETURNS text
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path = public
AS $function$
BEGIN
  IF p_text IS NULL THEN
    RETURN NULL;
  END IF;
  
  -- Hash the text to create anonymized version
  RETURN 'anon_' || substring(encode(digest(p_text, 'sha256'), 'hex'), 1, 12);
END;
$function$;

-- 2. hash_mfa_code
CREATE OR REPLACE FUNCTION public.hash_mfa_code(p_code text)
 RETURNS text
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path = public
AS $function$
BEGIN
  -- Use bcrypt-style hashing for MFA codes
  RETURN encode(digest(p_code || current_setting('app.settings.mfa_salt', true), 'sha256'), 'hex');
END;
$function$;

-- 3. hash_pii
CREATE OR REPLACE FUNCTION public.hash_pii(p_text text)
 RETURNS text
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path = public
AS $function$
BEGIN
  IF p_text IS NULL THEN
    RETURN NULL;
  END IF;
  
  -- SHA-256 hash for one-way anonymization
  RETURN encode(digest(p_text, 'sha256'), 'hex');
END;
$function$;

-- 4. set_interview_completed_at
CREATE OR REPLACE FUNCTION public.set_interview_completed_at()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path = public
AS $function$
BEGIN
  -- If status changes to 'completed' and completed_at is not set
  IF NEW.status = 'completed' AND OLD.status != 'completed' AND NEW.completed_at IS NULL THEN
    NEW.completed_at = NOW();
  END IF;
  
  -- If status changes from 'completed' to something else, clear completed_at
  IF NEW.status != 'completed' AND OLD.status = 'completed' THEN
    NEW.completed_at = NULL;
  END IF;
  
  RETURN NEW;
END;
$function$;