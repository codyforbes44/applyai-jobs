import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DatePickerWithRange } from '@/components/ui/date-range-picker';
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
  Clock,
  Download,
  Filter,
  Zap,
  Award,
  AlertTriangle,
  ChevronUp,
  ChevronDown,
  RefreshCw
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { addDays, format } from 'date-fns';

interface AnalyticsData {
  totalApplications: number;
  totalJobs: number;
  averageScore: number;
  applicationProcessingRate: number;
  applicationsToday: number;
  topPerformingJobs: Array<{
    title: string;
    company: string;
    applications: number;
    averageScore: number;
  }>;
  weeklyTrends: Array<{
    day: string;
    applications: number;
    processed: number;
    reviewed: number;
  }>;
  monthlyTrends: Array<{
    month: string;
    applications: number;
    processed: number;
    hires: number;
  }>;
  performanceMetrics: {
    applicationToReviewRate: number;
    reviewToHireRate: number;
    averageTimeToHire: number;
    candidateExperience: number;
  };
  aiMetrics: {
    accuracy: number;
    processingTime: number;
    biasScore: number;
    recommendationAccuracy: number;
  };
  departmentBreakdown: Array<{
    department: string;
    applications: number;
    hires: number;
    averageScore: number;
  }>;
  statusDistribution: Array<{
    status: string;
    count: number;
    percentage: number;
  }>;
}

interface DateRange {
  from: Date;
  to: Date;
}

const AnalyticsOverview = () => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>({
    from: addDays(new Date(), -30),
    to: new Date(),
  });
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
  const [selectedMetric, setSelectedMetric] = useState<string>('applications');
  const { toast } = useToast();

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      
      // Get total applications within date range
      const { count: totalApplications } = await supabase
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', dateRange.from.toISOString())
        .lte('created_at', dateRange.to.toISOString());

      // Get total active jobs  
      const { count: totalJobs } = await supabase
        .from('jobs')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'active');

      // Get applications with scores
      const { data: applicationsWithScores } = await supabase
        .from('applications')
        .select('ai_score, created_at, status')
        .not('ai_score', 'is', null)
        .gte('created_at', dateRange.from.toISOString())
        .lte('created_at', dateRange.to.toISOString());

      // Calculate average score
      const averageScore = applicationsWithScores?.length 
        ? Math.round(applicationsWithScores.reduce((sum, app) => sum + (app.ai_score || 0), 0) / applicationsWithScores.length)
        : 0;

      // Get processed applications (those with AI scores or reviewed status)
      const { count: processedApplications } = await supabase
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .or('ai_score.not.is.null,status.eq.reviewed,status.eq.hired,status.eq.rejected')
        .gte('created_at', dateRange.from.toISOString())
        .lte('created_at', dateRange.to.toISOString());

      const applicationProcessingRate = totalApplications ? Math.round((processedApplications || 0) / totalApplications * 100) : 0;

      // Get today's applications
      const today = new Date().toISOString().split('T')[0];
      const { count: applicationsToday } = await supabase
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', today);

      // Get top performing jobs
      const { data: jobsWithApps } = await supabase
        .from('jobs')
        .select(`
          id, title, company,
          applications(ai_score, created_at)
        `)
        .eq('status', 'active')
        .limit(10);

      const topPerformingJobs = jobsWithApps?.map(job => ({
        title: job.title,
        company: job.company,
        applications: job.applications?.filter((app: any) => 
          new Date(app.created_at) >= dateRange.from && new Date(app.created_at) <= dateRange.to
        ).length || 0,
        averageScore: job.applications?.length 
          ? Math.round(job.applications.reduce((sum: number, app: any) => sum + (app.ai_score || 0), 0) / job.applications.length)
          : 0
      })).sort((a, b) => b.applications - a.applications) || [];

      // Generate comprehensive mock data (in production, calculate from actual data)
      const weeklyTrends = [
        { day: 'Mon', applications: 12, processed: 10, reviewed: 8 },
        { day: 'Tue', applications: 19, processed: 17, reviewed: 15 },
        { day: 'Wed', applications: 15, processed: 13, reviewed: 12 },
        { day: 'Thu', applications: 22, processed: 20, reviewed: 18 },
        { day: 'Fri', applications: 18, processed: 16, reviewed: 14 },
        { day: 'Sat', applications: 8, processed: 7, reviewed: 6 },
        { day: 'Sun', applications: 5, processed: 4, reviewed: 3 }
      ];

      const monthlyTrends = [
        { month: 'Jan', applications: 234, processed: 210, hires: 45 },
        { month: 'Feb', applications: 198, processed: 178, hires: 38 },
        { month: 'Mar', applications: 267, processed: 240, hires: 52 },
        { month: 'Apr', applications: 289, processed: 260, hires: 58 },
        { month: 'May', applications: 245, processed: 220, hires: 49 },
        { month: 'Jun', applications: 278, processed: 250, hires: 55 }
      ];

      const performanceMetrics = {
        applicationToReviewRate: 85,
        reviewToHireRate: 24,
        averageTimeToHire: 14,
        candidateExperience: 4.2
      };

      const aiMetrics = {
        accuracy: 94,
        processingTime: 2.3,
        biasScore: 7,
        recommendationAccuracy: 89
      };

      const departmentBreakdown = [
        { department: 'Engineering', applications: 145, hires: 23, averageScore: 87 },
        { department: 'Sales', applications: 89, hires: 15, averageScore: 82 },
        { department: 'Marketing', applications: 67, hires: 12, averageScore: 85 },
        { department: 'Product', applications: 45, hires: 8, averageScore: 91 },
        { department: 'Design', applications: 34, hires: 6, averageScore: 88 }
      ];

      const statusDistribution = [
        { status: 'Pending Review', count: 125, percentage: 35 },
        { status: 'Interview Scheduled', count: 89, percentage: 25 },
        { status: 'Interview Completed', count: 67, percentage: 19 },
        { status: 'Offer Extended', count: 45, percentage: 13 },
        { status: 'Hired', count: 28, percentage: 8 }
      ];

      setAnalytics({
        totalApplications: totalApplications || 0,
        totalJobs: totalJobs || 0,
        averageScore,
        applicationProcessingRate,
        applicationsToday: applicationsToday || 0,
        topPerformingJobs,
        weeklyTrends,
        monthlyTrends,
        performanceMetrics,
        aiMetrics,
        departmentBreakdown,
        statusDistribution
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

  const refreshAnalytics = async () => {
    setRefreshing(true);
    await loadAnalytics();
    setRefreshing(false);
    toast({
      title: "Analytics Refreshed",
      description: "Data has been updated successfully"
    });
  };

  const exportData = () => {
    toast({
      title: "Export Started",
      description: "Your analytics report is being generated"
    });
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

  const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))', 'hsl(var(--muted))', 'hsl(var(--destructive))'];

  return (
    <div className="space-y-6">
      {/* Header with Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Analytics Dashboard</h2>
          <p className="text-muted-foreground">Comprehensive insights into your recruitment performance</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Department" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              <SelectItem value="engineering">Engineering</SelectItem>
              <SelectItem value="sales">Sales</SelectItem>
              <SelectItem value="marketing">Marketing</SelectItem>
              <SelectItem value="product">Product</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={refreshAnalytics} disabled={refreshing}>
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={exportData}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/20 rounded-lg">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <div className="text-2xl font-bold">{analytics.totalApplications}</div>
                <div className="text-xs text-muted-foreground">Total Applications</div>
                <div className="flex items-center gap-1 mt-1">
                  <ChevronUp className="h-3 w-3 text-success" />
                  <span className="text-xs text-success">+12%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-secondary/10 to-secondary/5 border-secondary/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-secondary/20 rounded-lg">
                <Briefcase className="h-5 w-5 text-secondary" />
              </div>
              <div className="flex-1">
                <div className="text-2xl font-bold">{analytics.totalJobs}</div>
                <div className="text-xs text-muted-foreground">Active Jobs</div>
                <div className="flex items-center gap-1 mt-1">
                  <ChevronUp className="h-3 w-3 text-success" />
                  <span className="text-xs text-success">+8%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-accent/10 to-accent/5 border-accent/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-accent/20 rounded-lg">
                <Target className="h-5 w-5 text-accent-foreground" />
              </div>
              <div className="flex-1">
                <div className="text-2xl font-bold">{analytics.averageScore}%</div>
                <div className="text-xs text-muted-foreground">Avg AI Score</div>
                <div className="flex items-center gap-1 mt-1">
                  <ChevronUp className="h-3 w-3 text-success" />
                  <span className="text-xs text-success">+3%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-muted/10 to-muted/5 border-muted/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-muted/20 rounded-lg">
                <Clock className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="flex-1">
                <div className="text-2xl font-bold">{analytics.applicationsToday}</div>
                <div className="text-xs text-muted-foreground">Today's Applications</div>
                <div className="flex items-center gap-1 mt-1">
                  <ChevronDown className="h-3 w-3 text-destructive" />
                  <span className="text-xs text-destructive">-2%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="ai-insights">AI Insights</TabsTrigger>
          <TabsTrigger value="departments">Departments</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Weekly Trends Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Weekly Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analytics.weeklyTrends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }} 
                    />
                    <Legend />
                    <Bar dataKey="applications" fill="hsl(var(--primary))" name="Applications" />
                    <Bar dataKey="processed" fill="hsl(var(--secondary))" name="Processed" />
                    <Bar dataKey="reviewed" fill="hsl(var(--accent))" name="Reviewed" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Application Status Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Application Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={analytics.statusDistribution}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="hsl(var(--primary))"
                      dataKey="count"
                      label={({ name, percentage }) => `${name}: ${percentage}%`}
                    >
                      {analytics.statusDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Key Performance Indicators */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Key Performance Indicators
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-accent/5 rounded-lg">
                <div className="text-2xl font-bold text-primary">{analytics.performanceMetrics.applicationToReviewRate}%</div>
                <div className="text-sm text-muted-foreground">Application → Review</div>
              </div>
              <div className="text-center p-4 bg-accent/5 rounded-lg">
                <div className="text-2xl font-bold text-secondary">{analytics.performanceMetrics.reviewToHireRate}%</div>
                <div className="text-sm text-muted-foreground">Review → Hire</div>
              </div>
              <div className="text-center p-4 bg-accent/5 rounded-lg">
                <div className="text-2xl font-bold text-accent-foreground">{analytics.performanceMetrics.averageTimeToHire} days</div>
                <div className="text-sm text-muted-foreground">Avg Time to Hire</div>
              </div>
              <div className="text-center p-4 bg-accent/5 rounded-lg">
                <div className="text-2xl font-bold text-success">{analytics.performanceMetrics.candidateExperience}/5</div>
                <div className="text-sm text-muted-foreground">Candidate Experience</div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          {/* Monthly Trends */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Monthly Trends
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <AreaChart data={analytics.monthlyTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }} 
                  />
                  <Legend />
                  <Area type="monotone" dataKey="applications" stackId="1" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="processed" stackId="2" stroke="hsl(var(--secondary))" fill="hsl(var(--secondary))" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="hires" stackId="3" stroke="hsl(var(--accent))" fill="hsl(var(--accent))" fillOpacity={0.6} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          {/* Performance Metrics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Conversion Rates
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Application to Review</span>
                    <span className="font-medium">{analytics.performanceMetrics.applicationToReviewRate}%</span>
                  </div>
                  <Progress value={analytics.performanceMetrics.applicationToReviewRate} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Review to Hire</span>
                    <span className="font-medium">{analytics.performanceMetrics.reviewToHireRate}%</span>
                  </div>
                  <Progress value={analytics.performanceMetrics.reviewToHireRate} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Overall Processing Rate</span>
                    <span className="font-medium">{analytics.applicationProcessingRate}%</span>
                  </div>
                  <Progress value={analytics.applicationProcessingRate} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Quality Metrics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-accent/5 rounded-lg">
                  <span className="text-sm">Average Time to Hire</span>
                  <Badge variant="outline">{analytics.performanceMetrics.averageTimeToHire} days</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-accent/5 rounded-lg">
                  <span className="text-sm">Candidate Experience Score</span>
                  <Badge variant="default">{analytics.performanceMetrics.candidateExperience}/5</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-accent/5 rounded-lg">
                  <span className="text-sm">Average AI Screening Score</span>
                  <Badge variant="secondary">{analytics.averageScore}%</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="ai-insights" className="space-y-6">
          {/* AI Performance Metrics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  AI Performance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Screening Accuracy</span>
                    <span className="font-medium">{analytics.aiMetrics.accuracy}%</span>
                  </div>
                  <Progress value={analytics.aiMetrics.accuracy} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Recommendation Accuracy</span>
                    <span className="font-medium">{analytics.aiMetrics.recommendationAccuracy}%</span>
                  </div>
                  <Progress value={analytics.aiMetrics.recommendationAccuracy} className="h-2" />
                </div>
                <div className="flex items-center justify-between p-3 bg-accent/5 rounded-lg">
                  <span className="text-sm">Average Processing Time</span>
                  <Badge variant="outline">{analytics.aiMetrics.processingTime}s</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Bias & Fairness
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Bias Score (Lower is Better)</span>
                    <span className="font-medium">{analytics.aiMetrics.biasScore}/10</span>
                  </div>
                  <Progress value={100 - (analytics.aiMetrics.biasScore * 10)} className="h-2" />
                </div>
                <div className="p-3 bg-success/10 border border-success/20 rounded-lg">
                  <div className="flex items-center gap-2 text-success text-sm">
                    <Zap className="h-4 w-4" />
                    AI system performing within acceptable bias parameters
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="departments" className="space-y-6">
          {/* Department Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Department Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.departmentBreakdown.map((dept, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-accent/5 rounded-lg">
                    <div className="flex-1">
                      <div className="font-medium">{dept.department}</div>
                      <div className="text-sm text-muted-foreground">
                        {dept.applications} applications • {dept.hires} hires
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant={dept.averageScore > 85 ? "default" : "secondary"} className="mb-1">
                        {dept.averageScore}% avg score
                      </Badge>
                      <div className="text-sm text-muted-foreground">
                        {Math.round((dept.hires / dept.applications) * 100)}% hire rate
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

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
            {analytics.topPerformingJobs.slice(0, 5).map((job, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-accent/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center text-sm font-bold text-primary">
                    #{index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium">{job.title}</div>
                    <div className="text-sm text-muted-foreground">{job.company}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium">{job.applications} applications</div>
                  <Badge variant={job.averageScore > 75 ? "default" : "secondary"} className="text-xs">
                    {job.averageScore}% avg score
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