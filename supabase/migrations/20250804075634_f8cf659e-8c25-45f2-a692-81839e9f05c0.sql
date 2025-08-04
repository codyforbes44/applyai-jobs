-- Allow public read access to ai_settings for admin interface
-- This enables viewing and managing AI settings in the admin panel

-- First drop the existing restrictive policies
DROP POLICY IF EXISTS "Allow authenticated read access" ON public.ai_settings;
DROP POLICY IF EXISTS "Allow authenticated write access" ON public.ai_settings;

-- Create policies that allow access without authentication for admin panel
CREATE POLICY "Allow public read access to ai_settings" 
ON public.ai_settings 
FOR SELECT 
TO public
USING (true);

CREATE POLICY "Allow public write access to ai_settings" 
ON public.ai_settings 
FOR ALL 
TO public
USING (true)
WITH CHECK (true);