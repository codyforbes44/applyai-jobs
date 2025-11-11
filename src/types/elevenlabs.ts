// ElevenLabs Conversational AI Event Types
export interface ElevenLabsConversationEvent extends Event {
  detail?: {
    conversationId?: string;
    conversation_id?: string;
  };
}

export interface ElevenLabsMessageEvent extends Event {
  detail?: {
    text?: string;
    message?: string;
    role?: string;
    source?: string;
  };
}

export interface ElevenLabsEndEvent extends Event {
  detail?: Record<string, unknown>;
}

// Voice Conversation Metadata Structure
export interface VoiceConversationMetadata {
  transcript?: TranscriptMessageData[];
  transcription_completed_at?: string;
  voice_removed_at?: string;
  [key: string]: unknown; // Allow additional properties
}

export interface TranscriptMessageData {
  role: 'user' | 'agent';
  text?: string;
  message?: string;
  timestamp?: string;
}
