-- Phase 1: Drop old ElevenLabs tables
DROP TABLE IF EXISTS voice_agent_interactions CASCADE;
DROP TABLE IF EXISTS voice_interactions CASCADE;

-- Phase 2: Create new simplified voice conversations table
CREATE TABLE voice_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id),
  anonymous_user_id text,
  conversation_id text NOT NULL,
  agent_id text NOT NULL,
  started_at timestamptz DEFAULT now(),
  ended_at timestamptz,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX idx_voice_conversations_user_id ON voice_conversations(user_id);
CREATE INDEX idx_voice_conversations_conversation_id ON voice_conversations(conversation_id);
CREATE INDEX idx_voice_conversations_started_at ON voice_conversations(started_at);

-- Enable RLS
ALTER TABLE voice_conversations ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own conversations"
  ON voice_conversations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own conversations"
  ON voice_conversations FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can update own conversations"
  ON voice_conversations FOR UPDATE
  USING (auth.uid() = user_id);