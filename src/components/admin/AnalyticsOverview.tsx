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
  totalApplications: number;
  totalJobs: number;
  totalInterviews: number;
  averageScore: number;
  applicationsByStatus: Array<{ status: string; count: number; color: string }>;
  interviewsByMonth: Array<{ month: string; count: number }>;
  topPerformingJobs: Array<{ job_title: string; applications: number; avg_score: number }>;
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
      // Load applications data
      const { data: applications, error: appsError } = await supabase
        .from('applications')
        .select(`
          status, 
          ai_score, 
          created_at,
          jobs!applications_job_id_fkey(title)
        `);

      if (appsError) throw appsError;

      // Load jobs data
      const { data: jobs, error: jobsError } = await supabase
        .from('jobs')
        .select('id, title, status');

      if (jobsError) throw jobsError;

      // Load interview sessions
      const { data: interviews, error: interviewsError } = await supabase
        .from('interview_sessions')
        .select('score, status, created_at');

      if (interviewsError) throw interviewsError;

      // Process data
      const totalApplications = applications?.length || 0;
      const totalJobs = jobs?.filter(job => job.status === 'active').length || 0;
      const totalInterviews = interviews?.filter(interview => interview.status === 'completed').length || 0;

      // Calculate average score
      const completedInterviews = interviews?.filter(i => i.score && i.status === 'completed') || [];
      const averageScore = completedInterviews.length > 0 
        ? Math.round(completedInterviews.reduce((sum, i) => sum + (i.score || 0), 0) / completedInterviews.length)
        : 0;

      // Applications by status
      const statusCounts = applications?.reduce((acc, app) => {
        acc[app.status] = (acc[app.status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>) || {};

      const statusColors = {
        pending: '#fbbf24',
        screened: '#6b7280',
        interview_scheduled: '#3b82f6',
        interviewed: '#10b981',
        accepted: '#059669',
        rejected: '#ef4444'
      };

      const applicationsByStatus = Object.entries(statusCounts).map(([status, count]) => ({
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

      // Top performing jobs  
      const jobPerformance = applications?.reduce((acc, app) => {
        const jobTitle = app.jobs?.title;
        if (!jobTitle) return acc;
        if (!acc[jobTitle]) {
          acc[jobTitle] = { applications: 0, totalScore: 0, scoreCount: 0 };
        }
        acc[jobTitle].applications++;
        if (app.ai_score) {
          acc[jobTitle].totalScore += app.ai_score;
          acc[jobTitle].scoreCount++;
        }
        return acc;
      }, {} as Record<string, { applications: number; totalScore: number; scoreCount: number }>) || {};

      const topPerformingJobs = Object.entries(jobPerformance)
        .map(([job_title, data]) => ({
          job_title,
          applications: data.applications,
          avg_score: data.scoreCount > 0 ? Math.round(data.totalScore / data.scoreCount) : 0
        }))
        .sort((a, b) => b.applications - a.applications)
        .slice(0, 5);

      // AI Provider usage (mock data since we don't track this yet)
      const aiProviderUsage = [
        { provider: 'OpenAI', usage: 65 },
        { provider: 'Anthropic', usage: 35 }
      ];

      setAnalytics({
        totalApplications,
        totalJobs,
        totalInterviews,
        averageScore,
        applicationsByStatus,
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
                <p className="text-sm font-medium text-muted-foreground">Total Applications</p>
                <p className="text-2xl font-bold">{analytics.totalApplications}</p>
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
                <p className="text-2xl font-bold">{analytics.totalInterviews}</p>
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
        {/* Application Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Application Status Distribution
            </CardTitle>
            <CardDescription>
              Breakdown of applications by current status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analytics.applicationsByStatus}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ status, count }) => `${status}: ${count}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {analytics.applicationsByStatus.map((entry, index) => (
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
            Jobs with highest application volumes and AI scores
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
              <Bar yAxisId="left" dataKey="applications" fill="hsl(var(--primary))" name="Applications" />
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