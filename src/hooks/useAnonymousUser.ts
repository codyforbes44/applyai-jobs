import { useState, useEffect, useRef } from 'react';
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

/**
 * Non-blocking anonymous user tracking.
 * Initializes in background without blocking UI.
 */
export function useAnonymousUser() {
  const [anonymousUser, setAnonymousUser] = useState<AnonymousUser | null>(null);
  const [loading, setLoading] = useState(false); // Start as false - non-blocking
  const initializingRef = useRef(false);

  useEffect(() => {
    // Skip on auth pages
    const isAuthPage = window.location.pathname.startsWith('/auth') || 
                       window.location.pathname.startsWith('/login') ||
                       window.location.pathname.startsWith('/signup');
    
    if (isAuthPage || initializingRef.current) return;
    
    initializingRef.current = true;
    
    // Use requestIdleCallback for non-blocking initialization
    const initializeAsync = () => {
      initializeAnonymousUser();
    };
    
    if ('requestIdleCallback' in window) {
      (window as any).requestIdleCallback(initializeAsync, { timeout: 2000 });
    } else {
      setTimeout(initializeAsync, 100);
    }
  }, []);

  const initializeAnonymousUser = async () => {
    try {
      setLoading(true);
      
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
        localStorage.setItem('anonymous_session_id', data.sessionId);
        
        setAnonymousUser({
          id: data.anonymousUserId,
          sessionId: data.sessionId
        });

        // Load profile in background
        loadAnonymousProfile(data.anonymousUserId);
      }
    } catch (error) {
      console.error('Error initializing anonymous user:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAnonymousProfile = async (anonymousUserId: string) => {
    try {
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
      const { error } = await supabase.functions.invoke('manage-anonymous-user', {
        body: { 
          sessionId: anonymousUser.sessionId, 
          updateProfile: updates 
        }
      });

      if (error) throw error;

      setAnonymousUser(prev => prev ? {
        ...prev,
        profile: prev.profile ? { ...prev.profile, ...updates } : undefined
      } : null);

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
      const { data: response, error } = await supabase.functions.invoke('manage-anonymous-user', {
        body: { 
          sessionId: anonymousUser.sessionId, 
          getInteractions: true 
        }
      });

      if (error) throw error;

      const inferredSkills = new Set<string>();
      
      response?.interactions?.forEach((interaction: any) => {
        const data = interaction.interaction_data;
        if (data.searchTerm) {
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
      const { data: jobs, error: jobsError } = await supabase
        .from('jobs')
        .select('*')
        .eq('status', 'active')
        .limit(10);

      if (jobsError) throw jobsError;

      const recommendations = [];
      
      for (const job of jobs || []) {
        const profile = anonymousUser.profile;
        let score = 0;

        if (profile.skills?.length > 0) {
          const jobSkills = (job.requirements || []).join(' ').toLowerCase();
          const matchingSkills = profile.skills.filter(skill => 
            jobSkills.includes(skill.toLowerCase())
          );
          score += (matchingSkills.length / profile.skills.length) * 40;
        }

        if (profile.preferred_location && job.location?.toLowerCase().includes(profile.preferred_location.toLowerCase())) {
          score += 20;
        }

        if (profile.role_preferences?.length > 0) {
          const jobTitle = job.title.toLowerCase();
          const matchingRoles = profile.role_preferences.filter(role => 
            jobTitle.includes(role.toLowerCase())
          );
          score += (matchingRoles.length / profile.role_preferences.length) * 30;
        }

        if (profile.viewed_jobs?.includes(job.id)) {
          score += 10;
        }

        if (score >= 20) {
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
    isUnauthorized: true,
    role: 'unauthorized' as AppRole
  };
}
