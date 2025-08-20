import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export type AppRole = 'admin' | 'hr' | 'jobseeker' | 'employer' | 'unauthorized';

interface AnonymousUser {
  id: string;
  sessionId: string;
  profile?: AnonymousProfile;
}

interface AnonymousProfile {
  id: string;
  skills: string[];
  experience_level?: string;
  preferred_location?: string;
  role_preferences: string[];
  bio?: string;
  interaction_count: number;
  job_searches: string[];
  viewed_jobs: string[];
  applied_jobs: string[];
}

export function useAnonymousUser() {
  const [anonymousUser, setAnonymousUser] = useState<AnonymousUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initializeAnonymousUser();
  }, []);

  const initializeAnonymousUser = async () => {
    try {
      setLoading(true);
      
      // Check if we have a stored session
      const storedSessionId = localStorage.getItem('anonymous_session_id');
      
      const { data, error } = await supabase.functions.invoke('manage-anonymous-user', {
        body: {
          sessionId: storedSessionId,
          interactionData: {
            type: 'session_start',
            pageUrl: window.location.href,
            data: { timestamp: new Date().toISOString() }
          }
        }
      });

      if (error) throw error;

      if (data.success) {
        // Store session ID for future use
        localStorage.setItem('anonymous_session_id', data.sessionId);
        
        setAnonymousUser({
          id: data.anonymousUserId,
          sessionId: data.sessionId
        });

        // Load profile data
        await loadAnonymousProfile(data.anonymousUserId);
      }
    } catch (error) {
      console.error('Error initializing anonymous user:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAnonymousProfile = async (anonymousUserId: string) => {
    try {
      // Use edge function to get profile since types aren't updated yet
      const { data: response, error } = await supabase.functions.invoke('manage-anonymous-user', {
        body: { sessionId: anonymousUserId, getProfile: true }
      });

      if (error) throw error;

      if (response?.profile) {
        setAnonymousUser(prev => prev ? {
          ...prev,
          profile: response.profile
        } : null);
      }
    } catch (error) {
      console.error('Error loading anonymous profile:', error);
    }
  };

  const trackInteraction = async (type: string, data?: any) => {
    if (!anonymousUser) return;

    try {
      await supabase.functions.invoke('manage-anonymous-user', {
        body: {
          sessionId: anonymousUser.sessionId,
          interactionData: {
            type,
            pageUrl: window.location.href,
            data: data || {}
          }
        }
      });
    } catch (error) {
      console.error('Error tracking interaction:', error);
    }
  };

  const updateProfile = async (updates: Partial<AnonymousProfile>) => {
    if (!anonymousUser?.profile) return;

    try {
      // Use edge function to update profile
      const { data, error } = await supabase.functions.invoke('manage-anonymous-user', {
        body: { 
          sessionId: anonymousUser.sessionId, 
          updateProfile: updates 
        }
      });

      if (error) throw error;

      // Update local state
      setAnonymousUser(prev => prev ? {
        ...prev,
        profile: prev.profile ? { ...prev.profile, ...updates } : undefined
      } : null);

      // Track profile update
      await trackInteraction('profile_update', updates);
    } catch (error) {
      console.error('Error updating anonymous profile:', error);
      throw error;
    }
  };

  const addJobSearch = async (searchTerm: string) => {
    if (!anonymousUser?.profile) return;

    const updatedSearches = [...(anonymousUser.profile.job_searches || []), searchTerm];
    await updateProfile({ job_searches: updatedSearches });
  };

  const addViewedJob = async (jobId: string) => {
    if (!anonymousUser?.profile) return;

    const updatedViewed = [...(anonymousUser.profile.viewed_jobs || []), jobId];
    await updateProfile({ viewed_jobs: updatedViewed });
    await trackInteraction('job_view', { jobId });
  };

  const addAppliedJob = async (jobId: string) => {
    if (!anonymousUser?.profile) return;

    const updatedApplied = [...(anonymousUser.profile.applied_jobs || []), jobId];
    await updateProfile({ applied_jobs: updatedApplied });
    await trackInteraction('job_application', { jobId });
  };

  const inferSkillsFromInteractions = async () => {
    if (!anonymousUser) return;

    try {
      // Use edge function to get interactions since types aren't updated yet
      const { data: response, error } = await supabase.functions.invoke('manage-anonymous-user', {
        body: { 
          sessionId: anonymousUser.sessionId, 
          getInteractions: true 
        }
      });

      if (error) throw error;

      // Extract skills from interaction data (simplified)
      const inferredSkills = new Set<string>();
      
      response?.interactions?.forEach((interaction: any) => {
        const data = interaction.interaction_data;
        if (data.searchTerm) {
          // Extract potential skills from search terms
          const terms = data.searchTerm.toLowerCase().split(' ');
          terms.forEach((term: string) => {
            if (['javascript', 'react', 'python', 'sql', 'aws', 'docker', 'kubernetes'].includes(term)) {
              inferredSkills.add(term);
            }
          });
        }
      });

      if (inferredSkills.size > 0) {
        const currentSkills = anonymousUser.profile?.skills || [];
        const newSkills = [...new Set([...currentSkills, ...Array.from(inferredSkills)])];
        await updateProfile({ skills: newSkills });
      }
    } catch (error) {
      console.error('Error inferring skills:', error);
    }
  };

  const generateRecommendations = async () => {
    if (!anonymousUser?.profile) return [];

    try {
      // Get active jobs
      const { data: jobs, error: jobsError } = await supabase
        .from('jobs')
        .select('*')
        .eq('status', 'active')
        .limit(10);

      if (jobsError) throw jobsError;

      const recommendations = [];
      
      for (const job of jobs || []) {
        // Simple matching logic based on anonymous profile
        const profile = anonymousUser.profile;
        let score = 0;

        // Skills match
        if (profile.skills?.length > 0) {
          const jobSkills = (job.requirements || []).join(' ').toLowerCase();
          const matchingSkills = profile.skills.filter(skill => 
            jobSkills.includes(skill.toLowerCase())
          );
          score += (matchingSkills.length / profile.skills.length) * 40;
        }

        // Location preference
        if (profile.preferred_location && job.location?.toLowerCase().includes(profile.preferred_location.toLowerCase())) {
          score += 20;
        }

        // Role preferences
        if (profile.role_preferences?.length > 0) {
          const jobTitle = job.title.toLowerCase();
          const matchingRoles = profile.role_preferences.filter(role => 
            jobTitle.includes(role.toLowerCase())
          );
          score += (matchingRoles.length / profile.role_preferences.length) * 30;
        }

        // Interaction history boost
        if (profile.viewed_jobs?.includes(job.id)) {
          score += 10;
        }

        if (score >= 20) { // Minimum threshold
          recommendations.push({
            job,
            score: Math.min(Math.round(score), 100),
            reasons: [
              ...(profile.skills?.length > 0 ? ['Skills match'] : []),
              ...(profile.preferred_location ? ['Location preference'] : []),
              ...(profile.viewed_jobs?.includes(job.id) ? ['Previously viewed'] : [])
            ]
          });
        }
      }

      // Sort by score
      recommendations.sort((a, b) => b.score - a.score);
      
      await trackInteraction('recommendations_generated', { count: recommendations.length });
      
      return recommendations;
    } catch (error) {
      console.error('Error generating recommendations:', error);
      return [];
    }
  };

  return {
    anonymousUser,
    loading,
    trackInteraction,
    updateProfile,
    addJobSearch,
    addViewedJob,
    addAppliedJob,
    inferSkillsFromInteractions,
    generateRecommendations,
    isUnauthorized: true, // Always true for anonymous users
    role: 'unauthorized' as AppRole
  };
}