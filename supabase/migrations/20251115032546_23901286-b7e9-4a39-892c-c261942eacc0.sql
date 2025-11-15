-- Migration: Fix Function Search Paths for Security
-- Date: 2025-01-15
-- Purpose: Add proper search_path to all database functions to prevent SQL injection
-- via search_path manipulation attacks

-- Fix update_jobs_updated_at
CREATE OR REPLACE FUNCTION public.update_jobs_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $function$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$function$;

-- Fix update_knowledge_base_updated_at
CREATE OR REPLACE FUNCTION public.update_knowledge_base_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;

-- Fix log_company_profile_access
CREATE OR REPLACE FUNCTION public.log_company_profile_access()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $function$
BEGIN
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
        WHEN public.user_has_role('admin') OR public.user_has_role('hr') THEN 'view_full'
        ELSE 'view_public'
      END,
      ARRAY['contact_email', 'contact_phone']
    );
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Fix log_role_change
CREATE OR REPLACE FUNCTION public.log_role_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $function$
BEGIN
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

-- Fix audit_role_changes
CREATE OR REPLACE FUNCTION public.audit_role_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $function$
BEGIN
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

-- Fix update_xml_job_feeds_updated_at
CREATE OR REPLACE FUNCTION public.update_xml_job_feeds_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;

-- Fix update_updated_at_column_secure
CREATE OR REPLACE FUNCTION public.update_updated_at_column_secure()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $function$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$function$;

-- Fix assign_default_jobseeker_role
CREATE OR REPLACE FUNCTION public.assign_default_jobseeker_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $function$
BEGIN
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.user_id, 'jobseeker'::app_role)
  ON CONFLICT (user_id, role) DO NOTHING;
  
  RETURN NEW;
END;
$function$;

-- Fix update_accessibility_accommodations_updated_at
CREATE OR REPLACE FUNCTION public.update_accessibility_accommodations_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;

-- Fix increment_interview_count
CREATE OR REPLACE FUNCTION public.increment_interview_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $function$
BEGIN
  IF NEW.job_id IS NOT NULL THEN
    UPDATE jobs 
    SET interview_count = interview_count + 1 
    WHERE id = NEW.job_id;
  END IF;
  RETURN NEW;
END;
$function$;

-- Fix log_company_profile_public_access
CREATE OR REPLACE FUNCTION public.log_company_profile_public_access()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $function$
DECLARE
  v_client_ip inet;
  v_user_agent text;
  v_access_count integer;
BEGIN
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

  SELECT COUNT(*) INTO v_access_count
  FROM public.company_profile_access_log
  WHERE ip_address = v_client_ip
    AND created_at > now() - interval '5 minutes';

  INSERT INTO public.company_profile_access_log (
    company_profile_id,
    accessor_user_id,
    access_type,
    ip_address,
    user_agent,
    accessed_fields
  ) VALUES (
    NEW.id,
    auth.uid(),
    CASE 
      WHEN auth.uid() IS NOT NULL THEN 'authenticated_public_view'
      ELSE 'anonymous_public_view'
    END,
    v_client_ip,
    v_user_agent,
    ARRAY['public_fields_only']
  );

  IF v_access_count > 20 THEN
    INSERT INTO public.data_protection_audit (
      table_name,
      operation,
      ip_address,
      user_agent,
      blocked,
      reason
    ) VALUES (
      'company_profiles_public',
      'high_frequency_access',
      v_client_ip,
      v_user_agent,
      false,
      'High frequency access to public company profiles detected'
    );
  END IF;

  RETURN NEW;
END;
$function$;

-- Fix sync_company_profiles_public
CREATE OR REPLACE FUNCTION public.sync_company_profiles_public()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $function$
BEGIN
  IF TG_OP = 'DELETE' THEN
    DELETE FROM public.company_profiles_public WHERE id = OLD.id;
    RETURN OLD;
  END IF;

  INSERT INTO public.company_profiles_public (
    id, company_name, description, industry, location, website, logo_url,
    company_size, founded_year, culture_description, benefits, created_at, updated_at
  ) VALUES (
    NEW.id, NEW.company_name, NEW.description, NEW.industry, NEW.location, NEW.website, NEW.logo_url,
    NEW.company_size, NEW.founded_year, NEW.culture_description, NEW.benefits, NEW.created_at, NEW.updated_at
  )
  ON CONFLICT (id) DO UPDATE SET
    company_name = EXCLUDED.company_name,
    description = EXCLUDED.description,
    industry = EXCLUDED.industry,
    location = EXCLUDED.location,
    website = EXCLUDED.website,
    logo_url = EXCLUDED.logo_url,
    company_size = EXCLUDED.company_size,
    founded_year = EXCLUDED.founded_year,
    culture_description = EXCLUDED.culture_description,
    benefits = EXCLUDED.benefits,
    updated_at = EXCLUDED.updated_at;

  RETURN NEW;
END;
$function$;

-- Fix log_potential_scraping_attempt
CREATE OR REPLACE FUNCTION public.log_potential_scraping_attempt()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $function$
DECLARE
  v_client_ip TEXT;
  v_user_agent TEXT;
BEGIN
  v_client_ip := coalesce(
    current_setting('request.headers', true)::json->>'x-forwarded-for',
    current_setting('request.headers', true)::json->>'x-real-ip',
    'unknown'
  );
  
  v_user_agent := coalesce(
    current_setting('request.headers', true)::json->>'user-agent',
    'unknown'
  );
  
  IF EXISTS (
    SELECT 1 FROM public.company_profile_access_log 
    WHERE ip_address = v_client_ip::inet 
    AND created_at > now() - interval '1 minute'
    GROUP BY ip_address 
    HAVING count(*) > 5
  ) THEN
    INSERT INTO public.data_protection_audit (
      table_name,
      operation,
      user_id,
      ip_address,
      user_agent,
      blocked,
      reason
    ) VALUES (
      'company_profiles_public',
      'potential_scraping',
      auth.uid(),
      v_client_ip::inet,
      v_user_agent,
      false,
      'High frequency access detected'
    );
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Fix log_enhanced_public_access
CREATE OR REPLACE FUNCTION public.log_enhanced_public_access()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $function$
DECLARE
  v_client_ip inet;
  v_user_agent text;
  v_access_count integer;
BEGIN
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

  SELECT COUNT(*) INTO v_access_count
  FROM public.company_profile_access_log
  WHERE ip_address = v_client_ip
    AND created_at > now() - interval '5 minutes';

  INSERT INTO public.company_profile_access_log (
    company_profile_id,
    accessor_user_id,
    access_type,
    ip_address,
    user_agent,
    accessed_fields
  ) VALUES (
    NEW.id,
    auth.uid(),
    CASE 
      WHEN auth.uid() IS NOT NULL THEN 'authenticated_public_view_secure'
      ELSE 'anonymous_public_view_secure'
    END,
    v_client_ip,
    v_user_agent,
    ARRAY['public_fields_only_no_contact']
  );

  IF v_access_count > 15 THEN
    INSERT INTO public.security_events (
      user_id,
      event_type,
      event_details,
      ip_address
    ) VALUES (
      auth.uid(),
      'suspicious_public_access',
      jsonb_build_object(
        'table', 'company_profiles_public',
        'access_count', v_access_count,
        'time_window', '5_minutes',
        'user_agent', v_user_agent,
        'security_concern', 'high_frequency_public_data_access'
      ),
      v_client_ip
    );
  END IF;

  RETURN NEW;
END;
$function$;

-- Fix trigger_cleanup_check
CREATE OR REPLACE FUNCTION public.trigger_cleanup_check()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $function$
BEGIN
  IF (SELECT COUNT(*) % 1000 FROM public.security_events) = 0 THEN
    PERFORM public.cleanup_old_sensitive_data();
  END IF;
  RETURN NEW;
END;
$function$;

-- Fix update_secure_interview_sessions_updated_at
CREATE OR REPLACE FUNCTION public.update_secure_interview_sessions_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;

-- Fix update_voice_interactions_updated_at
CREATE OR REPLACE FUNCTION public.update_voice_interactions_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;