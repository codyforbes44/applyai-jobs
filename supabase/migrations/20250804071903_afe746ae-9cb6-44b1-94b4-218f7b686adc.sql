-- Enable RLS on the spatial_ref_sys table
ALTER TABLE public.spatial_ref_sys ENABLE ROW LEVEL SECURITY;

-- Create a policy to allow public read access to spatial reference systems
-- This is typically a reference table that should be readable by all users
CREATE POLICY "Allow public read access to spatial reference systems" 
ON public.spatial_ref_sys 
FOR SELECT 
USING (true);

-- Restrict write access to authenticated users only (if needed)
CREATE POLICY "Restrict write access to spatial reference systems" 
ON public.spatial_ref_sys 
FOR ALL 
USING (false)
WITH CHECK (false);