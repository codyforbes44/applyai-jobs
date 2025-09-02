-- Enable RLS on the public table to fix the security warning
ALTER TABLE public.company_profiles_public ENABLE ROW LEVEL SECURITY;

-- Create a permissive policy for read-only access since this table contains no sensitive data
CREATE POLICY "Public read access to company profiles public" 
ON public.company_profiles_public 
FOR SELECT 
USING (true);