-- Add job_id to interview_sessions if not exists
ALTER TABLE interview_sessions 
ADD COLUMN IF NOT EXISTS job_id UUID REFERENCES jobs(id);

-- Add interview_count to jobs table
ALTER TABLE jobs 
ADD COLUMN IF NOT EXISTS interview_count INTEGER DEFAULT 0;

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_interview_sessions_job_id ON interview_sessions(job_id);

-- Create trigger to increment interview_count
CREATE OR REPLACE FUNCTION increment_interview_count()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.job_id IS NOT NULL THEN
    UPDATE jobs 
    SET interview_count = interview_count + 1 
    WHERE id = NEW.job_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists and recreate
DROP TRIGGER IF EXISTS on_interview_session_created ON interview_sessions;
CREATE TRIGGER on_interview_session_created
AFTER INSERT ON interview_sessions
FOR EACH ROW
EXECUTE FUNCTION increment_interview_count();

-- Create view for legacy applications data
CREATE OR REPLACE VIEW job_interviews_view AS
SELECT 
  i.id,
  i.job_id,
  i.application_id,
  i.status,
  i.created_at,
  i.started_at,
  i.completed_at,
  i.duration_minutes,
  i.score,
  i.feedback,
  c.conversation_id,
  c.full_transcript as interview_transcript,
  c.summary as interview_summary,
  c.skills_mentioned,
  c.job_interests
FROM interview_sessions i
LEFT JOIN conversation_transcripts c ON i.id::text = c.conversation_id;

COMMENT ON VIEW job_interviews_view IS 'Unified view of interview sessions with conversation data';