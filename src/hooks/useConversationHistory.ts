import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { TranscriptMessage } from '@/components/voice/VoiceAgentWidget';
import type { VoiceConversationMetadata } from '@/types/elevenlabs';

export interface ConversationHistoryItem {
  id: string;
  conversation_id: string;
  started_at: string;
  ended_at: string | null;
  transcript: TranscriptMessage[];
  metadata: VoiceConversationMetadata | null;
}

interface UseConversationHistoryOptions {
  searchQuery?: string;
  limit?: number;
}

export const useConversationHistory = ({ 
  searchQuery = '', 
  limit = 50 
}: UseConversationHistoryOptions = {}) => {
  const [conversations, setConversations] = useState<ConversationHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        setLoading(true);
        setError(null);

        const { data: { user } } = await supabase.auth.getUser();

        let query = supabase
          .from('voice_conversations')
          .select('id, conversation_id, started_at, ended_at, metadata')
          .order('started_at', { ascending: false })
          .limit(limit);

        // Filter by user - either authenticated user or anonymous user
        if (user) {
          query = query.eq('user_id', user.id);
        } else {
          // For anonymous users, we can't reliably filter without storing anonymous_user_id in localStorage
          // This would need to be implemented separately
          setConversations([]);
          setLoading(false);
          return;
        }

        const { data, error: fetchError } = await query;

        if (fetchError) {
          console.error('Error fetching conversations:', fetchError);
          setError(fetchError.message);
          return;
        }

        // Format the data
        const formattedConversations: ConversationHistoryItem[] = (data || []).map(conv => {
          const metadata = conv.metadata as VoiceConversationMetadata | null;
          const transcript = metadata?.transcript || [];
          
          return {
            id: conv.id,
            conversation_id: conv.conversation_id,
            started_at: conv.started_at,
            ended_at: conv.ended_at,
            transcript: transcript.map((msg, index) => ({
              id: `${conv.id}-${index}`,
              role: msg.role === 'user' ? 'user' : 'agent',
              text: msg.text || msg.message || '',
              timestamp: msg.timestamp ? new Date(msg.timestamp) : new Date(conv.started_at)
            })),
            metadata
          };
        });

        // Apply search filter if provided
        if (searchQuery.trim()) {
          const filtered = formattedConversations.filter(conv => {
            const searchLower = searchQuery.toLowerCase();
            return conv.transcript.some(msg => 
              msg.text.toLowerCase().includes(searchLower)
            );
          });
          setConversations(filtered);
        } else {
          setConversations(formattedConversations);
        }
      } catch (err) {
        console.error('Unexpected error fetching conversations:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();
  }, [searchQuery, limit]);

  return { conversations, loading, error };
};
