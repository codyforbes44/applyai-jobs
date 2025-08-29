
import { Link } from 'react-router-dom';
import Layout from '@/components/Layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ResponsiveContainer, ResponsiveGrid, ResponsiveStack } from '@/components/ui/responsive';
import { ResponsiveCard } from '@/components/ui/responsive-components';
import { useAuth } from '@/hooks/useAuth';
import { 
  BarChart3, 
  Briefcase, 
  Calendar, 
  FileText, 
  MessageSquare, 
  Settings, 
  TrendingUp,
  Users,
  Zap
} from 'lucide-react';

const OptimizedDashboard = () => {
  const { user } = useAuth();

  const quickActions = [
    {
      title: 'Find Jobs',
      description: 'Discover new opportunities',
      icon: Briefcase,
      href: '/jobs',
    },
    {
      title: 'AI Interview',
      description: 'Practice with AI',
      icon: MessageSquare,
      href: '/interview',
    },
    {
      title: 'Interview Prep',
      description: 'Prepare for success',
      icon: Calendar,
      href: '/interview-prep',
    },
    {
      title: 'View Profile',
      description: 'Update your profile',
      icon: Users,
      href: '/profile',
    },
    {
      title: 'Recommendations',
      description: 'Personalized suggestions',
      icon: TrendingUp,
      href: '/recommendations',
    },
    {
      title: 'Integrations',
      description: 'Connect your tools',
      icon: Zap,
      href: '/integrations',
    },
  ];

  const stats = [
    { label: 'Applications', value: '12', icon: FileText },
    { label: 'Interviews', value: '3', icon: Calendar },
    { label: 'Profile Views', value: '45', icon: Users },
    { label: 'Job Matches', value: '8', icon: TrendingUp },
  ];

  return (
    <Layout>
      <ResponsiveContainer maxWidth="full" padding="lg">
        <ResponsiveStack direction={{ xs: 'col' }} gap="lg">
          {/* Header */}
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">
              Welcome back, {user?.user_metadata?.full_name || user?.email || 'User'}!
            </h1>
            <p className="text-muted-foreground">
              Here's what's happening with your job search today.
            </p>
          </div>

          {/* Stats Grid */}
          <ResponsiveGrid cols={{ xs: 2, md: 4 }} gap="md">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <Card key={index}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">
                          {stat.label}
                        </p>
                        <p className="text-2xl font-bold">{stat.value}</p>
                      </div>
                      <Icon className="h-5 w-5 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </ResponsiveGrid>

          {/* Quick Actions */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Quick Actions</h2>
              <Badge variant="secondary">Get Started</Badge>
            </div>
            
            <ResponsiveGrid cols={{ xs: 1, md: 2, lg: 3 }} gap="md">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <Link key={index} to={action.href}>
                    <ResponsiveCard hover className="cursor-pointer hover:bg-accent/50">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                          <Icon className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-medium">{action.title}</h3>
                          <p className="text-sm text-muted-foreground">{action.description}</p>
                        </div>
                      </div>
                    </ResponsiveCard>
                  </Link>
                );
              })}
            </ResponsiveGrid>
          </div>

          {/* Recent Activity */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Recent Activity</h2>
            <Card>
              <CardContent className="p-6">
                <div className="text-center py-8 text-muted-foreground">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No recent activity to show yet.</p>
                  <p className="text-sm">Start by exploring jobs or taking an interview!</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </ResponsiveStack>
      </ResponsiveContainer>
    </Layout>
  );
};

export default OptimizedDashboard;
