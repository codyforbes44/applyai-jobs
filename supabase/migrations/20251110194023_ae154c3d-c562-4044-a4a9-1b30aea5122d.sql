-- ============================================
-- Fix embed_rate_limits table
-- ============================================

-- Add user_id column for authenticated user rate limiting
ALTER TABLE embed_rate_limits 
ADD COLUMN user_id TEXT;

-- Add endpoint column to track which function was called
ALTER TABLE embed_rate_limits 
ADD COLUMN endpoint TEXT DEFAULT 'unknown' NOT NULL;

-- Add indexes for efficient queries
CREATE INDEX idx_embed_rate_limits_user_endpoint 
ON embed_rate_limits(user_id, endpoint, window_start DESC) 
WHERE user_id IS NOT NULL;

CREATE INDEX idx_embed_rate_limits_ip_endpoint 
ON embed_rate_limits(ip_address, endpoint, window_start DESC) 
WHERE ip_address IS NOT NULL;

-- Add comments for documentation
COMMENT ON COLUMN embed_rate_limits.user_id IS 'Authenticated user ID for user-based rate limiting';
COMMENT ON COLUMN embed_rate_limits.endpoint IS 'Edge function endpoint name';

-- ============================================
-- Fix voice_interactions table
-- ============================================

-- Add conversation_id for ElevenLabs conversation tracking
ALTER TABLE voice_interactions 
ADD COLUMN conversation_id TEXT;

-- Add agent_id for tracking which ElevenLabs agent was used
ALTER TABLE voice_interactions 
ADD COLUMN agent_id TEXT;

-- Add event_type for different interaction events
ALTER TABLE voice_interactions 
ADD COLUMN event_type TEXT DEFAULT 'voice_interaction' NOT NULL;

-- Add metadata for structured context (separate from quality_metrics)
ALTER TABLE voice_interactions 
ADD COLUMN metadata JSONB DEFAULT '{}'::jsonb;

-- Add indexes for efficient queries
CREATE INDEX idx_voice_interactions_conversation 
ON voice_interactions(conversation_id) 
WHERE conversation_id IS NOT NULL;

CREATE INDEX idx_voice_interactions_agent 
ON voice_interactions(agent_id, created_at DESC) 
WHERE agent_id IS NOT NULL;

CREATE INDEX idx_voice_interactions_event_type 
ON voice_interactions(event_type, created_at DESC);

CREATE INDEX idx_voice_interactions_user_event 
ON voice_interactions(user_id, event_type, created_at DESC) 
WHERE user_id IS NOT NULL;

-- Add comments for documentation
COMMENT ON COLUMN voice_interactions.conversation_id IS 'ElevenLabs conversation ID';
COMMENT ON COLUMN voice_interactions.agent_id IS 'ElevenLabs agent ID used';
COMMENT ON COLUMN voice_interactions.event_type IS 'Type of voice interaction event';
COMMENT ON COLUMN voice_interactions.metadata IS 'Additional structured context for the interaction';