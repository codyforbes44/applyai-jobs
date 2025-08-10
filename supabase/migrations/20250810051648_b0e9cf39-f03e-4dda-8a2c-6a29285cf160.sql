-- Create interviews table with proper structure
CREATE TABLE public.interviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled', 'in_progress')),
  interview_type TEXT NOT NULL DEFAULT 'initial' CHECK (interview_type IN ('initial', 'technical', 'final')),
  notes TEXT,
  score INTEGER CHECK (score >= 0 AND score <= 100),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.interviews ENABLE ROW LEVEL SECURITY;

-- Create policies for interviews
CREATE POLICY "Admins and HR can view all interviews" 
ON public.interviews 
FOR SELECT 
USING (has_role('admin') OR has_role('hr'));

CREATE POLICY "Admins and HR can create interviews" 
ON public.interviews 
FOR INSERT 
WITH CHECK (has_role('admin') OR has_role('hr'));

CREATE POLICY "Admins and HR can update interviews" 
ON public.interviews 
FOR UPDATE 
USING (has_role('admin') OR has_role('hr'));

CREATE POLICY "Admins and HR can delete interviews" 
ON public.interviews 
FOR DELETE 
USING (has_role('admin') OR has_role('hr'));

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_interviews_updated_at
BEFORE UPDATE ON public.interviews
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create bookmarks table for job bookmarking functionality
CREATE TABLE public.job_bookmarks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, job_id)
);

-- Enable RLS for bookmarks
ALTER TABLE public.job_bookmarks ENABLE ROW LEVEL SECURITY;

-- Create policies for bookmarks
CREATE POLICY "Users can manage their own bookmarks" 
ON public.job_bookmarks 
FOR ALL 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);