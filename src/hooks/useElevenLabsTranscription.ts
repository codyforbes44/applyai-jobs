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

  // Add a new transcript entry
  const addTranscriptEntry = useCallback((
    speaker: 'user' | 'ai',
    text: string,
    isPartial = false
  ) => {
    if (!text.trim() || !isActive) {
      console.log('Skipping transcript entry:', { hasText: !!text.trim(), isActive });
      return;
    }

    console.log(`Adding ${isPartial ? 'partial' : 'final'} transcript entry:`, {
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

  // Handle ElevenLabs message events
  const handleElevenLabsMessage = useCallback((message: any) => {
    if (!isActive) return;

    console.log('Transcription: Processing ElevenLabs message:', {
      type: message.type,
      source: message.source,
      hasMessage: !!message.message,
      messageLength: message.message ? message.message.length : 0
    });

    try {
      // Handle ElevenLabs Conversational AI specific message types
      
      // User speech transcription (from ElevenLabs voice detection)
      if (message.type === 'user_transcript' || (message.source === 'user' && message.message)) {
        const text = message.transcript || message.message;
        if (text && text.trim()) {
          console.log('Adding user transcript:', text);
          addTranscriptEntry('user', text, false);
        }
      }
      
      // AI agent response (from ElevenLabs TTS)
      else if (message.type === 'agent_response' || (message.source === 'ai' && message.message)) {
        const text = message.message;
        if (text && text.trim()) {
          console.log('Adding AI transcript:', text);
          addTranscriptEntry('ai', text, false);
        }
      }
      
      // Real-time user speech (partial transcripts)
      else if (message.type === 'user_transcript_partial') {
        const text = message.transcript || message.message;
        if (text && text.trim()) {
          console.log('Adding partial user transcript:', text);
          addTranscriptEntry('user', text, true);
        }
      }
      
      // Real-time AI response (partial)
      else if (message.type === 'agent_response_partial') {
        const text = message.message;
        if (text && text.trim()) {
          console.log('Adding partial AI transcript:', text);
          addTranscriptEntry('ai', text, true);
        }
      }
      
      // ElevenLabs conversation events
      else if (message.type === 'conversation_started') {
        console.log('Conversation started - clearing previous transcripts');
        clearTranscripts();
      }
      
      else if (message.type === 'conversation_ended') {
        console.log('Conversation ended');
        setIsTranscribing(false);
      }
      
      // Handle message events that contain conversation data
      else if (message.conversation_item) {
        const item = message.conversation_item;
        console.log('Processing conversation item:', item);
        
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
          }
        }
      }
      
      // Handle generic message structure
      else if (message.message && typeof message.message === 'string') {
        const speaker = message.source === 'ai' ? 'ai' : 'user';
        const isPartial = message.partial === true || message.type?.includes('partial');
        
        console.log(`Adding ${isPartial ? 'partial' : 'final'} ${speaker} message:`, message.message);
        addTranscriptEntry(speaker, message.message, isPartial);
      }
      
    } catch (error) {
      console.error('Error processing ElevenLabs message:', error, message);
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