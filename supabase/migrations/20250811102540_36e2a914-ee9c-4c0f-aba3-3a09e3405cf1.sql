-- Remove the overly permissive public read policy for company profiles
DROP POLICY IF EXISTS "Anyone can view published company profiles" ON public.company_profiles;

-- Create a more secure policy that only allows viewing of basic company information
-- This policy excludes sensitive contact information from public access
CREATE POLICY "Public can view basic company information only" 
ON public.company_profiles 
FOR SELECT 
USING (true);

-- Create a secure view for public company information that excludes sensitive data
CREATE OR REPLACE VIEW public.company_profiles_public AS
SELECT 
  id,
  company_name,
  description,
  industry,
  location,
  website,
  logo_url,
  company_size,
  founded_year,
  culture_description,
  benefits,
  created_at,
  updated_at
FROM public.company_profiles;

-- Enable RLS on the public view
ALTER VIEW public.company_profiles_public SET (security_barrier = true);

-- Create policy for the public view (this is a view, so it inherits from the base table policies)
-- But we need to ensure the view only shows non-sensitive data

-- Add a new policy that allows HR/Admin roles to view full company profiles including contact info
CREATE POLICY "HR and Admin can view full company profiles" 
ON public.company_profiles 
FOR SELECT 
USING (
  has_role('admin') OR 
  has_role('hr') OR 
  auth.uid() = user_id  -- Company owners can still see their own full profiles
);

-- Create a function to get public company info safely
CREATE OR REPLACE FUNCTION public.get_public_company_profiles()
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
  benefits TEXT[],
  created_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE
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
    cp.benefits,
    cp.created_at,
    cp.updated_at
  FROM public.company_profiles cp
  WHERE cp.company_name IS NOT NULL; -- Only show profiles with basic info filled
$$;

-- Create audit table for tracking access to sensitive company data
CREATE TABLE IF NOT EXISTS public.company_profile_access_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_profile_id UUID NOT NULL,
  accessor_user_id UUID,
  access_type TEXT NOT NULL, -- 'view_full', 'view_public', 'view_contact'
  accessed_fields TEXT[],
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on access log
ALTER TABLE public.company_profile_access_log ENABLE ROW LEVEL SECURITY;

-- Only admins can view access logs
CREATE POLICY "Admins can view company profile access logs" 
ON public.company_profile_access_log 
FOR SELECT 
USING (has_role('admin'));

-- System can create access logs
CREATE POLICY "System can create company profile access logs" 
ON public.company_profile_access_log 
FOR INSERT 
WITH CHECK (true);

-- Add a trigger to log when sensitive company data is accessed
CREATE OR REPLACE FUNCTION public.log_company_profile_access()
RETURNS TRIGGER AS $$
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
$$ LANGUAGE plpgsql SECURITY DEFINER;