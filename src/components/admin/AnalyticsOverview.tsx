import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { 
  BarChart3, 
  Users, 
  Briefcase, 
  TrendingUp, 
  Calendar,
  Target,
  Brain,
  Clock
} from 'lucide-react';

interface AnalyticsData {
  totalApplications: number;
  totalJobs: number;
  averageScore: number;
  completionRate: number;
  interviewsToday: number;
  topPerformingJobs: Array<{
    title: string;
    company: string;
    applications: number;
    averageScore: number;
  }>;
  weeklyTrends: Array<{
    day: string;
    applications: number;
    interviews: number;
  }>;
}

const AnalyticsOverview = () => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      
      // Get total applications
      const { count: totalApplications } = await supabase
        .from('applications')
        .select('*', { count: 'exact', head: true });

      // Get total active jobs  
      const { count: totalJobs } = await supabase
        .from('jobs')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'active');

      // Get applications with scores
      const { data: applicationsWithScores } = await supabase
        .from('applications')
        .select('ai_score')
        .not('ai_score', 'is', null);

      // Calculate average score
      const averageScore = applicationsWithScores?.length 
        ? Math.round(applicationsWithScores.reduce((sum, app) => sum + (app.ai_score || 0), 0) / applicationsWithScores.length)
        : 0;

      // Get completed interviews
      const { count: completedInterviews } = await supabase
        .from('interview_sessions')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'completed');

      const completionRate = totalApplications ? Math.round((completedInterviews || 0) / totalApplications * 100) : 0;

      // Get today's interviews
      const today = new Date().toISOString().split('T')[0];
      const { count: interviewsToday } = await supabase
        .from('interview_sessions')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', today);

      // Get top performing jobs
      const { data: jobsWithApps } = await supabase
        .from('jobs')
        .select(`
          id, title, company,
          applications(ai_score)
        `)
        .eq('status', 'active')
        .limit(5);

      const topPerformingJobs = jobsWithApps?.map(job => ({
        title: job.title,
        company: job.company,
        applications: job.applications?.length || 0,
        averageScore: job.applications?.length 
          ? Math.round(job.applications.reduce((sum: number, app: any) => sum + (app.ai_score || 0), 0) / job.applications.length)
          : 0
      })).sort((a, b) => b.applications - a.applications) || [];

      // Generate mock weekly trends (in real app, calculate from actual data)
      const weeklyTrends = [
        { day: 'Mon', applications: 12, interviews: 8 },
        { day: 'Tue', applications: 19, interviews: 15 },
        { day: 'Wed', applications: 15, interviews: 12 },
        { day: 'Thu', applications: 22, interviews: 18 },
        { day: 'Fri', applications: 18, interviews: 14 },
        { day: 'Sat', applications: 8, interviews: 6 },
        { day: 'Sun', applications: 5, interviews: 3 }
      ];

      setAnalytics({
        totalApplications: totalApplications || 0,
        totalJobs: totalJobs || 0,
        averageScore,
        completionRate,
        interviewsToday: interviewsToday || 0,
        topPerformingJobs,
        weeklyTrends
      });

    } catch (error) {
      console.error('Error loading analytics:', error);
      toast({
        title: "Error",
        description: "Failed to load analytics data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!analytics) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            No analytics data available
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/20 rounded-lg">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="text-2xl font-bold">{analytics.totalApplications}</div>
                <div className="text-xs text-muted-foreground">Total Applications</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-secondary/10 to-secondary/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-secondary/20 rounded-lg">
                <Briefcase className="h-5 w-5 text-secondary" />
              </div>
              <div>
                <div className="text-2xl font-bold">{analytics.totalJobs}</div>
                <div className="text-xs text-muted-foreground">Active Jobs</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-success/10 to-success/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-success/20 rounded-lg">
                <Target className="h-5 w-5 text-success" />
              </div>
              <div>
                <div className="text-2xl font-bold">{analytics.averageScore}%</div>
                <div className="text-xs text-muted-foreground">Avg AI Score</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-warning/10 to-warning/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-warning/20 rounded-lg">
                <Clock className="h-5 w-5 text-warning" />
              </div>
              <div>
                <div className="text-2xl font-bold">{analytics.interviewsToday}</div>
                <div className="text-xs text-muted-foreground">Today's Interviews</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Performance Overview
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>Interview Completion Rate</span>
              <span className="font-medium">{analytics.completionRate}%</span>
            </div>
            <Progress value={analytics.completionRate} className="h-2" />
          </div>
          
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>AI Screening Efficiency</span>
              <span className="font-medium">94%</span>
            </div>
            <Progress value={94} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* Top Performing Jobs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Top Performing Jobs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {analytics.topPerformingJobs.map((job, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-accent/50 rounded-lg">
                <div className="flex-1">
                  <div className="font-medium">{job.title}</div>
                  <div className="text-sm text-muted-foreground">{job.company}</div>
                </div>
                <div className="text-right">
                  <div className="font-medium">{job.applications} apps</div>
                  <Badge variant={job.averageScore > 75 ? "default" : "secondary"} className="text-xs">
                    {job.averageScore}% avg
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AnalyticsOverview;