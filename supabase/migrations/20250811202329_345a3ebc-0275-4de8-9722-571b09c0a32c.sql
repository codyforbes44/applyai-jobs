-- Enable RLS on company_profiles_public table
ALTER TABLE public.company_profiles_public ENABLE ROW LEVEL SECURITY;

-- Create policy for public read access to basic company info only
CREATE POLICY "Allow public read access to basic company info"
ON public.company_profiles_public
FOR SELECT
USING (true);

-- Create audit function for public access tracking
CREATE OR REPLACE FUNCTION public.audit_company_public_access()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_client_ip TEXT;
  v_user_agent TEXT;
BEGIN
  -- Get client information from headers if available
  v_client_ip := coalesce(
    current_setting('request.headers', true)::json->>'x-forwarded-for',
    current_setting('request.headers', true)::json->>'x-real-ip',
    'unknown'
  );
  
  v_user_agent := coalesce(
    current_setting('request.headers', true)::json->>'user-agent',
    'unknown'
  );
  
  -- Log public access for monitoring
  INSERT INTO public.company_profile_access_log (
    company_profile_id,
    accessor_user_id,
    access_type,
    ip_address,
    user_agent,
    accessed_fields
  ) VALUES (
    NEW.id,
    auth.uid(), -- Will be NULL for unauthenticated access
    'public_view',
    v_client_ip::inet,
    v_user_agent,
    ARRAY['basic_info'] -- Only basic info is accessible
  );
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Don't fail the query if logging fails
    RETURN NEW;
END;
$$;

-- Create trigger for audit logging (only for SELECT operations)
-- Note: We'll track this in application code since triggers don't fire on SELECT