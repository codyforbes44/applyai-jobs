-- Create authors table for E-E-A-T authority building
CREATE TABLE public.authors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  bio TEXT,
  image_url TEXT,
  credentials TEXT[] DEFAULT '{}',
  expertise_areas TEXT[] DEFAULT '{}',
  social_profiles JSONB DEFAULT '{}',
  job_title TEXT,
  years_experience INTEGER,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.authors ENABLE ROW LEVEL SECURITY;

-- Public read access for authors
CREATE POLICY "Anyone can view active authors"
ON public.authors
FOR SELECT
USING (is_active = true);

-- Admins can manage authors
CREATE POLICY "Admins can manage authors"
ON public.authors
FOR ALL
USING (current_user_has_admin_role())
WITH CHECK (current_user_has_admin_role());

-- Create content_authors junction table
CREATE TABLE public.content_authors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id UUID NOT NULL,
  author_id UUID REFERENCES public.authors(id) ON DELETE CASCADE,
  content_type TEXT NOT NULL, -- 'job', 'blog', 'page', etc.
  role TEXT DEFAULT 'author', -- 'author', 'reviewer', 'editor'
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(content_id, author_id, content_type)
);

-- Enable RLS
ALTER TABLE public.content_authors ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Anyone can view content authors"
ON public.content_authors
FOR SELECT
USING (true);

-- Admins can manage content authors
CREATE POLICY "Admins can manage content authors"
ON public.content_authors
FOR ALL
USING (current_user_has_admin_role())
WITH CHECK (current_user_has_admin_role());

-- Create indexes for performance
CREATE INDEX idx_authors_slug ON public.authors(slug);
CREATE INDEX idx_authors_active ON public.authors(is_active);
CREATE INDEX idx_content_authors_content ON public.content_authors(content_id, content_type);
CREATE INDEX idx_content_authors_author ON public.content_authors(author_id);

-- Create trigger for updated_at
CREATE TRIGGER update_authors_updated_at
BEFORE UPDATE ON public.authors
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample authors for the Apply AI team
INSERT INTO public.authors (name, slug, bio, job_title, credentials, expertise_areas, social_profiles, years_experience, image_url) VALUES
(
  'Dr. Sarah Chen',
  'sarah-chen',
  'Leading cybersecurity expert with 15+ years experience in identity verification and fraud prevention. Former security architect at major financial institutions, specializing in multi-factor authentication systems.',
  'Chief Security Officer',
  ARRAY['PhD Computer Science - MIT', 'CISSP Certified', 'CEH Certified', 'Published author - 12 peer-reviewed papers'],
  ARRAY['Cybersecurity', 'Identity Verification', 'Fraud Prevention', 'MFA Systems'],
  '{"linkedin": "https://linkedin.com/in/sarah-chen", "twitter": "https://twitter.com/sarahchen_sec"}',
  15,
  '/authors/sarah-chen.jpg'
),
(
  'Michael Rodriguez',
  'michael-rodriguez',
  'AI and machine learning pioneer focused on ethical AI in recruitment. Led AI initiatives at Fortune 500 companies, ensuring bias-free hiring processes. 10+ years developing fair AI systems.',
  'Head of AI Development',
  ARRAY['MS Artificial Intelligence - Stanford', 'Google AI Certified', 'AWS ML Specialty', 'Speaker at AI Ethics Summit 2024'],
  ARRAY['AI Development', 'Machine Learning', 'Ethical AI', 'Recruitment Technology'],
  '{"linkedin": "https://linkedin.com/in/michael-rodriguez-ai", "github": "https://github.com/mrodriguez"}',
  10,
  '/authors/michael-rodriguez.jpg'
),
(
  'Emily Thompson',
  'emily-thompson',
  'HR technology strategist with deep expertise in applicant tracking systems and recruitment operations. Helped 500+ companies optimize their hiring processes through secure, efficient technology solutions.',
  'VP of Product Strategy',
  ARRAY['MBA - Harvard Business School', 'SHRM-SCP Certified', 'PHR Certified', 'Featured in HR Tech Today'],
  ARRAY['HR Technology', 'Recruitment Strategy', 'ATS Systems', 'Hiring Operations'],
  '{"linkedin": "https://linkedin.com/in/emily-thompson-hr"}',
  12,
  '/authors/emily-thompson.jpg'
);