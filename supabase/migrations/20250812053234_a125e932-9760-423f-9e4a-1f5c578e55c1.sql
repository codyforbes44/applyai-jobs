-- Enable Row Level Security on company_profiles_public view
ALTER TABLE public.company_profiles_public ENABLE ROW LEVEL SECURITY;

-- Create RLS policy to allow authenticated users to read public company profiles
CREATE POLICY "Authenticated users can read public company profiles"
ON public.company_profiles_public
FOR SELECT
TO authenticated
USING (true);

-- Create RLS policy to allow service role access for API functions
CREATE POLICY "Service role can access public company profiles"
ON public.company_profiles_public
FOR SELECT
TO service_role
USING (true);

-- Optional: Allow anonymous access for specific use cases (e.g., public company directory)
-- This policy can be removed if you want to restrict to authenticated users only
CREATE POLICY "Anonymous users can read basic company info"
ON public.company_profiles_public
FOR SELECT
TO anon
USING (true);