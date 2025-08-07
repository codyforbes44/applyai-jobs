-- Create rate limiting table for external embeds
CREATE TABLE IF NOT EXISTS public.embed_rate_limits (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  origin TEXT NOT NULL,
  ip_address INET,
  request_count INTEGER NOT NULL DEFAULT 1,
  window_start TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  blocked_until TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(origin, ip_address, window_start)
);

-- Enable RLS for embed rate limits
ALTER TABLE public.embed_rate_limits ENABLE ROW LEVEL SECURITY;

-- Create policy for system to manage rate limits
CREATE POLICY "System can manage embed rate limits" 
ON public.embed_rate_limits 
FOR ALL 
USING (true)
WITH CHECK (true);

-- Create function to check embed rate limits
CREATE OR REPLACE FUNCTION public.check_embed_rate_limit(
  p_origin TEXT,
  p_ip_address INET DEFAULT NULL,
  p_max_requests INTEGER DEFAULT 100,
  p_window_minutes INTEGER DEFAULT 60,
  p_block_minutes INTEGER DEFAULT 30
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_record embed_rate_limits%ROWTYPE;
  v_window_start timestamp with time zone;
BEGIN
  v_window_start := date_trunc('hour', now()) + 
    INTERVAL '1 hour' * floor(extract('epoch' from (now() - date_trunc('hour', now()))) / (p_window_minutes * 60));
  
  -- Get or create rate limit record
  SELECT * INTO v_record
  FROM public.embed_rate_limits
  WHERE origin = p_origin 
    AND (p_ip_address IS NULL OR ip_address = p_ip_address)
    AND window_start = v_window_start;
  
  -- Check if currently blocked
  IF v_record.blocked_until IS NOT NULL AND v_record.blocked_until > now() THEN
    RETURN false;
  END IF;
  
  -- Create new record if doesn't exist
  IF v_record.id IS NULL THEN
    INSERT INTO public.embed_rate_limits (origin, ip_address, request_count, window_start)
    VALUES (p_origin, p_ip_address, 1, v_window_start);
    RETURN true;
  END IF;
  
  -- Increment requests and check limit
  UPDATE public.embed_rate_limits
  SET 
    request_count = request_count + 1,
    updated_at = now(),
    blocked_until = CASE 
      WHEN request_count + 1 >= p_max_requests 
      THEN now() + INTERVAL '1 minute' * p_block_minutes
      ELSE NULL
    END
  WHERE id = v_record.id;
  
  -- Return whether request is allowed
  RETURN (v_record.request_count + 1) <= p_max_requests;
END;
$$;

-- Create trigger for updating updated_at
CREATE TRIGGER update_embed_rate_limits_updated_at
  BEFORE UPDATE ON public.embed_rate_limits
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_embed_rate_limits_origin ON public.embed_rate_limits(origin);
CREATE INDEX IF NOT EXISTS idx_embed_rate_limits_window ON public.embed_rate_limits(window_start);
CREATE INDEX IF NOT EXISTS idx_embed_rate_limits_blocked ON public.embed_rate_limits(blocked_until) WHERE blocked_until IS NOT NULL;