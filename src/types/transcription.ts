// Unified transcription types and interfaces
export interface TranscriptEntry {
  id: string;
  timestamp: Date;
  speaker: 'user' | 'ai';
  text: string;
  isPartial?: boolean;
  confidence?: number;
  metadata?: {
    duration?: number;
    source?: string;
    processingTime?: number;
  };
}

export interface TranscriptionSession {
  id: string;
  startTime: Date;
  endTime?: Date;
  entries: TranscriptEntry[];
  metadata: {
    jobId?: string;
    sessionType: 'interview' | 'conversation' | 'call';
    provider: 'elevenlabs' | 'openai' | 'native';
    totalDuration?: number;
    wordCount?: number;
  };
}

export interface TranscriptionConfig {
  isActive: boolean;
  enableCaching?: boolean;
  maxCacheEntries?: number;
  confidenceThreshold?: number;
  filterSystemMessages?: boolean;
  minTextLength?: number;
}

export interface TranscriptionCache {
  get(sessionId: string): TranscriptEntry[] | null;
  set(sessionId: string, entries: TranscriptEntry[]): void;
  clear(sessionId?: string): void;
  size(): number;
}

export interface TranscriptionAnalytics {
  totalEntries: number;
  averageConfidence: number;
  speakingTime: {
    user: number;
    ai: number;
  };
  conversationMetrics: {
    exchanges: number;
    averageResponseTime: number;
    interruptions: number;
  };
}

// Message parsing types for ElevenLabs
export interface ElevenLabsMessage {
  type?: string;
  source?: 'user' | 'ai' | 'agent' | 'assistant' | 'human';
  message?: string;
  text?: string;
  content?: string;
  transcript?: string;
  partial?: boolean;
  timestamp?: string | Date;
  confidence?: number;
  [key: string]: any; // Allow additional properties
}

export interface MessageParsingResult {
  success: boolean;
  speaker?: 'user' | 'ai';
  text?: string;
  isPartial?: boolean;
  confidence?: number;
  strategy?: string;
}