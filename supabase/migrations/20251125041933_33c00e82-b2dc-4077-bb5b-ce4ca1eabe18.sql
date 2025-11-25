-- Create employer interview transcripts table
CREATE TABLE IF NOT EXISTS public.employer_interview_transcripts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  employer_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  transcript_text TEXT,
  audio_url TEXT,
  video_url TEXT,
  duration_seconds INTEGER,
  question_responses JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'recording' CHECK (status IN ('recording', 'processing', 'complete'))
);

-- Enable RLS
ALTER TABLE public.employer_interview_transcripts ENABLE ROW LEVEL SECURITY;

-- Employers can manage their own interview transcripts
CREATE POLICY "Employers can manage their own transcripts"
  ON public.employer_interview_transcripts
  FOR ALL
  USING (auth.uid() = employer_user_id)
  WITH CHECK (auth.uid() = employer_user_id);

-- Admins can view all transcripts
CREATE POLICY "Admins can view all employer transcripts"
  ON public.employer_interview_transcripts
  FOR SELECT
  USING (current_user_has_admin_role() OR has_role('hr'::text));

-- Create index for faster lookups
CREATE INDEX idx_employer_transcripts_job_id ON public.employer_interview_transcripts(job_id);
CREATE INDEX idx_employer_transcripts_employer_user_id ON public.employer_interview_transcripts(employer_user_id);
CREATE INDEX idx_employer_transcripts_status ON public.employer_interview_transcripts(status);

-- Create trigger for updated_at
CREATE TRIGGER update_employer_interview_transcripts_updated_at
  BEFORE UPDATE ON public.employer_interview_transcripts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Add market insights to jobs table
ALTER TABLE public.jobs 
  ADD COLUMN IF NOT EXISTS market_insights JSONB DEFAULT NULL;

-- Create index for market insights queries
CREATE INDEX IF NOT EXISTS idx_jobs_market_insights ON public.jobs USING GIN(market_insights);

COMMENT ON TABLE public.employer_interview_transcripts IS 'Stores comprehensive employer interviews (60-120 page transcripts) for cross-referencing with candidate responses';
COMMENT ON COLUMN public.employer_interview_transcripts.question_responses IS 'Array of question/response pairs with metadata: [{questionId, question, response, duration, timestamp}]';
COMMENT ON COLUMN public.jobs.market_insights IS 'Market data including salary ranges, demand scores, growth trends, and regional availability';