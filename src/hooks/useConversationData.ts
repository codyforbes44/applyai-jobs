import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useAnonymousUser } from '@/hooks/useAnonymousUser';

interface ConversationTranscript {
  id: string;
  conversation_id: string;
  agent_id: string;
  agent_type: string;
  full_transcript: any;
  summary?: string;
  topics_discussed: string[];
  skills_mentioned: string[];
  job_interests: string[];
  sentiment_analysis: any;
  message_count: number;
  created_at: string;
}

interface InteractionHistory {
  id: string;
  session_id: string;
  interaction_category: string;
  interaction_subcategory: string;
  user_input: string;
  ai_response: string;
  extracted_entities: any;
  engagement_score: number;
  created_at: string;
}

export function useConversationData() {
  const { user } = useAuth();
  const { anonymousUser } = useAnonymousUser();
  const [transcripts, setTranscripts] = useState<ConversationTranscript[]>([]);
  const [interactionHistory, setInteractionHistory] = useState<InteractionHistory[]>([]);
  const [loading, setLoading] = useState(false);

  // Load conversation data for current user/anonymous user
  const loadConversationData = async (options?: {
    generateSummary?: boolean;
    extractInsights?: boolean;
  }) => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase.functions.invoke('get-conversation-data', {
        body: {
          userId: user?.id,
          anonymousUserId: anonymousUser?.id,
          generateSummary: options?.generateSummary || false,
          extractInsights: options?.extractInsights || false
        }
      });

      if (error) throw error;

      setTranscripts(data.transcripts || []);
      setInteractionHistory(data.interactionHistory || []);
    } catch (error) {
      console.error('Error loading conversation data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Get specific conversation transcript
  const getConversationTranscript = async (conversationId: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('get-conversation-data', {
        body: {
          conversationId,
          generateSummary: true,
          extractInsights: true
        }
      });

      if (error) throw error;
      return data.transcripts?.[0] || null;
    } catch (error) {
      console.error('Error getting conversation transcript:', error);
      return null;
    }
  };

  // Get interaction analytics
  const getInteractionAnalytics = () => {
    const analytics = {
      totalInteractions: interactionHistory.length,
      averageEngagementScore: 0,
      topCategories: {} as Record<string, number>,
      skillsMentioned: new Set<string>(),
      totalConversations: transcripts.length,
      averageMessagesPerConversation: 0
    };

    // Calculate engagement score
    if (interactionHistory.length > 0) {
      analytics.averageEngagementScore = 
        interactionHistory.reduce((sum, interaction) => sum + (interaction.engagement_score || 0), 0) / 
        interactionHistory.length;
    }

    // Count categories
    interactionHistory.forEach(interaction => {
      const category = interaction.interaction_category;
      analytics.topCategories[category] = (analytics.topCategories[category] || 0) + 1;
    });

    // Extract skills from transcripts
    transcripts.forEach(transcript => {
      transcript.skills_mentioned?.forEach(skill => analytics.skillsMentioned.add(skill));
    });

    // Calculate average messages per conversation
    if (transcripts.length > 0) {
      analytics.averageMessagesPerConversation = 
        transcripts.reduce((sum, transcript) => sum + transcript.message_count, 0) / 
        transcripts.length;
    }

    return {
      ...analytics,
      skillsMentioned: Array.from(analytics.skillsMentioned)
    };
  };

  // Auto-load data when user or anonymous user changes
  useEffect(() => {
    if (user || anonymousUser) {
      loadConversationData();
    }
  }, [user, anonymousUser]);

  return {
    transcripts,
    interactionHistory,
    loading,
    loadConversationData,
    getConversationTranscript,
    getInteractionAnalytics
  };
}