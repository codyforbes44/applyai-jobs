
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ResponsiveContainer, ResponsiveGrid, ResponsiveStack } from '@/components/ui/responsive';
import { useAuth } from '@/hooks/useAuth';
import { 
  BarChart3, 
  Calendar, 
  MessageCircle, 
  TrendingUp, 
  Users, 
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
  Bookmark,
  Target,
  BookOpen
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function OptimizedDashboard() {
  const { user } = useAuth();

  const stats = [
    { label: 'Applications', value: '12', change: '+3 this week', icon: FileText, color: 'text-blue-600' },
    { label: 'Interviews', value: '4', change: '2 scheduled', icon: Calendar, color: 'text-green-600' },
    { label: 'Job Matches', value: '87%', change: '+5% improvement', icon: Target, color: 'text-purple-600' },
    { label: 'Profile Views', value: '156', change: '+23 this month', icon: Users, color: 'text-orange-600' }
  ];

  const recentActivity = [
    { type: 'application', title: 'Applied to Senior Developer at TechCorp', time: '2 hours ago', status: 'pending' },
    { type: 'interview', title: 'Interview scheduled with DataFlow Inc', time: '1 day ago', status: 'scheduled' },
    { type: 'match', title: 'New job match: Full-Stack Engineer', time: '2 days ago', status: 'new' },
    { type: 'profile', title: 'Profile viewed by hiring manager', time: '3 days ago', status: 'info' }
  ];

  const quickActions = [
    { title: 'Find Jobs', description: 'Browse AI-matched opportunities', href: '/jobs', icon: FileText },
    { title: 'Practice Interview', description: 'Improve with AI coaching', href: '/interview-prep', icon: MessageCircle },
    { title: 'View Recommendations', description: 'See personalized suggestions', href: '/recommendations', icon: Target },
    { title: 'Update Profile', description: 'Keep your info current', href: '/profile', icon: Users }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'default';
      case 'pending': return 'secondary';
      case 'new': return 'outline';
      default: return 'outline';
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'application': return FileText;
      case 'interview': return Calendar;
      case 'match': return Target;
      case 'profile': return Users;
      default: return Clock;
    }
  };

  return (
    <ResponsiveContainer maxWidth="7xl" padding="lg">
      <ResponsiveStack direction={{ xs: 'col' }} gap="lg">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold">
            Welcome back, {user?.user_metadata?.full_name || 'there'}!
          </h1>
          <p className="text-muted-foreground">
            Here's what's happening with your job search today.
          </p>
        </div>

        {/* Stats Grid */}
        <ResponsiveGrid cols={{ xs: 1, sm: 2, lg: 4 }} gap="md">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} className="hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{stat.label}</CardTitle>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className="text-xs text-muted-foreground">{stat.change}</p>
                </CardContent>
              </Card>
            );
          })}
        </ResponsiveGrid>

        <ResponsiveGrid cols={{ xs: 1, lg: 2 }} gap="lg">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Quick Actions
              </CardTitle>
              <CardDescription>
                Get things done faster with these shortcuts
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <Link key={index} to={action.href}>
                    <Card className="hover:shadow-md transition-all duration-200 cursor-pointer hover:bg-accent/50">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                            <Icon className="h-5 w-5 text-primary" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-medium">{action.title}</h3>
                            <p className="text-sm text-muted-foreground">{action.description}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Recent Activity
              </CardTitle>
              <CardDescription>
                Stay updated on your latest actions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentActivity.map((activity, index) => {
                const Icon = getActivityIcon(activity.type);
                return (
                  <div key={index} className="flex items-start gap-4 p-3 rounded-lg hover:bg-accent/50 transition-colors">
                    <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center flex-shrink-0">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{activity.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <p className="text-xs text-muted-foreground">{activity.time}</p>
                        <Badge variant={getStatusColor(activity.status)} className="text-xs">
                          {activity.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </ResponsiveGrid>

        {/* Call to Action */}
        <Card className="bg-gradient-to-r from-primary/5 to-secondary/5 border-primary/20">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Ready to take the next step?</h3>
                <p className="text-muted-foreground">
                  Discover new opportunities and advance your career with AI-powered job matching.
                </p>
              </div>
              <div className="flex gap-2">
                <Button asChild>
                  <Link to="/jobs">Browse Jobs</Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/interview-prep">Practice Interview</Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </ResponsiveStack>
    </ResponsiveContainer>
  );
}
