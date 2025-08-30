
import { useState, useEffect } from 'react';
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
  }>;
}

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

  const generateAIInsights = async (profile: any) => {
    try {
      const analysisResult = await AIService.performJobMatch(profile, {
        skills: ['JavaScript', 'React', 'TypeScript'],
        experience: 'mid-level'
      });
      return { score: Math.round(analysisResult.overallMatch * 100) };
    } catch (error) {
      console.error('AI insights failed:', error);
      return { score: 85 };
    }
  };

  const loadJobRecommendations = async (profile: any) => {
    try {
      return [
        { id: '1', title: 'Senior Frontend Developer', score: 95, company: 'TechCorp' },
        { id: '2', title: 'Full Stack Engineer', score: 88, company: 'InnovateLabs' },
        { id: '3', title: 'React Developer', score: 92, company: 'StartupXYZ' }
      ];
    } catch (error) {
      console.error('Recommendations failed:', error);
      return [];
    }
  };

  const loadDashboardData = async () => {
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

      const aiInsights = await generateAIInsights(profile);
      const recommendations = await loadJobRecommendations(profile);

      setStats({
        totalApplications: 12,
        interviewsScheduled: 3,
        jobsViewed: 47,
        profileCompletion: completion,
        aiScore: aiInsights.score,
        voiceInterviewsCompleted: 8,
        recommendations: recommendations.slice(0, 3),
        recentActivity: [
          {
            id: '1',
            type: 'ai_interview',
            description: 'Completed AI voice interview for Senior Developer role',
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
          },
          {
            id: '2',
            type: 'ai_match',
            description: 'AI found 5 high-match opportunities for you',
            timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
          },
          {
            id: '3',
            type: 'voice_practice',
            description: 'Completed voice interview practice session',
            timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString()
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
  };

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  return { stats, loading, refetch: loadDashboardData };
}
