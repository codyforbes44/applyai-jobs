import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/Layout';
import { SEO } from '@/components/SEO';
import { VoiceSearchWidget } from '@/components/VoiceSearchWidget';
import { AIService } from '@/utils/aiService';
import { 
  LayoutDashboard, 
  Target, 
  BookOpen, 
  Briefcase, 
  Users, 
  BarChart3,
  TrendingUp,
  Calendar,
  Clock,
  Star,
  ArrowRight,
  CheckCircle,
  AlertCircle,
  MessageSquare,
  Brain,
  Mic,
  Sparkles
} from 'lucide-react';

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

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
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

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
      return;
    }

    if (user) {
      loadDashboardData();
    }
  }, [user, authLoading, navigate]);

  const loadDashboardData = async () => {
    if (!user) return;

    try {
      // Load profile completion
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      // Calculate profile completion
      const profileFields = [
        'full_name', 'bio', 'skills', 'experience_level', 
        'preferred_location', 'role_preferences'
      ];
      const completedFields = profileFields.filter(field => 
        profile && profile[field] && 
        (Array.isArray(profile[field]) ? profile[field].length > 0 : true)
      );
      const completion = Math.round((completedFields.length / profileFields.length) * 100);

      // Load AI-powered insights
      const aiInsights = await generateAIInsights(profile);
      
      // Load job recommendations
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

  const generateAIInsights = async (profile: any) => {
    try {
      // Use AI to analyze profile strength
      const analysisResult = await AIService.performJobMatch(profile, {
        skills: ['JavaScript', 'React', 'TypeScript'],
        experience: 'mid-level'
      });
      return { score: Math.round(analysisResult.overallMatch * 100) };
    } catch (error) {
      console.error('AI insights failed:', error);
      return { score: 85 }; // Fallback score
    }
  };

  const loadJobRecommendations = async (profile: any) => {
    try {
      // Mock AI-powered recommendations - replace with actual AI service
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

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'application': return <Briefcase className="h-4 w-4" />;
      case 'interview': return <Calendar className="h-4 w-4" />;
      case 'ai_interview': return <Mic className="h-4 w-4 text-blue-500" />;
      case 'ai_match': return <Brain className="h-4 w-4 text-purple-500" />;
      case 'voice_practice': return <Sparkles className="h-4 w-4 text-green-500" />;
      case 'recommendation': return <Target className="h-4 w-4" />;
      default: return <MessageSquare className="h-4 w-4" />;
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  if (authLoading || loading) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEO 
        title="Dashboard - AI Apply" 
        description="Your personalized AI-powered job search dashboard with analytics and recommendations." 
      />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <LayoutDashboard className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Welcome back, Cody!
              </h1>
              <p className="text-muted-foreground">Here's your job search overview</p>
            </div>
          </div>
        </div>

        {/* Enhanced Stats Cards with AI Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 mb-8">
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Applications</p>
                  <p className="text-3xl font-bold text-foreground">{stats.totalApplications}</p>
                </div>
                <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-full">
                  <Briefcase className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Interviews</p>
                  <p className="text-3xl font-bold text-foreground">{stats.interviewsScheduled}</p>
                </div>
                <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-full">
                  <Calendar className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Jobs Viewed</p>
                  <p className="text-3xl font-bold text-foreground">{stats.jobsViewed}</p>
                </div>
                <div className="p-3 bg-purple-100 dark:bg-purple-900/20 rounded-full">
                  <Target className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Profile</p>
                  <p className="text-3xl font-bold text-foreground">{stats.profileCompletion}%</p>
                  <Progress value={stats.profileCompletion} className="mt-2 h-2" />
                </div>
                <div className="p-3 bg-orange-100 dark:bg-orange-900/20 rounded-full">
                  <Users className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">AI Score</p>
                  <p className="text-3xl font-bold text-foreground">{stats.aiScore}%</p>
                  <Badge variant="secondary" className="mt-1">AI-Powered</Badge>
                </div>
                <div className="p-3 bg-purple-100 dark:bg-purple-900/20 rounded-full">
                  <Brain className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Voice Interviews</p>
                  <p className="text-3xl font-bold text-foreground">{stats.voiceInterviewsCompleted}</p>
                  <Badge variant="outline" className="mt-1">ElevenLabs</Badge>
                </div>
                <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-full">
                  <Mic className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button 
                    variant="outline" 
                    className="h-auto p-4 justify-start"
                    onClick={() => navigate('/jobs')}
                  >
                    <div className="flex items-center gap-3">
                      <Briefcase className="h-6 w-6 text-primary" />
                      <div className="text-left">
                        <div className="font-medium">Browse Jobs</div>
                        <div className="text-sm text-muted-foreground">Find your next opportunity</div>
                      </div>
                    </div>
                  </Button>

                  <Button 
                    variant="outline" 
                    className="h-auto p-4 justify-start"
                    onClick={() => navigate('/recommendations')}
                  >
                    <div className="flex items-center gap-3">
                      <Target className="h-6 w-6 text-primary" />
                      <div className="text-left">
                        <div className="font-medium">Job Matches</div>
                        <div className="text-sm text-muted-foreground">AI-powered recommendations</div>
                      </div>
                    </div>
                  </Button>

                  <Button 
                    variant="outline" 
                    className="h-auto p-4 justify-start"
                    onClick={() => navigate('/interview-prep')}
                  >
                    <div className="flex items-center gap-3">
                      <BookOpen className="h-6 w-6 text-primary" />
                      <div className="text-left">
                        <div className="font-medium">Interview Prep</div>
                        <div className="text-sm text-muted-foreground">Practice and improve</div>
                      </div>
                    </div>
                  </Button>

                  <Button 
                    variant="outline" 
                    className="h-auto p-4 justify-start"
                    onClick={() => navigate('/profile')}
                  >
                    <div className="flex items-center gap-3">
                      <Users className="h-6 w-6 text-primary" />
                      <div className="text-left">
                        <div className="font-medium">Update Profile</div>
                        <div className="text-sm text-muted-foreground">Enhance your visibility</div>
                      </div>
                    </div>
                  </Button>

                  <Button 
                    variant="outline" 
                    className="h-auto p-4 justify-start"
                    onClick={() => navigate('/ai-chat')}
                  >
                    <div className="flex items-center gap-3">
                      <Brain className="h-6 w-6 text-primary" />
                      <div className="text-left">
                        <div className="font-medium">AI Career Chat</div>
                        <div className="text-sm text-muted-foreground">Get personalized advice</div>
                      </div>
                    </div>
                  </Button>

                  <Button 
                    variant="outline" 
                    className="h-auto p-4 justify-start"
                    onClick={() => navigate('/live-interview/demo')}
                  >
                    <div className="flex items-center gap-3">
                      <Mic className="h-6 w-6 text-primary" />
                      <div className="text-left">
                        <div className="font-medium">Voice Interview</div>
                        <div className="text-sm text-muted-foreground">Practice with AI</div>
                      </div>
                    </div>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {stats.recentActivity.map((activity) => (
                    <div key={activity.id} className="flex items-center gap-3 p-3 rounded-lg bg-accent/50">
                      <div className="p-2 bg-primary/10 rounded-full">
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{activity.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatTimeAgo(activity.timestamp)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Profile Completion */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  Profile Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Completion</span>
                    <span className="text-sm font-medium">{stats.profileCompletion}%</span>
                  </div>
                  <Progress value={stats.profileCompletion} className="h-2" />
                  
                  {stats.profileCompletion < 100 && (
                    <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                            Complete your profile
                          </p>
                          <p className="text-xs text-yellow-600 dark:text-yellow-300 mt-1">
                            A complete profile gets 3x more job matches
                          </p>
                        </div>
                      </div>
                      <Button 
                        size="sm" 
                        className="mt-3 w-full" 
                        onClick={() => navigate('/profile')}
                      >
                        Complete Profile
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* AI Job Recommendations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  AI Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {stats.recommendations.map((rec) => (
                    <div key={rec.id} className="p-3 bg-gradient-to-r from-primary/5 to-primary/10 rounded-lg border border-primary/20">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium">{rec.title}</p>
                        <Badge variant="secondary">{rec.score}% match</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{rec.company}</p>
                    </div>
                  ))}
                  <Button 
                    size="sm" 
                    className="w-full mt-3" 
                    onClick={() => navigate('/recommendations')}
                  >
                    View All Recommendations
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* AI-Powered Tips & Insights */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5" />
                  AI Career Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
                      Voice Interview Tip
                    </p>
                    <p className="text-xs text-blue-600 dark:text-blue-300 mt-1">
                      Practice speaking clearly and at a moderate pace. Our AI analyzes speech patterns for better feedback.
                    </p>
                  </div>
                  
                  <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                    <p className="text-sm font-medium text-purple-800 dark:text-purple-200">
                      AI Matching Boost
                    </p>
                    <p className="text-xs text-purple-600 dark:text-purple-300 mt-1">
                      Add technical skills with proficiency levels to improve AI job matching accuracy.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <VoiceSearchWidget position="bottom-right" />
    </Layout>
  );
}