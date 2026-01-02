import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { TranscriptMessage } from '@/components/voice/VoiceAgentWidget';
import type { VoiceConversationMetadata, TranscriptMessageData } from '@/types/elevenlabs';
import { RealtimeChannel } from '@supabase/supabase-js';

interface UseVoiceTranscriptRealtimeOptions {
  conversationId: string | null;
  anonymousUserId?: string | null;
  userId?: string | null;
  enabled?: boolean;
  fallbackPollingInterval?: number;
  maxPollingAttempts?: number;
}

interface VoiceTranscriptData {
  transcript: TranscriptMessage[];
  conversationEnded: boolean;
  metadata?: Record<string, any>;
}

type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'fallback';

export const useVoiceTranscriptRealtime = ({
  conversationId,
  anonymousUserId,
  userId,
  enabled = true,
  fallbackPollingInterval = 3000,
  maxPollingAttempts = 30
}: UseVoiceTranscriptRealtimeOptions) => {
  const [data, setData] = useState<VoiceTranscriptData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
  const [pollingAttempts, setPollingAttempts] = useState(0);
  
  const channelRef = useRef<RealtimeChannel | null>(null);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const formatTranscript = useCallback((metadata: VoiceConversationMetadata | null): TranscriptMessage[] => {
    const transcript = metadata?.transcript || [];
    return transcript.map((msg: TranscriptMessageData, index: number) => ({
      id: `db-${index}-${Date.now()}`,
      role: msg.role === 'user' ? 'user' : 'agent',
      text: msg.text || msg.message || '',
      timestamp: msg.timestamp ? new Date(msg.timestamp) : new Date()
    }));
  }, []);

  const fetchTranscript = useCallback(async () => {
    if (!enabled) return;
    if (!conversationId && !anonymousUserId && !userId) return;

    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from('voice_conversations')
        .select('metadata, ended_at, conversation_id')
        .order('created_at', { ascending: false })
        .limit(1);

      if (conversationId && conversationId !== 'pending') {
        query = query.eq('conversation_id', conversationId);
      } else if (anonymousUserId) {
        query = query.eq('anonymous_user_id', anonymousUserId);
      } else if (userId) {
        query = query.eq('user_id', userId);
      }

      const { data: conversation, error: fetchError } = await query.maybeSingle();

      if (fetchError) {
        console.error('Error fetching transcript:', fetchError);
        setError(fetchError.message);
        return;
      }

      if (!conversation) {
        console.warn('No voice conversation record found');
        return;
      }

      const metadata = conversation.metadata as VoiceConversationMetadata | null;
      const formattedTranscript = formatTranscript(metadata);

      setData({
        transcript: formattedTranscript,
        conversationEnded: !!conversation.ended_at,
        metadata
      });

      // Stop polling if transcript is available
      if (formattedTranscript.length > 0) {
        setPollingAttempts(maxPollingAttempts);
      }
    } catch (err) {
      console.error('Unexpected error fetching transcript:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [conversationId, anonymousUserId, userId, enabled, formatTranscript, maxPollingAttempts]);

  // Set up Supabase Realtime subscription
  useEffect(() => {
    if (!enabled || (!conversationId && !anonymousUserId && !userId)) {
      return;
    }

    // Clean up existing channel
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }

    setConnectionStatus('connecting');

    const filterValue = conversationId && conversationId !== 'pending' 
      ? conversationId 
      : (anonymousUserId || userId || '');

    const filterColumn = conversationId && conversationId !== 'pending'
      ? 'conversation_id'
      : (anonymousUserId ? 'anonymous_user_id' : 'user_id');

    const channel = supabase
      .channel(`voice-transcript-${filterValue}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'voice_conversations',
          filter: `${filterColumn}=eq.${filterValue}`
        },
        (payload) => {
          console.log('Realtime transcript update received:', payload);
          const metadata = payload.new.metadata as VoiceConversationMetadata | null;
          const formattedTranscript = formatTranscript(metadata);
          
          setData({
            transcript: formattedTranscript,
            conversationEnded: !!payload.new.ended_at,
            metadata
          });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'voice_conversations',
          filter: `${filterColumn}=eq.${filterValue}`
        },
        (payload) => {
          console.log('Realtime transcript insert received:', payload);
          const metadata = payload.new.metadata as VoiceConversationMetadata | null;
          const formattedTranscript = formatTranscript(metadata);
          
          setData({
            transcript: formattedTranscript,
            conversationEnded: !!payload.new.ended_at,
            metadata
          });
        }
      )
      .subscribe((status) => {
        console.log('Realtime subscription status:', status);
        if (status === 'SUBSCRIBED') {
          setConnectionStatus('connected');
          // Clear any polling interval since realtime is working
          if (pollingIntervalRef.current) {
            clearInterval(pollingIntervalRef.current);
            pollingIntervalRef.current = null;
          }
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          console.warn('Realtime connection failed, falling back to polling');
          setConnectionStatus('fallback');
        }
      });

    channelRef.current = channel;

    // Initial fetch
    fetchTranscript();

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [conversationId, anonymousUserId, userId, enabled, fetchTranscript, formatTranscript]);

  // Fallback polling when Realtime fails
  useEffect(() => {
    if (connectionStatus !== 'fallback') return;
    if (!enabled || pollingAttempts >= maxPollingAttempts) return;
    if (data && data.transcript.length > 0) return;

    pollingIntervalRef.current = setInterval(() => {
      setPollingAttempts(prev => prev + 1);
      fetchTranscript();
    }, fallbackPollingInterval);

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
    };
  }, [connectionStatus, enabled, fallbackPollingInterval, pollingAttempts, maxPollingAttempts, data, fetchTranscript]);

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
    connectionStatus,
    refetch
  };
};
