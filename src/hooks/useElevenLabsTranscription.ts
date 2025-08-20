import { useState, useEffect, useCallback } from 'react';
import { TranscriptEntry, TranscriptionConfig } from '@/types/transcription';
import { transcriptionCache, transcriptUtils } from '@/utils/transcriptionCache';
import { messageParser } from '@/utils/messageParser';
import { sentimentAnalyzer } from '@/utils/sentimentAnalyzer';
import { speakerRecognition } from '@/utils/speakerRecognition';

interface UseElevenLabsTranscriptionProps extends TranscriptionConfig {
  onTranscriptUpdate?: (entries: TranscriptEntry[]) => void;
  sessionId?: string;
  enableSentimentAnalysis?: boolean;
  enableSpeakerRecognition?: boolean;
}

export const useElevenLabsTranscription = ({
  isActive,
  onTranscriptUpdate,
  sessionId = 'default',
  enableCaching = true,
  maxCacheEntries = 10,
  confidenceThreshold = 0.0,
  filterSystemMessages = true,
  minTextLength = 3,
  enableSentimentAnalysis = true,
  enableSpeakerRecognition = true
}: UseElevenLabsTranscriptionProps) => {
  const [transcriptEntries, setTranscriptEntries] = useState<TranscriptEntry[]>(() => {
    // Initialize from cache if available
    if (enableCaching) {
      const cachedEntries = transcriptionCache.get(sessionId);
      if (cachedEntries) {
        console.log(`📚 Initialize from cache: ${cachedEntries.length} entries`);
        return cachedEntries;
      }
    }
    return [];
  });
  const [isTranscribing, setIsTranscribing] = useState(false);

  // Add a new transcript entry with validation and caching
  const addTranscriptEntry = useCallback((
    speaker: 'user' | 'ai',
    text: string,
    isPartial = false,
    confidence?: number
  ) => {
    if (!text.trim() || !isActive) {
      console.log('Skipping transcript entry:', { hasText: !!text.trim(), isActive });
      return;
    }

    // Apply filters if enabled
    if (filterSystemMessages) {
      const systemMessages = [
        'interview session started',
        'interview session ended',
        'welcome!',
        'thank you!',
        'connection established',
        'session ready',
        'initializing',
        'connecting',
        '[debug]'
      ];
      
      const lowerText = text.toLowerCase().trim();
      const isSystemMessage = systemMessages.some(sys => lowerText.includes(sys));
      
      if (isSystemMessage) {
        console.log('🚫 Filtering out system message:', text);
        return;
      }
    }

    // Check minimum length
    if (text.trim().length < minTextLength) {
      console.log(`🚫 Filtering out text below minimum length (${minTextLength}):`, text);
      return;
    }

    // Check confidence threshold
    if (confidence !== undefined && confidence < confidenceThreshold) {
      console.log(`🚫 Filtering out low confidence text (${confidence}):`, text);
      return;
    }

    console.log(`📝 Adding ${isPartial ? 'partial' : 'final'} transcript:`, {
      speaker,
      textLength: text.length,
      confidence,
      text: text.substring(0, 50) + (text.length > 50 ? '...' : '')
    });

    // Enhanced transcript entry with sentiment analysis and speaker recognition
    const newEntry: TranscriptEntry = {
      id: `${sessionId}-${Date.now()}-${Math.random()}`,
      timestamp: new Date(),
      speaker,
      text: text.trim(),
      isPartial,
      confidence,
      metadata: {
        source: 'elevenlabs',
        processingTime: Date.now(),
        wordCount: text.trim().split(/\s+/).length
      }
    };

    // Add sentiment analysis if enabled and not partial
    if (enableSentimentAnalysis && !isPartial) {
      newEntry.sentiment = sentimentAnalyzer.analyze(text);
    }

    // Add speaker recognition if enabled
    if (enableSpeakerRecognition) {
      newEntry.speakerInfo = speakerRecognition.identifySpeaker(
        text,
        speaker,
        transcriptEntries.slice(-5).map(e => ({ speaker: e.speaker, text: e.text }))
      );
    }

    setTranscriptEntries(prev => {
      let updated: TranscriptEntry[];
      
      // If this is a partial update for the same speaker, replace the last partial entry
      if (isPartial && prev.length > 0) {
        const lastEntry = prev[prev.length - 1];
        if (lastEntry.speaker === speaker && lastEntry.isPartial) {
          console.log('Replacing last partial entry for', speaker);
          updated = [...prev.slice(0, -1), newEntry];
        } else {
          updated = [...prev, newEntry];
        }
      } else {
        // Add new entry
        console.log('Adding new transcript entry for', speaker);
        updated = [...prev, newEntry];
      }
      
      // Update cache if enabled
      if (enableCaching) {
        transcriptionCache.set(sessionId, updated);
      }
      
      onTranscriptUpdate?.(updated);
      return updated;
    });
  }, [isActive, sessionId, enableCaching, confidenceThreshold, filterSystemMessages, minTextLength, onTranscriptUpdate]);

  // Finalize a partial transcript entry
  const finalizePartialTranscript = useCallback((
    speaker: 'user' | 'ai',
    finalText: string
  ) => {
    if (!finalText.trim() || !isActive) return;

    setTranscriptEntries(prev => {
      const lastEntry = prev[prev.length - 1];
      
      // If the last entry is partial and from the same speaker, finalize it
      if (lastEntry && lastEntry.speaker === speaker && lastEntry.isPartial) {
        const finalizedEntry = {
          ...lastEntry,
          text: finalText.trim(),
          isPartial: false,
          timestamp: new Date() // Update timestamp to when it was finalized
        };
        
        const updated = [...prev.slice(0, -1), finalizedEntry];
        onTranscriptUpdate?.(updated);
        
        return updated;
      }
      
      // If no partial to finalize, add as new final entry
      return prev;
    });
  }, [isActive, onTranscriptUpdate]);

  // Clear all transcripts
  const clearTranscripts = useCallback(() => {
    setTranscriptEntries([]);
    if (enableCaching) {
      transcriptionCache.clear(sessionId);
    }
    onTranscriptUpdate?.([]);
  }, [sessionId, enableCaching, onTranscriptUpdate]);

  // Simplified message handling using the new parser
  const handleElevenLabsMessage = useCallback((message: any) => {
    if (!isActive) {
      console.log('Transcription: Skipping message - not active');
      return;
    }

    const result = messageParser.parse(message);
    
    if (result.success && result.speaker && result.text) {
      addTranscriptEntry(
        result.speaker, 
        result.text, 
        result.isPartial || false,
        result.confidence
      );
    } else {
      console.log('⚠️ Failed to parse message:', {
        type: message.type,
        source: message.source,
        allKeys: Object.keys(message)
      });
    }
  }, [isActive, addTranscriptEntry]);

  // Reset transcripts when session becomes inactive - BUT preserve for completion screen
  useEffect(() => {
    if (!isActive) {
      setIsTranscribing(false);
      // Don't clear transcripts - preserve them for completion screen
    } else {
      setIsTranscribing(true);
    }
  }, [isActive]);

  // Get analytics for current session
  const getAnalytics = useCallback(() => {
    return transcriptUtils.calculateAnalytics(transcriptEntries);
  }, [transcriptEntries]);

  // Export utilities
  const exportTranscripts = useCallback((format: 'text' | 'json' = 'text') => {
    return format === 'text' 
      ? transcriptUtils.exportToText(transcriptEntries)
      : transcriptUtils.exportToJSON(transcriptEntries);
  }, [transcriptEntries]);

  return {
    transcriptEntries,
    isTranscribing,
    addTranscriptEntry,
    finalizePartialTranscript,
    clearTranscripts,
    handleElevenLabsMessage,
    getAnalytics,
    exportTranscripts,
    sessionId
  };
};