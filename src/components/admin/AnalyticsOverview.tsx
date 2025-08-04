import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart
} from "recharts";
import { 
  Users, 
  Briefcase, 
  Calendar, 
  TrendingUp, 
  Star, 
  Clock,
  Brain,
  Target
} from "lucide-react";

interface AnalyticsData {
  totalInterviewSessions: number;
  totalJobs: number;
  completedInterviews: number;
  averageScore: number;
  interviewsByStatus: Array<{ status: string; count: number; color: string }>;
  interviewsByMonth: Array<{ month: string; count: number }>;
  topPerformingJobs: Array<{ job_title: string; interviews: number; avg_score: number }>;
  aiProviderUsage: Array<{ provider: string; usage: number }>;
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
      // Load jobs data
      const { data: jobs, error: jobsError } = await supabase
        .from('jobs')
        .select('id, title, status');

      if (jobsError) throw jobsError;

      // Load interview sessions with job details
      const { data: interviews, error: interviewsError } = await supabase
        .from('interview_sessions')
        .select(`
          score, 
          status, 
          created_at,
          application_id,
          applications!interview_sessions_application_id_fkey(
            job_id,
            jobs!applications_job_id_fkey(title)
          )
        `);

      if (interviewsError) throw interviewsError;

      // Process data
      const totalInterviewSessions = interviews?.length || 0;
      const totalJobs = jobs?.filter(job => job.status === 'active').length || 0;
      const completedInterviews = interviews?.filter(interview => interview.status === 'completed').length || 0;

      // Calculate average score
      const scoredInterviews = interviews?.filter(i => i.score && i.status === 'completed') || [];
      const averageScore = scoredInterviews.length > 0 
        ? Math.round(scoredInterviews.reduce((sum, i) => sum + (i.score || 0), 0) / scoredInterviews.length)
        : 0;

      // Interviews by status
      const statusCounts = interviews?.reduce((acc, interview) => {
        acc[interview.status] = (acc[interview.status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>) || {};

      const statusColors = {
        scheduled: '#fbbf24',
        in_progress: '#3b82f6', 
        completed: '#10b981',
        cancelled: '#ef4444'
      };

      const interviewsByStatus = Object.entries(statusCounts).map(([status, count]) => ({
        status: status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
        count,
        color: statusColors[status as keyof typeof statusColors] || '#6b7280'
      }));

      // Interviews by month (last 6 months)
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

      const monthlyInterviews = interviews?.filter(i => 
        new Date(i.created_at) >= sixMonthsAgo
      ).reduce((acc, interview) => {
        const month = new Date(interview.created_at).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
        acc[month] = (acc[month] || 0) + 1;
        return acc;
      }, {} as Record<string, number>) || {};

      const interviewsByMonth = Object.entries(monthlyInterviews).map(([month, count]) => ({
        month,
        count
      }));

      // Top performing jobs by interview volume
      const jobPerformance = interviews?.reduce((acc, interview) => {
        const jobTitle = interview.applications?.jobs?.title;
        if (!jobTitle) return acc;
        if (!acc[jobTitle]) {
          acc[jobTitle] = { interviews: 0, totalScore: 0, scoreCount: 0 };
        }
        acc[jobTitle].interviews++;
        if (interview.score) {
          acc[jobTitle].totalScore += interview.score;
          acc[jobTitle].scoreCount++;
        }
        return acc;
      }, {} as Record<string, { interviews: number; totalScore: number; scoreCount: number }>) || {};

      const topPerformingJobs = Object.entries(jobPerformance)
        .map(([job_title, data]) => ({
          job_title,
          interviews: data.interviews,
          avg_score: data.scoreCount > 0 ? Math.round(data.totalScore / data.scoreCount) : 0
        }))
        .sort((a, b) => b.interviews - a.interviews)
        .slice(0, 5);

      // AI Provider usage (mock data since we don't track this yet)
      const aiProviderUsage = [
        { provider: 'OpenAI', usage: 65 },
        { provider: 'Anthropic', usage: 35 }
      ];

      setAnalytics({
        totalInterviewSessions,
        totalJobs,
        completedInterviews,
        averageScore,
        interviewsByStatus,
        interviewsByMonth,
        topPerformingJobs,
        aiProviderUsage
      });

    } catch (error) {
      console.error('Error loading analytics:', error);
      toast({
        title: "Error",
        description: "Failed to load analytics data",
        variant: "destructive",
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Interview Sessions</p>
                <p className="text-2xl font-bold">{analytics.totalInterviewSessions}</p>
              </div>
              <Users className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Jobs</p>
                <p className="text-2xl font-bold">{analytics.totalJobs}</p>
              </div>
              <Briefcase className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Completed Interviews</p>
                <p className="text-2xl font-bold">{analytics.completedInterviews}</p>
              </div>
              <Calendar className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Average AI Score</p>
                <p className="text-2xl font-bold">{analytics.averageScore}/100</p>
              </div>
              <Star className="h-8 w-8 text-warning fill-warning" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Interview Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Interview Status Distribution
            </CardTitle>
            <CardDescription>
              Breakdown of interviews by current status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analytics.interviewsByStatus}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ status, count }) => `${status}: ${count}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {analytics.interviewsByStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Interview Trends */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Interview Activity (Last 6 Months)
            </CardTitle>
            <CardDescription>
              Monthly interview completion trends
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={analytics.interviewsByMonth}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Area 
                  type="monotone" 
                  dataKey="count" 
                  stroke="hsl(var(--primary))" 
                  fill="hsl(var(--primary))" 
                  fillOpacity={0.3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Performing Jobs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="h-5 w-5" />
            Top Performing Jobs
          </CardTitle>
          <CardDescription>
            Jobs with highest interview volumes and AI scores
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analytics.topPerformingJobs}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="job_title" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip />
              <Bar yAxisId="left" dataKey="interviews" fill="hsl(var(--primary))" name="Interviews" />
              <Bar yAxisId="right" dataKey="avg_score" fill="hsl(var(--warning))" name="Avg Score" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* AI Provider Usage */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AI Provider Usage
          </CardTitle>
          <CardDescription>
            Distribution of AI provider usage across interviews
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analytics.aiProviderUsage.map((provider) => (
              <div key={provider.provider} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Badge variant="outline">{provider.provider}</Badge>
                  <span className="text-sm">{provider.usage}% usage</span>
                </div>
                <div className="flex-1 mx-4">
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all duration-300" 
                      style={{ width: `${provider.usage}%` }}
                    ></div>
                  </div>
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