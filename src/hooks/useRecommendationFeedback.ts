import { useCallback, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

export type FeedbackType = 'like' | 'dislike' | 'save' | 'apply' | 'dismiss';

interface RecommendationFeedback {
  jobId: string;
  feedbackType: FeedbackType;
  timestamp: string;
}

export const useRecommendationFeedback = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const submitFeedback = useCallback(async (
    jobId: string, 
    feedbackType: FeedbackType,
    additionalData?: Record<string, any>
  ): Promise<boolean> => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to save your preferences",
        variant: "destructive"
      });
      return false;
    }

    setSubmitting(true);
    try {
      // Log the feedback as a candidate interaction
      const { error } = await supabase
        .from('candidate_interaction_history')
        .insert({
          user_id: user.id,
          interaction_category: 'recommendation_feedback',
          interaction_subcategory: feedbackType,
          target_entity_type: 'job',
          target_entity_id: jobId,
          interaction_payload: {
            feedback_type: feedbackType,
            job_id: jobId,
            ...additionalData
          },
          source_page: window.location.pathname
        });

      if (error) throw error;

      // Update job recommendations weight if applicable
      if (feedbackType === 'like' || feedbackType === 'dislike') {
        await updateRecommendationWeight(jobId, feedbackType === 'like' ? 10 : -10);
      }

      // Handle specific feedback types
      if (feedbackType === 'save') {
        await saveJobBookmark(jobId);
      }

      if (feedbackType !== 'dismiss') {
        toast({
          title: "Feedback saved",
          description: feedbackType === 'like' 
            ? "We'll show you more jobs like this" 
            : feedbackType === 'dislike'
            ? "We'll show fewer jobs like this"
            : feedbackType === 'save'
            ? "Job saved to your bookmarks"
            : "Feedback recorded"
        });
      }

      return true;
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast({
        title: "Error",
        description: "Failed to save your feedback",
        variant: "destructive"
      });
      return false;
    } finally {
      setSubmitting(false);
    }
  }, [user, toast]);

  const updateRecommendationWeight = async (jobId: string, adjustment: number) => {
    if (!user) return;

    try {
      // Get current recommendation
      const { data: recommendation } = await supabase
        .from('job_recommendations')
        .select('id, match_score')
        .eq('user_id', user.id)
        .eq('job_id', jobId)
        .single();

      if (recommendation) {
        // Update the match score with feedback adjustment
        const newScore = Math.max(0, Math.min(100, recommendation.match_score + adjustment));
        await supabase
          .from('job_recommendations')
          .update({ match_score: newScore })
          .eq('id', recommendation.id);
      }
    } catch (error) {
      console.error('Error updating recommendation weight:', error);
    }
  };

  const saveJobBookmark = async (jobId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('job_bookmarks')
        .upsert({
          user_id: user.id,
          job_id: jobId
        }, {
          onConflict: 'user_id,job_id'
        });

      if (error && !error.message.includes('duplicate')) {
        throw error;
      }
    } catch (error) {
      console.error('Error saving bookmark:', error);
    }
  };

  const getFeedbackHistory = useCallback(async (jobId?: string): Promise<RecommendationFeedback[]> => {
    if (!user) return [];

    try {
      let query = supabase
        .from('candidate_interaction_history')
        .select('target_entity_id, interaction_subcategory, created_at')
        .eq('user_id', user.id)
        .eq('interaction_category', 'recommendation_feedback')
        .order('created_at', { ascending: false })
        .limit(100);

      if (jobId) {
        query = query.eq('target_entity_id', jobId);
      }

      const { data, error } = await query;

      if (error) throw error;

      return (data || []).map(item => ({
        jobId: item.target_entity_id || '',
        feedbackType: item.interaction_subcategory as FeedbackType,
        timestamp: item.created_at
      }));
    } catch (error) {
      console.error('Error fetching feedback history:', error);
      return [];
    }
  }, [user]);

  return {
    submitFeedback,
    getFeedbackHistory,
    submitting
  };
};
