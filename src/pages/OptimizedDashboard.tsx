import React from 'react';
import Layout from '@/components/Layout';
import { SEO } from '@/components/SEO';
import { ResponsiveContainer, ResponsiveGrid, ResponsiveStack } from "@/components/ui/responsive";
import { DashboardWelcome } from '@/components/dashboard/DashboardWelcome';
import { DashboardStatsSection } from '@/components/dashboard/DashboardStatsSection';
import { DashboardRecommendations } from '@/components/dashboard/DashboardRecommendations';
import { QuickActions } from '@/components/dashboard/QuickActions';
import { RecentActivity } from '@/components/dashboard/RecentActivity';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useJobs } from '@/hooks/useJobs';
import { useDashboardData } from '@/hooks/useDashboardData';

const OptimizedDashboard = () => {
  const { user } = useRequireAuth();
  const { jobs } = useJobs();
  const { stats } = useDashboardData();

  // Get top 3 job recommendations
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
          <DashboardWelcome user={user} />

          {/* Stats Grid */}
          <DashboardStatsSection stats={stats} />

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
              <DashboardRecommendations recommendations={jobRecommendations} />
            </div>
          </ResponsiveGrid>
        </ResponsiveStack>
      </ResponsiveContainer>
    </Layout>
  );
};

export default OptimizedDashboard;
