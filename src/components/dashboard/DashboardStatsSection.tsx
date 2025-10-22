import { ResponsiveGrid } from "@/components/ui/responsive";
import { DashboardStats } from './DashboardStats';

interface DashboardStatsSectionProps {
  stats: {
    totalApplications: number;
    interviewsScheduled: number;
    jobsViewed: number;
    profileCompletion: number;
    aiScore: number;
    voiceInterviewsCompleted: number;
  };
}

export function DashboardStatsSection({ stats }: DashboardStatsSectionProps) {
  return (
    <ResponsiveGrid
      cols={{ mobile: 2, tabletPortrait: 3, tabletLandscape: 6 }}
      gap="md"
    >
      <DashboardStats stats={stats} />
    </ResponsiveGrid>
  );
}
