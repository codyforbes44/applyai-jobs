
import React, { memo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { JobFilters } from '@/components/jobs/JobFilters';
import { MobileJobFilters } from '@/components/jobs/MobileJobFilters';
import { useIsMobile } from '@/hooks/use-mobile';

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  salary_range?: string;
  job_type: string;
  description: string;
  requirements: string[];
  benefits: string[];
  status: string;
  created_at: string;
  application_count?: number;
  ai_match_score?: number;
}

interface JobFiltersState {
  search: string;
  location: string;
  jobType: string;
  salaryMin: number;
  salaryMax: number;
  sortBy: string;
  sortOrder: string;
}

interface MemoizedFiltersProps {
  filters: JobFiltersState;
  onFiltersChange: (filters: JobFiltersState) => void;
  onClearFilters: () => void;
  totalResults: number;
}

export const MemoizedFilters = memo(({ 
  filters, 
  onFiltersChange, 
  onClearFilters, 
  totalResults 
}: MemoizedFiltersProps) => {
  const isMobile = useIsMobile();
  
  if (isMobile) {
    return (
      <MobileJobFilters
        filters={filters}
        onFiltersChange={onFiltersChange}
        onClearFilters={onClearFilters}
        totalResults={totalResults}
      />
    );
  }

  return (
    <JobFilters
      filters={filters}
      onFiltersChange={onFiltersChange}
      onClearFilters={onClearFilters}
      totalResults={totalResults}
    />
  );
});

MemoizedFilters.displayName = 'MemoizedFilters';

interface MemoizedJobStatsProps {
  jobs: Job[];
}

export const MemoizedJobStats = memo(({ jobs }: MemoizedJobStatsProps) => {
  const totalJobs = jobs.length;
  const highMatchJobs = jobs.filter(job => job.ai_match_score && job.ai_match_score >= 80).length;
  const recentJobs = jobs.filter(job => {
    const jobDate = new Date(job.created_at);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return jobDate >= weekAgo;
  }).length;

  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold mb-4">Job Statistics</h3>
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Total Jobs</span>
            <span className="font-medium">{totalJobs}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">High Match (80%+)</span>
            <span className="font-medium">{highMatchJobs}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Posted This Week</span>
            <span className="font-medium">{recentJobs}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
});

MemoizedJobStats.displayName = 'MemoizedJobStats';

export const MemoizedJobCardSkeleton = memo(() => {
  return (
    <Card className="rounded-lg border border-border/50 bg-card">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-4 w-20" />
        </div>
        <Skeleton className="h-6 w-2/3 mb-4" />
        <div className="space-y-2 mb-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-8 w-24" />
        </div>
      </CardContent>
    </Card>
  );
});

MemoizedJobCardSkeleton.displayName = 'MemoizedJobCardSkeleton';
