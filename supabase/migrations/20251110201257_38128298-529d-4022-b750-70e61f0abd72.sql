-- Remove 'zephel' from ai_settings valid providers constraint
-- This removes the ZEPHEL AI provider option from the database

ALTER TABLE public.ai_settings 
DROP CONSTRAINT IF EXISTS ai_settings_default_ai_provider_check;

ALTER TABLE public.ai_settings 
ADD CONSTRAINT ai_settings_default_ai_provider_check 
CHECK (default_ai_provider IN ('openai', 'anthropic', 'xai'));

COMMENT ON CONSTRAINT ai_settings_default_ai_provider_check ON public.ai_settings 
IS 'Removed zephel provider - only openai, anthropic, and xai are supported';