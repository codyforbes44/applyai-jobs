
import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import { SEO } from '@/components/SEO';
import { ResponsiveContainer, ResponsiveGrid, ResponsiveStack, ResponsiveText } from "@/components/ui/responsive";
import { ResponsiveCard, ResponsiveButton } from "@/components/ui/responsive-components";
import { DashboardStats } from '@/components/dashboard/DashboardStats';
import { QuickActions } from '@/components/dashboard/QuickActions';
import { RecentActivity } from '@/components/dashboard/RecentActivity';
import { OptimizedRecommendationCard } from '@/components/recommendations/OptimizedRecommendationCard';
import { useAuth } from '@/hooks/useAuth';
import { useJobs } from '@/hooks/useJobs';
import { useDashboardData } from '@/hooks/useDashboardData';

const OptimizedDashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { jobs } = useJobs();
  const { stats, loading } = useDashboardData();

  const checkUserRef = useRef(false);

  useEffect(() => {
    // Only check once to prevent redirect loops
    if (checkUserRef.current) return;
    
    if (!user && !authLoading) {
      checkUserRef.current = true;
      navigate('/auth', { replace: true });
    }
    // navigate is stable from react-router-dom, doesn't need to be in deps
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading]);

  // Mock job recommendations from the jobs data
  const jobRecommendations = jobs.slice(0, 3);

  return (
    <Layout>
      <SEO 
        title="Dashboard - AI Apply" 
        description="Your personalized job search dashboard with AI-powered recommendations and insights." 
      />
      
      <ResponsiveContainer maxWidth="xl" padding="lg">
        <ResponsiveStack direction={{ mobile: 'col' }} gap="lg">
          {/* Welcome Section */}
          <div className="space-y-4">
            <ResponsiveText
              as="h1"
              size={{ mobile: '2xl', tabletLandscape: '3xl' }}
              weight="bold"
              className="text-foreground"
            >
              Welcome back{user?.user_metadata?.full_name ? `, ${user.user_metadata.full_name}` : ''}!
            </ResponsiveText>
            <ResponsiveText
              size={{ mobile: 'lg' }}
              className="text-muted-foreground"
            >
              Here's your personalized job search overview
            </ResponsiveText>
          </div>

          {/* Stats Grid */}
          <ResponsiveGrid
            cols={{ mobile: 2, tabletLandscape: 4 }}
            gap="md"
          >
            <DashboardStats stats={stats} />
          </ResponsiveGrid>

          {/* Main Content Grid */}
          <ResponsiveGrid
            cols={{ mobile: 1, tabletLandscape: 3 }}
            gap="lg"
          >
            {/* Left Column - Applications & Activity */}
            <div className="lg:col-span-2 space-y-6">
              <QuickActions />
              <RecentActivity activities={stats.recentActivity} />
            </div>

            {/* Right Column - Recommendations */}
            <div className="lg:col-span-1">
              <ResponsiveCard className="p-6">
                <ResponsiveText
                  as="h3"
                  size={{ mobile: 'lg', tabletLandscape: 'xl' }}
                  weight="semibold"
                  className="text-foreground mb-4"
                >
                  AI Recommendations
                </ResponsiveText>
                
                {/* Job Recommendations */}
                <div className="space-y-4">
                  {jobRecommendations.map((job) => (
                    <OptimizedRecommendationCard
                      key={job.id}
                      job={job}
                      variant="compact"
                    />
                  ))}
                </div>

                <ResponsiveButton
                  size={{ mobile: "sm" }}
                  variant="outline"
                  fullWidth={{ mobile: true }}
                  className="mt-4"
                  onClick={() => navigate('/recommendations')}
                >
                  View All Recommendations
                </ResponsiveButton>
              </ResponsiveCard>
            </div>
          </ResponsiveGrid>
        </ResponsiveStack>
      </ResponsiveContainer>
    </Layout>
  );
};

export default OptimizedDashboard;
