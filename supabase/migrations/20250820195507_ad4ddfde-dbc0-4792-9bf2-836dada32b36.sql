-- Add anonymous_user_id to voice_agent_interactions and link to anonymous_users
DO $$
BEGIN
  -- Add column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'voice_agent_interactions' 
      AND column_name = 'anonymous_user_id'
  ) THEN
    ALTER TABLE public.voice_agent_interactions
      ADD COLUMN anonymous_user_id uuid NULL;
  END IF;

  -- Add foreign key constraint if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.constraint_column_usage 
    WHERE table_schema = 'public' 
      AND table_name = 'voice_agent_interactions' 
      AND constraint_name = 'voice_agent_interactions_anonymous_user_id_fkey'
  ) THEN
    ALTER TABLE public.voice_agent_interactions
      ADD CONSTRAINT voice_agent_interactions_anonymous_user_id_fkey
      FOREIGN KEY (anonymous_user_id)
      REFERENCES public.anonymous_users(id)
      ON DELETE SET NULL;
  END IF;
END
$$;

-- Index to speed up lookups by anonymous user
CREATE INDEX IF NOT EXISTS idx_voice_agent_interactions_anonymous_user 
  ON public.voice_agent_interactions(anonymous_user_id);
