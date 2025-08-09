-- Create company_profiles table
CREATE TABLE public.company_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  company_name TEXT NOT NULL,
  description TEXT,
  industry TEXT,
  company_size TEXT,
  website TEXT,
  logo_url TEXT,
  location TEXT,
  founded_year INTEGER,
  benefits TEXT[],
  culture_description TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable Row Level Security
ALTER TABLE public.company_profiles ENABLE ROW LEVEL SECURITY;

-- Create policies for company profiles
CREATE POLICY "Employers can view their own company profile" 
ON public.company_profiles 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Employers can create their own company profile" 
ON public.company_profiles 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Employers can update their own company profile" 
ON public.company_profiles 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Employers can delete their own company profile" 
ON public.company_profiles 
FOR DELETE 
USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view published company profiles"
ON public.company_profiles
FOR SELECT
USING (true);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_company_profiles_updated_at
BEFORE UPDATE ON public.company_profiles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();