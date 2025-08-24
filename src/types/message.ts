// Message parsing type definitions

export interface ParsedMessage {
  speaker: 'user' | 'ai';
  text: string;
  isPartial: boolean;
  timestamp?: number;
}

export interface MessageParsingStrategy {
  name: string;
  priority: number;
  parse: (message: unknown) => ParsedMessage | null;
}

export interface MessageParsingResult {
  success: boolean;
  speaker?: 'user' | 'ai';
  text?: string;
  isPartial?: boolean;
  strategy?: string;
  confidence?: number;
}

export interface ElevenLabsMessage {
  type?: string;
  source?: string;
  message?: string;
  text?: string;
  content?: string;
  transcript?: string;
  partial?: boolean;
  timestamp?: number;
  [key: string]: unknown;
}