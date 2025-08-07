-- Update the check constraint to allow 'zephel' as a valid AI provider
ALTER TABLE public.ai_settings 
DROP CONSTRAINT IF EXISTS ai_settings_default_ai_provider_check;

ALTER TABLE public.ai_settings 
ADD CONSTRAINT ai_settings_default_ai_provider_check 
CHECK (default_ai_provider IN ('openai', 'anthropic', 'zephel'));