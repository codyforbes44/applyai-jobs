-- Add completed_at column to interviews table
ALTER TABLE public.interviews 
ADD COLUMN completed_at TIMESTAMP WITH TIME ZONE;

-- Add index for efficient date range queries (used by useHiringStats)
CREATE INDEX idx_interviews_completed_at 
ON public.interviews(completed_at) 
WHERE completed_at IS NOT NULL;

-- Add composite index for status + completed_at queries
CREATE INDEX idx_interviews_status_completed 
ON public.interviews(status, completed_at);

-- Create trigger function to auto-set completed_at
CREATE OR REPLACE FUNCTION set_interview_completed_at()
RETURNS TRIGGER AS $$
BEGIN
  -- If status changes to 'completed' and completed_at is not set
  IF NEW.status = 'completed' AND OLD.status != 'completed' AND NEW.completed_at IS NULL THEN
    NEW.completed_at = NOW();
  END IF;
  
  -- If status changes from 'completed' to something else, clear completed_at
  IF NEW.status != 'completed' AND OLD.status = 'completed' THEN
    NEW.completed_at = NULL;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Attach trigger to interviews table
CREATE TRIGGER interview_completed_at_trigger
  BEFORE UPDATE ON public.interviews
  FOR EACH ROW
  EXECUTE FUNCTION set_interview_completed_at();

-- Backfill existing completed interviews with their updated_at timestamp
UPDATE public.interviews 
SET completed_at = updated_at 
WHERE status = 'completed' AND completed_at IS NULL;

-- Add helpful comment
COMMENT ON COLUMN public.interviews.completed_at IS 'Timestamp when interview status changed to completed. Auto-set by trigger.';