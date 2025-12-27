import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { TranscriptMessage } from '@/components/voice/VoiceAgentWidget';
import type { VoiceConversationMetadata, TranscriptMessageData } from '@/types/elevenlabs';

interface UseVoiceTranscriptOptions {
  conversationId: string | null;
  anonymousUserId?: string | null;
  userId?: string | null;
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
  anonymousUserId,
  userId,
  enabled = true,
  pollingInterval = 2000,
  maxPollingAttempts = 30
}: UseVoiceTranscriptOptions) => {
  const [data, setData] = useState<VoiceTranscriptData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pollingAttempts, setPollingAttempts] = useState(0);

  const fetchTranscript = useCallback(async () => {
    if (!enabled) return;
    
    // Allow fetching by conversationId OR by anonymousUserId/userId as fallback
    if (!conversationId && !anonymousUserId && !userId) return;

    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from('voice_conversations')
        .select('metadata, ended_at, conversation_id')
        .order('created_at', { ascending: false })
        .limit(1);

      // Primary: query by conversation_id if we have a real one (not "pending")
      if (conversationId && conversationId !== 'pending') {
        query = query.eq('conversation_id', conversationId);
      } else if (anonymousUserId) {
        // Fallback: query by anonymous_user_id for most recent conversation
        query = query.eq('anonymous_user_id', anonymousUserId);
      } else if (userId) {
        // Fallback: query by user_id for most recent conversation
        query = query.eq('user_id', userId);
      }

      const { data: conversation, error: fetchError } = await query.maybeSingle();

      if (fetchError) {
        console.error('Error fetching transcript:', fetchError);
        setError(fetchError.message);
        return;
      }

      if (!conversation) {
        console.warn('No voice conversation record found. Attempt:', pollingAttempts + 1);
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
  }, [conversationId, anonymousUserId, userId, enabled, pollingAttempts, maxPollingAttempts]);

  // Initial fetch
  useEffect(() => {
    if (enabled && (conversationId || anonymousUserId || userId)) {
      fetchTranscript();
    }
  }, [conversationId, anonymousUserId, userId, enabled, fetchTranscript]);

  // Polling effect
  useEffect(() => {
    const hasIdentifier = conversationId || anonymousUserId || userId;
    if (!hasIdentifier || !enabled || pollingAttempts >= maxPollingAttempts) {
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
  }, [conversationId, anonymousUserId, userId, enabled, pollingInterval, pollingAttempts, maxPollingAttempts, data, fetchTranscript]);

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
