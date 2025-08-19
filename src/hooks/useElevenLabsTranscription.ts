import { useState, useEffect, useCallback } from 'react';
import { TranscriptEntry } from '@/components/interview/LiveTranscription';

interface UseElevenLabsTranscriptionProps {
  isActive: boolean;
  onTranscriptUpdate?: (entries: TranscriptEntry[]) => void;
}

export const useElevenLabsTranscription = ({
  isActive,
  onTranscriptUpdate
}: UseElevenLabsTranscriptionProps) => {
  const [transcriptEntries, setTranscriptEntries] = useState<TranscriptEntry[]>([]);
  const [isTranscribing, setIsTranscribing] = useState(false);

  // Add a new transcript entry with authenticity validation
  const addTranscriptEntry = useCallback((
    speaker: 'user' | 'ai',
    text: string,
    isPartial = false
  ) => {
    if (!text.trim() || !isActive) {
      console.log('Skipping transcript entry:', { hasText: !!text.trim(), isActive });
      return;
    }

    // Filter out system messages and non-speech content
    const systemMessages = [
      'interview session started',
      'interview session ended',
      'welcome!',
      'thank you!',
      'connection established',
      'session ready',
      'initializing',
      'connecting'
    ];
    
    const lowerText = text.toLowerCase().trim();
    const isSystemMessage = systemMessages.some(sys => lowerText.includes(sys));
    
    if (isSystemMessage) {
      console.log('🚫 Filtering out system message:', text);
      return;
    }

    // Only accept text that appears to be actual speech (minimum length)
    if (text.trim().length < 3) {
      console.log('🚫 Filtering out too short text:', text);
      return;
    }

    console.log(`📝 Adding AUTHENTICATED ${isPartial ? 'partial' : 'final'} transcript:`, {
      speaker,
      textLength: text.length,
      text: text.substring(0, 50) + (text.length > 50 ? '...' : '')
    });

    const newEntry: TranscriptEntry = {
      id: `${Date.now()}-${Math.random()}`,
      timestamp: new Date(),
      speaker,
      text: text.trim(),
      isPartial
    };

    setTranscriptEntries(prev => {
      // If this is a partial update for the same speaker, replace the last partial entry
      if (isPartial && prev.length > 0) {
        const lastEntry = prev[prev.length - 1];
        if (lastEntry.speaker === speaker && lastEntry.isPartial) {
          console.log('Replacing last partial entry for', speaker);
          const updated = [...prev.slice(0, -1), newEntry];
        onTranscriptUpdate?.(updated);
          
          return updated;
        }
      }
      
      // Add new entry
      console.log('Adding new transcript entry for', speaker);
      const updated = [...prev, newEntry];
      onTranscriptUpdate?.(updated);
      
      return updated;
    });
  }, [isActive, onTranscriptUpdate]);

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
    onTranscriptUpdate?.([]);
  }, [onTranscriptUpdate]);

  // Handle ElevenLabs message events with enhanced debugging
  const handleElevenLabsMessage = useCallback((message: any) => {
    if (!isActive) {
      console.log('Transcription: Skipping message - not active');
      return;
    }

    // Enhanced logging for debugging
    console.log('🎤 Transcription: Processing message:', {
      type: message.type,
      source: message.source,
      hasMessage: !!message.message,
      hasTranscript: !!message.transcript,
      messagePreview: message.message ? message.message.substring(0, 100) : null,
      fullMessage: message
    });

    try {
      // Handle ElevenLabs Conversational AI specific message types
      let transcriptAdded = false;
      
      // User speech transcription (from ElevenLabs voice detection)
      if (message.type === 'user_transcript' || message.type === 'user_speech_transcript') {
        const text = message.transcript || message.message || message.text;
        if (text && text.trim()) {
          console.log('✅ Adding user transcript:', text);
          addTranscriptEntry('user', text, false);
          transcriptAdded = true;
        }
      }
      
      // AI agent response (from ElevenLabs TTS)
      else if (message.type === 'agent_response' || message.type === 'ai_response' || message.type === 'assistant_response') {
        const text = message.message || message.text || message.content;
        if (text && text.trim()) {
          console.log('✅ Adding AI transcript:', text);
          addTranscriptEntry('ai', text, false);
          transcriptAdded = true;
        }
      }
      
      // Handle generic source-based messages
      else if (message.source === 'user' && message.message) {
        console.log('✅ Adding user message from source:', message.message);
        addTranscriptEntry('user', message.message, false);
        transcriptAdded = true;
      }
      
      else if (message.source === 'ai' && message.message) {
        console.log('✅ Adding AI message from source:', message.message);
        addTranscriptEntry('ai', message.message, false);
        transcriptAdded = true;
      }
      
      // Real-time user speech (partial transcripts)
      else if (message.type === 'user_transcript_partial' || message.type === 'user_speech_partial') {
        const text = message.transcript || message.message || message.text;
        if (text && text.trim()) {
          console.log('⏳ Adding partial user transcript:', text);
          addTranscriptEntry('user', text, true);
          transcriptAdded = true;
        }
      }
      
      // Real-time AI response (partial)
      else if (message.type === 'agent_response_partial' || message.type === 'ai_response_partial') {
        const text = message.message || message.text || message.content;
        if (text && text.trim()) {
          console.log('⏳ Adding partial AI transcript:', text);
          addTranscriptEntry('ai', text, true);
          transcriptAdded = true;
        }
      }
      
      // ElevenLabs conversation events - DO NOT ADD SYSTEM MESSAGES TO TRANSCRIPT
      // Only log session events, don't add artificial messages
      else if (message.type === 'conversation_started') {
        console.log('🎬 Conversation started - session ready for real transcription');
        // Don't add artificial welcome messages to transcript
      }
      
      else if (message.type === 'conversation_ended') {
        console.log('🏁 Conversation ended');
        setIsTranscribing(false);
        // Don't add artificial ending messages to transcript
      }
      
      // Handle message events that contain conversation data
      else if (message.conversation_item) {
        const item = message.conversation_item;
        console.log('📝 Processing conversation item:', item);
        
        if (item.role === 'user') {
          let textContent = '';
          if (Array.isArray(item.content)) {
            const textItem = item.content.find(c => c.type === 'input_text' || c.type === 'text');
            textContent = textItem?.text || '';
          } else if (typeof item.content === 'string') {
            textContent = item.content;
          } else if (item.content?.text) {
            textContent = item.content.text;
          }
          
          if (textContent && textContent.trim()) {
            addTranscriptEntry('user', textContent, false);
            transcriptAdded = true;
          }
        }
        
        else if (item.role === 'assistant') {
          let textContent = '';
          if (Array.isArray(item.content)) {
            const textItem = item.content.find(c => c.type === 'text');
            textContent = textItem?.text || '';
          } else if (typeof item.content === 'string') {
            textContent = item.content;
          } else if (item.content?.text) {
            textContent = item.content.text;
          }
          
          if (textContent && textContent.trim()) {
            addTranscriptEntry('ai', textContent, false);
            transcriptAdded = true;
          }
        }
      }
      
      // Handle generic message structure - fallback
      else if (message.message && typeof message.message === 'string' && message.message.trim()) {
        const speaker = message.source === 'ai' || message.source === 'assistant' ? 'ai' : 'user';
        const isPartial = message.partial === true || message.type?.includes('partial');
        
        console.log(`✅ Adding ${isPartial ? 'partial' : 'final'} ${speaker} message:`, message.message);
        addTranscriptEntry(speaker, message.message, isPartial);
        transcriptAdded = true;
      }
      
      // Handle any text content in the message
      else if (message.text && typeof message.text === 'string' && message.text.trim()) {
        const speaker = message.source === 'ai' || message.source === 'assistant' ? 'ai' : 'user';
        console.log(`✅ Adding ${speaker} text:`, message.text);
        addTranscriptEntry(speaker, message.text, false);
        transcriptAdded = true;
      }
      
      // If no transcript was added but we got a message, log it for debugging
      if (!transcriptAdded) {
        console.log('⚠️ No transcript added for message:', message);
      }
      
    } catch (error) {
      console.error('❌ Error processing ElevenLabs message:', error, message);
    }
  }, [isActive, addTranscriptEntry, finalizePartialTranscript, clearTranscripts]);

  // Reset transcripts when session becomes inactive
  useEffect(() => {
    if (!isActive) {
      setIsTranscribing(false);
    } else {
      setIsTranscribing(true);
    }
  }, [isActive]);

  // No longer using global window functions - using proper React patterns

  return {
    transcriptEntries,
    isTranscribing,
    addTranscriptEntry,
    finalizePartialTranscript,
    clearTranscripts,
    handleElevenLabsMessage
  };
};