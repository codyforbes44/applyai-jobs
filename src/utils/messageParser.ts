import type { ElevenLabsMessage, MessageParsingResult } from '@/types/message';
import { logger } from './logger';

// Simplified message parsing with only 4 core strategies
export class ElevenLabsMessageParser {
  private static instance: ElevenLabsMessageParser;

  static getInstance(): ElevenLabsMessageParser {
    if (!ElevenLabsMessageParser.instance) {
      ElevenLabsMessageParser.instance = new ElevenLabsMessageParser();
    }
    return ElevenLabsMessageParser.instance;
  }

  parse(message: ElevenLabsMessage): MessageParsingResult {
    logger.debug('🔍 Parsing message:', {
      type: message.type,
      source: message.source,
      hasMessage: !!message.message,
      hasText: !!message.text,
      allKeys: Object.keys(message)
    });

    // Strategy 1: Direct message types (most reliable)
    const typeResult = this.parseByMessageType(message);
    if (typeResult.success) {
    logger.debug('✅ Strategy 1 (message type) succeeded:', { strategy: typeResult.strategy });
      return typeResult;
    }

    // Strategy 2: Source-based detection (common pattern)
    const sourceResult = this.parseBySource(message);
    if (sourceResult.success) {
      logger.debug('✅ Strategy 2 (source) succeeded:', { strategy: sourceResult.strategy });
      return sourceResult;
    }

    // Strategy 3: Content field fallback (generic)
    const contentResult = this.parseByContent(message);
    if (contentResult.success) {
      logger.debug('✅ Strategy 3 (content) succeeded:', { strategy: contentResult.strategy });
      return contentResult;
    }

    // Strategy 4: Best-effort extraction (last resort)
    const fallbackResult = this.parseFallback(message);
    if (fallbackResult.success) {
      logger.debug('✅ Strategy 4 (fallback) succeeded:', { strategy: fallbackResult.strategy });
      return fallbackResult;
    }

    logger.warn('❌ All parsing strategies failed for message:', message);
    return { success: false };
  }

  private parseByMessageType(message: ElevenLabsMessage): MessageParsingResult {
    // User transcript types
    if (message.type === 'user_transcript' || 
        message.type === 'user_speech_transcript' || 
        message.type === 'speech_transcript') {
      const text = message.transcript || message.message || message.text || message.content;
      if (text?.trim()) {
        return {
          success: true,
          speaker: 'user',
          text: text.trim(),
          isPartial: false,
          strategy: 'message_type_user'
        };
      }
    }

    // AI response types
    if (message.type === 'agent_response' || 
        message.type === 'ai_response' || 
        message.type === 'assistant_response' || 
        message.type === 'tts_response') {
      const text = message.message || message.text || message.content || message.transcript;
      if (text?.trim()) {
        return {
          success: true,
          speaker: 'ai',
          text: text.trim(),
          isPartial: message.partial === true,
          strategy: 'message_type_ai'
        };
      }
    }

    // Generic message type
    if (message.type === 'message' && message.message) {
      const speaker = (message.source === 'agent' || message.source === 'ai') ? 'ai' : 'user';
      return {
        success: true,
        speaker,
        text: message.message.trim(),
        isPartial: message.partial === true,
        strategy: 'message_type_generic'
      };
    }

    return { success: false };
  }

  private parseBySource(message: ElevenLabsMessage): MessageParsingResult {
    if (!message.source) return { success: false };

    const text = message.message || message.transcript || message.text || message.content;
    if (!text?.trim()) return { success: false };

    // User sources
    if (message.source === 'user' || message.source === 'human') {
      return {
        success: true,
        speaker: 'user',
        text: text.trim(),
        isPartial: message.partial === true,
        strategy: 'source_user'
      };
    }

    // AI sources
    if (message.source === 'ai' || message.source === 'agent' || message.source === 'assistant') {
      return {
        success: true,
        speaker: 'ai',
        text: text.trim(),
        isPartial: message.partial === true,
        strategy: 'source_ai'
      };
    }

    return { success: false };
  }

  private parseByContent(message: ElevenLabsMessage): MessageParsingResult {
    // Try to extract content from various fields
    const textFields = ['message', 'text', 'content', 'transcript'];
    
    for (const field of textFields) {
      const text = message[field];
      if (text && typeof text === 'string' && text.trim().length > 2) {
        // Determine speaker from available hints
        let speaker: 'user' | 'ai' = 'user'; // default to user
        
        if (message.source === 'ai' || message.source === 'agent' || message.source === 'assistant' ||
            message.from === 'agent' || message.role === 'assistant') {
          speaker = 'ai';
        }

        return {
          success: true,
          speaker,
          text: text.trim(),
          isPartial: message.partial === true,
          strategy: `content_${field}`
        };
      }
    }

    return { success: false };
  }

  private parseFallback(message: ElevenLabsMessage): MessageParsingResult {
    // Last resort: look for any text content
    const allFields = Object.keys(message);
    
    for (const field of allFields) {
      const value = message[field];
      if (value && typeof value === 'string' && value.trim().length > 2) {
        // Skip obviously non-content fields
        const skipFields = ['type', 'source', 'timestamp', 'id', 'version'];
        if (skipFields.includes(field.toLowerCase())) {
          continue;
        }

        return {
          success: true,
          speaker: 'ai', // Default to AI for fallback
          text: `[${field}] ${value.trim()}`,
          isPartial: false,
          strategy: `fallback_${field}`
        };
      }
    }

    return { success: false };
  }
}

// Singleton instance
export const messageParser = ElevenLabsMessageParser.getInstance();