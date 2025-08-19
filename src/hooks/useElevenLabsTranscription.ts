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
    if (!text.trim() || !isActive) return;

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
        const updated = [...prev.slice(0, -1), newEntry];
        onTranscriptUpdate?.(updated);
        
        // Update the LiveTranscription component
        if (typeof window !== 'undefined' && (window as any).updateLiveTranscriptionEntries) {
          (window as any).updateLiveTranscriptionEntries(updated);
        }
        
        return updated;
        }
      }
      
      // Add new entry
      const updated = [...prev, newEntry];
      onTranscriptUpdate?.(updated);
      
      // Update the LiveTranscription component
      if (typeof window !== 'undefined' && (window as any).updateLiveTranscriptionEntries) {
        (window as any).updateLiveTranscriptionEntries(updated);
      }
      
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
        
        // Update the LiveTranscription component
        if (typeof window !== 'undefined' && (window as any).updateLiveTranscriptionEntries) {
          (window as any).updateLiveTranscriptionEntries(updated);
        }
        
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
    
    // Update the LiveTranscription component
    if (typeof window !== 'undefined' && (window as any).updateLiveTranscriptionEntries) {
      (window as any).updateLiveTranscriptionEntries([]);
    }
  }, [onTranscriptUpdate]);

  // Handle ElevenLabs message events
  const handleElevenLabsMessage = useCallback((message: any) => {
    if (!isActive) return;

    console.log('Transcription: Processing ElevenLabs message:', message);

    // Handle AI agent messages
    if (message.source === 'ai' && message.message) {
      // Check if this is a partial or final transcript
      const isPartial = message.type === 'agent_response_partial' || message.partial === true;
      addTranscriptEntry('ai', message.message, isPartial);
      
      if (!isPartial) {
        // This is a final AI response, finalize any partial
        finalizePartialTranscript('ai', message.message);
      }
    }
    
    // Handle user messages
    else if (message.source === 'user' && message.message) {
      // Check if this is a partial or final transcript
      const isPartial = message.type === 'user_transcript_partial' || message.partial === true;
      addTranscriptEntry('user', message.message, isPartial);
      
      if (!isPartial) {
        // This is a final user transcript, finalize any partial
        finalizePartialTranscript('user', message.message);
      }
    }
    
    // Handle conversation events that might contain transcripts
    else if (message.type === 'conversation.item.input_audio_transcription.completed') {
      // User speech has been transcribed
      if (message.transcript) {
        finalizePartialTranscript('user', message.transcript);
      }
    }
    
    // Handle agent response events
    else if (message.type === 'response.audio_transcript.delta') {
      // Partial AI transcript
      if (message.delta) {
        addTranscriptEntry('ai', message.delta, true);
      }
    }
    else if (message.type === 'response.audio_transcript.done') {
      // Final AI transcript
      if (message.transcript) {
        finalizePartialTranscript('ai', message.transcript);
      }
    }
    
    // Handle general conversation messages
    else if (message.conversation_item) {
      const item = message.conversation_item;
      if (item.role === 'user' && item.content) {
        const textContent = Array.isArray(item.content) 
          ? item.content.find(c => c.type === 'input_text' || c.type === 'text')?.text 
          : item.content.text || item.content;
        
        if (textContent) {
          addTranscriptEntry('user', textContent, false);
        }
      }
      else if (item.role === 'assistant' && item.content) {
        const textContent = Array.isArray(item.content) 
          ? item.content.find(c => c.type === 'text')?.text 
          : item.content.text || item.content;
        
        if (textContent) {
          addTranscriptEntry('ai', textContent, false);
        }
      }
    }
  }, [isActive, addTranscriptEntry, finalizePartialTranscript]);

  // Reset transcripts when session becomes inactive
  useEffect(() => {
    if (!isActive) {
      setIsTranscribing(false);
    } else {
      setIsTranscribing(true);
    }
  }, [isActive]);

  // Expose global functions for the ElevenLabs component to use
  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).addTranscriptEntry = addTranscriptEntry;
      (window as any).finalizePartialTranscript = finalizePartialTranscript;
      (window as any).handleElevenLabsMessage = handleElevenLabsMessage;
      (window as any).clearTranscripts = clearTranscripts;
    }

    return () => {
      if (typeof window !== 'undefined') {
        delete (window as any).addTranscriptEntry;
        delete (window as any).finalizePartialTranscript;
        delete (window as any).handleElevenLabsMessage;
        delete (window as any).clearTranscripts;
      }
    };
  }, [addTranscriptEntry, finalizePartialTranscript, handleElevenLabsMessage, clearTranscripts]);

  return {
    transcriptEntries,
    isTranscribing,
    addTranscriptEntry,
    finalizePartialTranscript,
    clearTranscripts,
    handleElevenLabsMessage
  };
};