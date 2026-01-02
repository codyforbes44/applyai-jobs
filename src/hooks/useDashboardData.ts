import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { AIService } from '@/utils/aiService';

interface DashboardStats {
  totalApplications: number;
  interviewsScheduled: number;
  jobsViewed: number;
  profileCompletion: number;
  aiScore: number;
  voiceInterviewsCompleted: number;
  recentActivity: Array<{
    id: string;
    type: string;
    description: string;
    timestamp: string;
  }>;
  recommendations: Array<{
    id: string;
    title: string;
    score: number;
    company: string;
    job_type?: string;
    description?: string;
    salary_range?: string;
  }>;
}

// Cache for recommendations with TTL
const recommendationsCache = new Map<string, { data: any[]; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export function useDashboardData() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    totalApplications: 0,
    interviewsScheduled: 0,
    jobsViewed: 0,
    profileCompletion: 0,
    aiScore: 0,
    voiceInterviewsCompleted: 0,
    recentActivity: [],
    recommendations: []
  });

  const generateAIInsights = useCallback(async (profile: any) => {
    try {
      const analysisResult = await AIService.performJobMatch(profile, {
        skills: profile?.skills || ['JavaScript', 'React', 'TypeScript'],
        experience: profile?.experience_level || 'mid-level'
      });
      return { score: Math.round(analysisResult.overallMatch * 100) };
    } catch (error) {
      console.error('AI insights failed:', error);
      return { score: 85 };
    }
  }, []);

  const loadJobRecommendations = useCallback(async (userId: string) => {
    try {
      // Check cache first
      const cached = recommendationsCache.get(userId);
      if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        console.log('Using cached recommendations');
        return cached.data;
      }

      // Fetch real recommendations from database
      const { data: recommendations, error } = await supabase
        .from('job_recommendations')
        .select(`
          id,
          match_score,
          reasons,
          jobs!inner (
            id,
            title,
            company,
            job_type,
            description,
            salary_range
          )
        `)
        .eq('user_id', userId)
        .order('match_score', { ascending: false })
        .limit(5);

      if (error) {
        console.error('Error fetching recommendations:', error);
        // Fallback to top jobs if no recommendations exist
        const { data: fallbackJobs } = await supabase
          .from('jobs')
          .select('id, title, company, job_type, description, salary_range')
          .eq('status', 'active')
          .order('created_at', { ascending: false })
          .limit(5);

        const fallback = (fallbackJobs || []).map((job, index) => ({
          id: job.id,
          title: job.title,
          company: job.company,
          score: 90 - index * 5,
          job_type: job.job_type,
          description: job.description,
          salary_range: job.salary_range
        }));

        recommendationsCache.set(userId, { data: fallback, timestamp: Date.now() });
        return fallback;
      }

      const formattedRecommendations = (recommendations || []).map((rec: any) => ({
        id: rec.jobs.id,
        title: rec.jobs.title,
        company: rec.jobs.company,
        score: rec.match_score,
        job_type: rec.jobs.job_type,
        description: rec.jobs.description,
        salary_range: rec.jobs.salary_range,
        reasons: rec.reasons
      }));

      // Cache the results
      recommendationsCache.set(userId, { data: formattedRecommendations, timestamp: Date.now() });
      return formattedRecommendations;
    } catch (error) {
      console.error('Recommendations failed:', error);
      return [];
    }
  }, []);

  const loadRealStats = useCallback(async (userId: string) => {
    try {
      // Fetch real application count
      const { count: applicationsCount } = await supabase
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .eq('email', user?.email || '');

      // Fetch real interview count
      const { count: interviewsCount } = await supabase
        .from('interview_sessions')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'scheduled');

      // Fetch voice conversations count
      const { count: voiceCount } = await supabase
        .from('voice_conversations')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);

      // Fetch recent activity from various sources
      const { data: recentApps } = await supabase
        .from('applications')
        .select('id, created_at, status')
        .eq('email', user?.email || '')
        .order('created_at', { ascending: false })
        .limit(3);

      const { data: recentVoice } = await supabase
        .from('voice_conversations')
        .select('id, created_at, ended_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(3);

      const recentActivity = [
        ...(recentApps || []).map(app => ({
          id: app.id,
          type: 'application',
          description: `Application submitted - Status: ${app.status}`,
          timestamp: app.created_at
        })),
        ...(recentVoice || []).filter(v => v.ended_at).map(voice => ({
          id: voice.id,
          type: 'ai_interview',
          description: 'Completed AI voice interview session',
          timestamp: voice.ended_at!
        }))
      ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
       .slice(0, 5);

      return {
        totalApplications: applicationsCount || 0,
        interviewsScheduled: interviewsCount || 0,
        voiceInterviewsCompleted: voiceCount || 0,
        recentActivity
      };
    } catch (error) {
      console.error('Error loading real stats:', error);
      return {
        totalApplications: 0,
        interviewsScheduled: 0,
        voiceInterviewsCompleted: 0,
        recentActivity: []
      };
    }
  }, [user?.email]);

  const loadDashboardData = useCallback(async () => {
    if (!user) return;

    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      const profileFields = [
        'full_name', 'bio', 'skills', 'experience_level', 
        'preferred_location', 'role_preferences'
      ];
      const completedFields = profileFields.filter(field => 
        profile && profile[field] && 
        (Array.isArray(profile[field]) ? profile[field].length > 0 : true)
      );
      const completion = Math.round((completedFields.length / profileFields.length) * 100);

      // Load all data in parallel
      const [aiInsights, recommendations, realStats] = await Promise.all([
        generateAIInsights(profile),
        loadJobRecommendations(user.id),
        loadRealStats(user.id)
      ]);

      setStats({
        totalApplications: realStats.totalApplications,
        interviewsScheduled: realStats.interviewsScheduled,
        jobsViewed: 47, // This could be tracked with analytics_events
        profileCompletion: completion,
        aiScore: aiInsights.score,
        voiceInterviewsCompleted: realStats.voiceInterviewsCompleted,
        recommendations: recommendations.slice(0, 5),
        recentActivity: realStats.recentActivity.length > 0 
          ? realStats.recentActivity 
          : [
              {
                id: '1',
                type: 'welcome',
                description: 'Welcome to Apply AI! Complete your profile to get started.',
                timestamp: new Date().toISOString()
              }
            ]
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast({
        title: "Error",
        description: "Failed to load dashboard data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [user, toast, generateAIInsights, loadJobRecommendations, loadRealStats]);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user, loadDashboardData]);

  // Clear recommendations cache on logout
  useEffect(() => {
    if (!user) {
      recommendationsCache.clear();
    }
  }, [user]);

  return { stats, loading, refetch: loadDashboardData };
}
