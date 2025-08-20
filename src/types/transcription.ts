// Unified transcription types and interfaces
export interface SpeakerInfo {
  id: string;
  name?: string;
  voiceprint?: string;
  confidence: number;
}

export interface SentimentAnalysis {
  score: number; // -1 to 1 (-1 = very negative, 0 = neutral, 1 = very positive)
  magnitude: number; // 0 to 1 (intensity of sentiment)
  label: 'positive' | 'negative' | 'neutral';
  confidence: number;
}

export interface TranscriptEntry {
  id: string;
  timestamp: Date;
  speaker: 'user' | 'ai';
  text: string;
  isPartial?: boolean;
  confidence?: number;
  sentiment?: SentimentAnalysis;
  speakerInfo?: SpeakerInfo;
  metadata?: {
    duration?: number;
    source?: string;
    processingTime?: number;
    wordCount?: number;
    keyPhrases?: string[];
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
  sentimentAnalytics: {
    overallSentiment: SentimentAnalysis;
    userSentiment: SentimentAnalysis;
    aiSentiment: SentimentAnalysis;
    sentimentTrend: { timestamp: Date; sentiment: number }[];
  };
  speakerAnalytics: {
    identifiedSpeakers: SpeakerInfo[];
    speakerDistribution: { [speakerId: string]: number };
    speakerSwitches: number;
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