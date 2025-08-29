
import { useAuth } from "@/hooks/useAuth";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveStack, ResponsiveText } from "@/components/ui/responsive";
import { ResponsiveCard } from "@/components/ui/responsive-components";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useJobs } from "@/hooks/useJobs";
import { useNavigate } from "react-router-dom";
import { 
  Briefcase, 
  MessageSquare, 
  TrendingUp, 
  Calendar,
  Users,
  Target,
  ChevronRight,
  Mic,
  Bot,
  Zap
} from "lucide-react";
import Layout from "@/components/Layout";

export default function OptimizedDashboard() {
  const { user } = useAuth();
  const { jobs } = useJobs();
  const navigate = useNavigate();

  const dashboardStats = [
    {
      title: "Active Applications",
      value: "12",
      change: "+2 this week",
      icon: Briefcase,
      color: "text-blue-600"
    },
    {
      title: "AI Interviews",
      value: "8",
      change: "+3 completed",
      icon: Mic,
      color: "text-green-600"
    },
    {
      title: "Profile Match",
      value: "94%",
      change: "+5% improvement",
      icon: Target,
      color: "text-purple-600"
    },
    {
      title: "Response Rate",
      value: "78%",
      change: "+12% this month",
      icon: TrendingUp,
      color: "text-orange-600"
    }
  ];

  const quickActions = [
    {
      title: "Start AI Interview",
      description: "Practice with our AI interviewer",
      icon: Bot,
      action: () => navigate("/interview"),
      primary: true
    },
    {
      title: "Browse Jobs",
      description: "Discover personalized opportunities",
      icon: Briefcase,
      action: () => navigate("/jobs")
    },
    {
      title: "Update Profile",
      description: "Improve your match score",
      icon: Users,
      action: () => navigate("/profile")
    },
    {
      title: "Schedule Interview",
      description: "Book your next interview",
      icon: Calendar,
      action: () => navigate("/interview")
    }
  ];

  const recentJobs = jobs.slice(0, 4);

  return (
    <Layout>
      <ResponsiveContainer maxWidth="xl" padding="lg" className="py-6 sm:py-8">
        <ResponsiveStack direction={{ xs: 'col' }} gap="lg">
          {/* Welcome Section */}
          <div className="space-y-2">
            <ResponsiveText
              as="h1"
              size={{ xs: '2xl', sm: '3xl', lg: '4xl' }}
              weight="bold"
              className="text-foreground"
            >
              Welcome back, {user?.user_metadata?.full_name?.split(' ')[0] || 'there'}! 👋
            </ResponsiveText>
            <ResponsiveText
              size={{ xs: 'base', sm: 'lg' }}
              className="text-muted-foreground"
            >
              Your AI-powered career dashboard
            </ResponsiveText>
          </div>

          {/* Stats Grid */}
          <ResponsiveGrid cols={{ xs: 2, md: 4 }} gap="md">
            {dashboardStats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <ResponsiveCard key={index} className="text-center">
                  <div className="space-y-3">
                    <div className={`w-10 h-10 mx-auto rounded-lg bg-accent/20 flex items-center justify-center`}>
                      <Icon className={`h-5 w-5 ${stat.color}`} />
                    </div>
                    <div>
                      <ResponsiveText
                        size={{ xs: 'xl', sm: '2xl' }}
                        weight="bold"
                        className="text-foreground"
                      >
                        {stat.value}
                      </ResponsiveText>
                      <ResponsiveText
                        size={{ xs: 'xs', sm: 'sm' }}
                        className="text-muted-foreground font-medium"
                      >
                        {stat.title}
                      </ResponsiveText>
                      <ResponsiveText
                        size={{ xs: 'xs' }}
                        className="text-green-600"
                      >
                        {stat.change}
                      </ResponsiveText>
                    </div>
                  </div>
                </ResponsiveCard>
              );
            })}
          </ResponsiveGrid>

          {/* Quick Actions */}
          <div className="space-y-4">
            <ResponsiveText
              as="h2"
              size={{ xs: 'xl', sm: '2xl' }}
              weight="semibold"
              className="text-foreground"
            >
              Quick Actions
            </ResponsiveText>
            <ResponsiveGrid cols={{ xs: 1, sm: 2, lg: 4 }} gap="md">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <ResponsiveCard
                    key={index}
                    hover={true}
                    className={`cursor-pointer transition-all duration-200 ${
                      action.primary 
                        ? 'ring-2 ring-primary/20 bg-gradient-to-br from-primary/5 to-primary/10' 
                        : 'hover:shadow-md'
                    }`}
                    onClick={action.action}
                  >
                    <ResponsiveStack direction={{ xs: 'col' }} gap="sm" align="start">
                      <div className={`p-2 rounded-lg ${
                        action.primary ? 'bg-primary/20' : 'bg-accent/50'
                      }`}>
                        <Icon className={`h-5 w-5 ${
                          action.primary ? 'text-primary' : 'text-foreground'
                        }`} />
                      </div>
                      <div className="space-y-1">
                        <ResponsiveText
                          size={{ xs: 'sm', sm: 'base' }}
                          weight="semibold"
                          className="text-foreground"
                        >
                          {action.title}
                        </ResponsiveText>
                        <ResponsiveText
                          size={{ xs: 'xs', sm: 'sm' }}
                          className="text-muted-foreground"
                        >
                          {action.description}
                        </ResponsiveText>
                      </div>
                      {action.primary && (
                        <Badge className="bg-primary/20 text-primary border-primary/30">
                          <Zap className="h-3 w-3 mr-1" />
                          AI Powered
                        </Badge>
                      )}
                    </ResponsiveStack>
                  </ResponsiveCard>
                );
              })}
            </ResponsiveGrid>
          </div>

          {/* Recent Opportunities */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <ResponsiveText
                as="h2"
                size={{ xs: 'xl', sm: '2xl' }}
                weight="semibold"
                className="text-foreground"
              >
                Recommended Jobs
              </ResponsiveText>
              <Button
                variant="ghost"
                onClick={() => navigate("/jobs")}
                className="text-sm"
              >
                View All
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>

            <ResponsiveGrid cols={{ xs: 1, md: 2 }} gap="md">
              {recentJobs.map((job) => (
                <Card key={job.id} className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="text-lg line-clamp-1">{job.title}</CardTitle>
                        <CardDescription>{job.company} • {job.location}</CardDescription>
                      </div>
                      <Badge variant="secondary">{job.job_type}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <ResponsiveText
                      size={{ xs: 'sm' }}
                      className="text-muted-foreground line-clamp-2"
                    >
                      {job.description}
                    </ResponsiveText>
                    <div className="flex items-center justify-between">
                      <ResponsiveText size={{ xs: 'sm' }} weight="medium" className="text-green-600">
                        {job.salary_range || 'Salary not specified'}
                      </ResponsiveText>
                      <Button size="sm" onClick={() => navigate(`/jobs`)}>
                        Apply Now
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </ResponsiveGrid>
          </div>
        </ResponsiveStack>
      </ResponsiveContainer>
    </Layout>
  );
}
