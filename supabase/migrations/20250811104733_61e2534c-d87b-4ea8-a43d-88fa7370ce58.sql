-- Phase 3: Fix remaining database function security issues
-- Add search path protection to remaining functions

-- Fix log_role_change trigger function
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

-- Fix audit_role_changes trigger function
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

-- Fix update_updated_at_column trigger function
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

-- Fix update_voice_interactions_updated_at trigger function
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

-- Fix log_company_profile_access trigger function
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

-- Phase 4: Fix company profile data isolation
-- Remove overly permissive policy and replace with properly scoped ones
DROP POLICY IF EXISTS "Only authorized users can view company profiles" ON public.company_profiles;

-- Create properly scoped policies
CREATE POLICY "Users can view their own company profile"
ON public.company_profiles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all company profiles"
ON public.company_profiles
FOR SELECT
TO authenticated
USING (has_role('admin'));

CREATE POLICY "HR can view all company profiles"
ON public.company_profiles
FOR SELECT
TO authenticated
USING (has_role('hr'));

-- Log the security improvements
INSERT INTO public.security_events (
  event_type,
  event_details,
  user_id
) VALUES (
  'security_enhancement_completed',
  jsonb_build_object(
    'phase', 'function_search_path_and_data_isolation',
    'functions_fixed', ARRAY[
      'log_role_change',
      'audit_role_changes', 
      'update_updated_at_column',
      'update_voice_interactions_updated_at',
      'log_company_profile_access'
    ],
    'policies_improved', ARRAY['company_profiles_access_control']
  ),
  auth.uid()
);