-- Fix search_path for the xml_job_feeds trigger function
CREATE OR REPLACE FUNCTION public.update_xml_job_feeds_updated_at()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;