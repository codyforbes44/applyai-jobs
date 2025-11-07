-- Add 'xai' as a valid AI provider option
-- This migration updates the ai_settings table to accept xAI as a provider

-- Check if the column is using an enum type or text with check constraint
-- Since we're using text, we'll update the check constraint if it exists
-- or ensure the column accepts 'xai' as a value

-- If there's a check constraint, drop it first
DO $$ 
BEGIN
  -- Drop existing check constraint if it exists
  IF EXISTS (
    SELECT 1 
    FROM pg_constraint 
    WHERE conname = 'ai_settings_default_ai_provider_check'
  ) THEN
    ALTER TABLE public.ai_settings 
    DROP CONSTRAINT ai_settings_default_ai_provider_check;
  END IF;
END $$;

-- Add new check constraint that includes xAI
ALTER TABLE public.ai_settings
ADD CONSTRAINT ai_settings_default_ai_provider_check 
CHECK (default_ai_provider IN ('openai', 'anthropic', 'applyai', 'xai'));

-- Add comment explaining the provider options
COMMENT ON COLUMN public.ai_settings.default_ai_provider IS 
'AI provider to use for all AI-powered features. Options: openai (GPT-4.1), anthropic (Claude Sonnet), applyai (Custom GPT), xai (Grok-4)';