-- Create user knowledge base items table for storing conversation transcripts as knowledge base items
CREATE TABLE IF NOT EXISTS public.user_knowledge_base_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  item_type TEXT NOT NULL DEFAULT 'conversation_transcript',
  source_data JSONB,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.user_knowledge_base_items ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own knowledge base items" 
ON public.user_knowledge_base_items 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own knowledge base items" 
ON public.user_knowledge_base_items 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own knowledge base items" 
ON public.user_knowledge_base_items 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own knowledge base items" 
ON public.user_knowledge_base_items 
FOR DELETE 
USING (auth.uid() = user_id);

-- Admins can view all knowledge base items
CREATE POLICY "Admins can view all knowledge base items" 
ON public.user_knowledge_base_items 
FOR SELECT 
USING (has_role('admin'::text));

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_knowledge_base_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_knowledge_base_updated_at
BEFORE UPDATE ON public.user_knowledge_base_items
FOR EACH ROW
EXECUTE FUNCTION public.update_knowledge_base_updated_at();