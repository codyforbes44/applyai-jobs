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
      'connecting',
      '[debug]'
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

  // Helper function to extract text content from various formats
  const extractTextContent = (content: any): string => {
    if (!content) return '';
    
    if (typeof content === 'string') {
      return content;
    }
    
    if (Array.isArray(content)) {
      const textItem = content.find(c => 
        c.type === 'input_text' || 
        c.type === 'text' || 
        c.text || 
        typeof c === 'string'
      );
      return textItem?.text || textItem || '';
    }
    
    if (content.text) {
      return content.text;
    }
    
    return '';
  };

  // Handle ElevenLabs message events with comprehensive debugging
  const handleElevenLabsMessage = useCallback((message: any) => {
    if (!isActive) {
      console.log('Transcription: Skipping message - not active');
      return;
    }

    // COMPREHENSIVE LOGGING - Log EVERYTHING to understand message format
    console.log('🔍 FULL MESSAGE RECEIVED:', JSON.stringify(message, null, 2));
    console.log('🎤 Transcription: Processing message:', {
      type: message.type,
      source: message.source,
      hasMessage: !!message.message,
      hasTranscript: !!message.transcript,
      hasText: !!message.text,
      hasContent: !!message.content,
      hasData: !!message.data,
      messagePreview: message.message ? message.message.substring(0, 100) : null,
      allKeys: Object.keys(message)
    });

    try {
      // Track if we successfully added any transcript
      let transcriptAdded = false;
      
      // STRATEGY 1: Direct ElevenLabs message types
      if (message.type === 'user_transcript' || message.type === 'user_speech_transcript' || message.type === 'speech_transcript') {
        const text = message.transcript || message.message || message.text || message.content;
        if (text && text.trim()) {
          console.log('✅ STRATEGY 1: Adding user transcript:', text);
          addTranscriptEntry('user', text, false);
          transcriptAdded = true;
        }
      }
      
      // STRATEGY 2: AI agent responses
      else if (message.type === 'agent_response' || message.type === 'ai_response' || message.type === 'assistant_response' || message.type === 'tts_response') {
        const text = message.message || message.text || message.content || message.transcript;
        if (text && text.trim()) {
          console.log('✅ STRATEGY 2: Adding AI transcript:', text);
          addTranscriptEntry('ai', text, false);
          transcriptAdded = true;
        }
      }
      
      // STRATEGY 3: Source-based detection (most common)
      else if (message.source === 'user' || message.source === 'human') {
        const text = message.message || message.transcript || message.text || message.content;
        if (text && text.trim()) {
          console.log('✅ STRATEGY 3: Adding user message from source:', text);
          addTranscriptEntry('user', text, false);
          transcriptAdded = true;
        }
      }
      
      else if (message.source === 'ai' || message.source === 'agent' || message.source === 'assistant') {
        const text = message.message || message.transcript || message.text || message.content;
        if (text && text.trim()) {
          console.log('✅ STRATEGY 3: Adding AI message from source:', text);
          addTranscriptEntry('ai', text, false);
          transcriptAdded = true;
        }
      }
      
      // STRATEGY 4: ElevenLabs-specific event types
      else if (message.type === 'message' && message.message) {
        // Generic message type
        const speaker = message.from === 'agent' || message.role === 'assistant' ? 'ai' : 'user';
        console.log('✅ STRATEGY 4: Adding generic message:', message.message);
        addTranscriptEntry(speaker, message.message, false);
        transcriptAdded = true;
      }
      
      // STRATEGY 5: Conversation item structure
      else if (message.conversation_item || message.item) {
        const item = message.conversation_item || message.item;
        console.log('📝 STRATEGY 5: Processing conversation item:', item);
        
        if (item.role === 'user' || item.role === 'human') {
          let textContent = extractTextContent(item.content);
          if (textContent) {
            console.log('✅ STRATEGY 5: Adding user conversation item:', textContent);
            addTranscriptEntry('user', textContent, false);
            transcriptAdded = true;
          }
        }
        else if (item.role === 'assistant' || item.role === 'agent') {
          let textContent = extractTextContent(item.content);
          if (textContent) {
            console.log('✅ STRATEGY 5: Adding AI conversation item:', textContent);
            addTranscriptEntry('ai', textContent, false);
            transcriptAdded = true;
          }
        }
      }
      
      // STRATEGY 6: Any message with text content (fallback)
      else if (message.message && typeof message.message === 'string' && message.message.trim()) {
        // Determine speaker from any available hints
        let speaker: 'user' | 'ai' = 'user'; // default to user
        
        if (message.source === 'ai' || message.source === 'agent' || message.source === 'assistant' ||
            message.from === 'agent' || message.role === 'assistant' || message.speaker === 'ai') {
          speaker = 'ai';
        }
        
        const isPartial = message.partial === true || message.type?.includes('partial');
        console.log(`✅ STRATEGY 6: Adding ${isPartial ? 'partial' : 'final'} ${speaker} message:`, message.message);
        addTranscriptEntry(speaker, message.message, isPartial);
        transcriptAdded = true;
      }
      
      // STRATEGY 7: Text field fallback
      else if (message.text && typeof message.text === 'string' && message.text.trim()) {
        const speaker = message.source === 'ai' || message.source === 'agent' ? 'ai' : 'user';
        console.log(`✅ STRATEGY 7: Adding ${speaker} text:`, message.text);
        addTranscriptEntry(speaker, message.text, false);
        transcriptAdded = true;
      }
      
      // STRATEGY 8: Content field fallback
      else if (message.content && typeof message.content === 'string' && message.content.trim()) {
        const speaker = message.source === 'ai' || message.source === 'agent' ? 'ai' : 'user';
        console.log(`✅ STRATEGY 8: Adding ${speaker} content:`, message.content);
        addTranscriptEntry(speaker, message.content, false);
        transcriptAdded = true;
      }
      
      // STRATEGY 9: For debugging - add any text we find (temporarily enabled)
      else if (!transcriptAdded) {
        // Check all possible text fields
        const textFields = ['message', 'text', 'content', 'transcript', 'data'];
        for (const field of textFields) {
          if (message[field] && typeof message[field] === 'string' && message[field].trim().length > 2) {
            console.log(`🔧 STRATEGY 9: Found text in ${field}:`, message[field]);
            // Temporarily add debug entries to see what we're receiving
            addTranscriptEntry('ai', `[${field}] ${message[field]}`, false);
            transcriptAdded = true;
            break;
          }
        }
      }
      
      // Log if no transcript was captured for debugging
      if (!transcriptAdded) {
        console.log('⚠️ NO TRANSCRIPT CAPTURED for message:', {
          type: message.type,
          source: message.source,
          allKeys: Object.keys(message),
          message: message
        });
        
        // Emergency fallback: add a debug entry to show we received something
        if (message.type) {
          addTranscriptEntry('ai', `[DEBUG] Received ${message.type} event`, false);
        }
      }
      
    } catch (error) {
      console.error('❌ Error processing ElevenLabs message:', error, message);
    }
  }, [isActive, addTranscriptEntry, finalizePartialTranscript, clearTranscripts, extractTextContent]);

  // Reset transcripts when session becomes inactive - BUT preserve for completion screen
  useEffect(() => {
    if (!isActive) {
      setIsTranscribing(false);
      // Don't clear transcripts - preserve them for completion screen
    } else {
      setIsTranscribing(true);
    }
  }, [isActive]);

  return {
    transcriptEntries,
    isTranscribing,
    addTranscriptEntry,
    finalizePartialTranscript,
    clearTranscripts,
    handleElevenLabsMessage
  };
};