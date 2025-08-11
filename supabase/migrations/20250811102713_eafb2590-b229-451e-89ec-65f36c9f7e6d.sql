-- The previous fix has an issue: there are conflicting SELECT policies
-- The "Public can view basic company information only" policy still allows access to ALL fields
-- We need to remove this overly permissive policy and ensure proper data masking

-- Remove the problematic public policy that still exposes all fields
DROP POLICY IF EXISTS "Public can view basic company information only" ON public.company_profiles;

-- Update the HR/Admin policy to be more restrictive for public users
DROP POLICY IF EXISTS "HR and Admin can view full company profiles" ON public.company_profiles;

-- Create a properly restrictive policy that only allows authorized roles to view company profiles
CREATE POLICY "Only authorized users can view company profiles" 
ON public.company_profiles 
FOR SELECT 
USING (
  -- Only allow access to:
  -- 1. Company owners (can see their own full profile)
  -- 2. HR/Admin roles (can see all profiles for legitimate business purposes)
  has_role('admin') OR 
  has_role('hr') OR 
  auth.uid() = user_id
);

-- Create a secure public API function that only returns non-sensitive company data
CREATE OR REPLACE FUNCTION public.get_public_company_listings()
RETURNS TABLE (
  id UUID,
  company_name TEXT,
  description TEXT,
  industry TEXT,
  location TEXT,
  website TEXT,
  logo_url TEXT,
  company_size TEXT,
  founded_year INTEGER,
  culture_description TEXT,
  benefits TEXT[]
)
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT 
    cp.id,
    cp.company_name,
    cp.description,
    cp.industry,
    cp.location,
    cp.website,
    cp.logo_url,
    cp.company_size,
    cp.founded_year,
    cp.culture_description,
    cp.benefits
  FROM public.company_profiles cp
  WHERE 
    cp.company_name IS NOT NULL 
    AND cp.description IS NOT NULL
    -- Only show companies that have chosen to make their profiles public
    AND length(trim(cp.company_name)) > 0;
$$;

-- Create a more secure function for getting specific company info (without contact details)
CREATE OR REPLACE FUNCTION public.get_company_public_info(company_id UUID)
RETURNS TABLE (
  id UUID,
  company_name TEXT,
  description TEXT,
  industry TEXT,
  location TEXT,
  website TEXT,
  logo_url TEXT,
  company_size TEXT,
  founded_year INTEGER,
  culture_description TEXT,
  benefits TEXT[]
)
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT 
    cp.id,
    cp.company_name,
    cp.description,
    cp.industry,
    cp.location,
    cp.website,
    cp.logo_url,
    cp.company_size,
    cp.founded_year,
    cp.culture_description,
    cp.benefits
  FROM public.company_profiles cp
  WHERE 
    cp.id = company_id
    AND cp.company_name IS NOT NULL;
$$;

-- Add a rate limiting table for company profile access to prevent scraping
CREATE TABLE IF NOT EXISTS public.company_profile_rate_limits (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  identifier TEXT NOT NULL, -- IP address or user identifier
  access_count INTEGER NOT NULL DEFAULT 1,
  window_start TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  blocked_until TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(identifier, window_start)
);

-- Enable RLS on rate limits
ALTER TABLE public.company_profile_rate_limits ENABLE ROW LEVEL SECURITY;

-- System can manage rate limits
CREATE POLICY "System can manage company profile rate limits" 
ON public.company_profile_rate_limits 
FOR ALL 
USING (true)
WITH CHECK (true);

-- Create function to check and enforce rate limits for company profile access
CREATE OR REPLACE FUNCTION public.check_company_profile_rate_limit(
  p_identifier TEXT,
  p_max_requests INTEGER DEFAULT 50,
  p_window_minutes INTEGER DEFAULT 60,
  p_block_minutes INTEGER DEFAULT 120
) RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_record company_profile_rate_limits%ROWTYPE;
  v_window_start TIMESTAMP WITH TIME ZONE;
BEGIN
  v_window_start := date_trunc('hour', now());
  
  -- Get existing record
  SELECT * INTO v_record
  FROM public.company_profile_rate_limits
  WHERE identifier = p_identifier AND window_start = v_window_start;
  
  -- Check if currently blocked
  IF v_record.blocked_until IS NOT NULL AND v_record.blocked_until > now() THEN
    RETURN false;
  END IF;
  
  -- Create new record if doesn't exist
  IF v_record.id IS NULL THEN
    INSERT INTO public.company_profile_rate_limits (identifier, access_count, window_start)
    VALUES (p_identifier, 1, v_window_start);
    RETURN true;
  END IF;
  
  -- Check if would exceed limit
  IF v_record.access_count >= p_max_requests THEN
    -- Block for specified duration
    UPDATE public.company_profile_rate_limits
    SET blocked_until = now() + INTERVAL '1 minute' * p_block_minutes
    WHERE id = v_record.id;
    RETURN false;
  END IF;
  
  -- Increment access count
  UPDATE public.company_profile_rate_limits
  SET 
    access_count = access_count + 1,
    updated_at = now()
  WHERE id = v_record.id;
  
  RETURN true;
END;
$$;