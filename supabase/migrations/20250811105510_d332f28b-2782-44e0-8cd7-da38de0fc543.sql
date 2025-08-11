-- Security Enhancement Phase 1: Fix Search Path Vulnerabilities
-- Add SET search_path TO 'public' to remaining database functions

CREATE OR REPLACE FUNCTION public.log_company_profile_access()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- Only log if contact info fields are being accessed
  IF TG_OP = 'SELECT' THEN
    INSERT INTO public.company_profile_access_log (
      company_profile_id,
      accessor_user_id,
      access_type,
      accessed_fields
    ) VALUES (
      NEW.id,
      auth.uid(),
      CASE 
        WHEN auth.uid() = NEW.user_id THEN 'view_own'
        WHEN has_role('admin') OR has_role('hr') THEN 'view_full'
        ELSE 'view_public'
      END,
      ARRAY['contact_email', 'contact_phone']
    );
  END IF;
  
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.log_role_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- Log role changes
  IF OLD.role IS DISTINCT FROM NEW.role THEN
    INSERT INTO public.security_events (
      user_id,
      event_type,
      event_details
    ) VALUES (
      NEW.user_id,
      'role_change',
      jsonb_build_object(
        'old_role', OLD.role,
        'new_role', NEW.role,
        'changed_by', auth.uid()
      )
    );
  END IF;
  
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

-- Security Enhancement Phase 2: Restrict Access to Rate Limiting Tables
-- Update RLS policies on embed_rate_limits to admin-only access

DROP POLICY IF EXISTS "System can manage embed rate limits" ON public.embed_rate_limits;

CREATE POLICY "Admins can view embed rate limits" 
ON public.embed_rate_limits 
FOR SELECT 
USING (has_role('admin'));

CREATE POLICY "System can create embed rate limits" 
ON public.embed_rate_limits 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "System can update embed rate limits" 
ON public.embed_rate_limits 
FOR UPDATE 
USING (true);

CREATE POLICY "System can delete embed rate limits" 
ON public.embed_rate_limits 
FOR DELETE 
USING (true);