import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { TranscriptMessage } from '@/components/voice/VoiceAgentWidget';
import type { VoiceConversationMetadata, TranscriptMessageData } from '@/types/elevenlabs';

interface UseVoiceTranscriptOptions {
  conversationId: string | null;
  anonymousUserId?: string | null;
  enabled?: boolean;
  pollingInterval?: number;
  maxPollingAttempts?: number;
}

interface VoiceTranscriptData {
  transcript: TranscriptMessage[];
  conversationEnded: boolean;
  metadata?: Record<string, any>;
}

export const useVoiceTranscript = ({
  conversationId,
  enabled = true,
  pollingInterval = 2000,
  maxPollingAttempts = 30
}: UseVoiceTranscriptOptions) => {
  const [data, setData] = useState<VoiceTranscriptData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pollingAttempts, setPollingAttempts] = useState(0);

  const fetchTranscript = useCallback(async () => {
    if (!conversationId || !enabled) return;

    try {
      setLoading(true);
      setError(null);

      // Fetch from voice_conversations table
      const { data: conversation, error: fetchError } = await supabase
        .from('voice_conversations')
        .select('metadata, ended_at, conversation_id')
        .eq('conversation_id', conversationId)
        .maybeSingle();

      if (fetchError) {
        console.error('Error fetching transcript:', fetchError);
        setError(fetchError.message);
        return;
      }

      if (!conversation) {
        console.warn('No voice conversation record found for conversation_id:', conversationId, 'Attempt:', pollingAttempts + 1);
        setError('Conversation record not found - it may still be creating');
        return;
      }

      const metadata = conversation.metadata as VoiceConversationMetadata | null;
      const transcript = metadata?.transcript || [];
      const conversationEnded = !!conversation.ended_at;

      // Convert transcript format if needed
      const formattedTranscript: TranscriptMessage[] = transcript.map(
        (msg: TranscriptMessageData, index: number) => ({
          id: `db-${index}-${Date.now()}`,
          role: msg.role === 'user' ? 'user' : 'agent',
          text: msg.text || msg.message || '',
          timestamp: msg.timestamp ? new Date(msg.timestamp) : new Date()
        })
      );

      setData({
        transcript: formattedTranscript,
        conversationEnded,
        metadata
      });

      // Stop polling if transcript is available or max attempts reached
      if (formattedTranscript.length > 0 || pollingAttempts >= maxPollingAttempts) {
        setPollingAttempts(maxPollingAttempts);
      }
    } catch (err) {
      console.error('Unexpected error fetching transcript:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [conversationId, enabled, pollingAttempts, maxPollingAttempts]);

  // Initial fetch
  useEffect(() => {
    if (conversationId && enabled) {
      fetchTranscript();
    }
  }, [conversationId, enabled, fetchTranscript]);

  // Polling effect
  useEffect(() => {
    if (!conversationId || !enabled || pollingAttempts >= maxPollingAttempts) {
      return;
    }

    // Only poll if we don't have transcript data yet
    if (!data || data.transcript.length === 0) {
      const intervalId = setInterval(() => {
        setPollingAttempts(prev => prev + 1);
        fetchTranscript();
      }, pollingInterval);

      return () => clearInterval(intervalId);
    }
  }, [conversationId, enabled, pollingInterval, pollingAttempts, maxPollingAttempts, data, fetchTranscript]);

  const refetch = useCallback(() => {
    setPollingAttempts(0);
    fetchTranscript();
  }, [fetchTranscript]);

  return {
    transcript: data?.transcript || [],
    conversationEnded: data?.conversationEnded || false,
    metadata: data?.metadata,
    loading,
    error,
    refetch
  };
};
