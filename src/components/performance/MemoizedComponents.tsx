
import React, { memo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { JobFilters } from '@/components/jobs/JobFilters';
import { MobileJobFilters } from '@/components/jobs/MobileJobFilters';
import { useIsMobile } from '@/hooks/use-mobile';
import { MapPin, Briefcase, Clock, Bookmark, BookmarkCheck } from 'lucide-react';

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
  sortOrder: 'asc' | 'desc';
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

// Add missing components that tests expect
interface MemoizedHeroSectionProps {
  title: string;
  subtitle: string;
  onSearchChange: (value: string) => void;
  onLocationChange: (value: string) => void;
  onSearch: () => void;
  searchValue: string;
  locationValue: string;
}

export const MemoizedHeroSection = memo(({
  title,
  subtitle,
  onSearchChange,
  onLocationChange,
  onSearch,
  searchValue,
  locationValue
}: MemoizedHeroSectionProps) => {
  return (
    <div className="text-center py-12 bg-gradient-to-br from-primary/10 to-background">
      <h1 className="text-4xl font-bold mb-4">{title}</h1>
      <p className="text-xl text-muted-foreground mb-8">{subtitle}</p>
      <div className="flex gap-4 max-w-2xl mx-auto">
        <input
          type="text"
          placeholder="Job title or keyword"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          className="flex-1 px-4 py-2 border rounded-lg"
        />
        <input
          type="text"
          placeholder="Location"
          value={locationValue}
          onChange={(e) => onLocationChange(e.target.value)}
          className="flex-1 px-4 py-2 border rounded-lg"
        />
        <Button onClick={onSearch}>Search</Button>
      </div>
    </div>
  );
});

MemoizedHeroSection.displayName = 'MemoizedHeroSection';

interface MemoizedJobCardProps {
  job: Job;
  onApply: (jobId: string) => void;
  onBookmark: (jobId: string) => void;
  isBookmarked: boolean;
  formatTimeAgo: (date: string) => string;
}

export const MemoizedJobCard = memo(({
  job,
  onApply,
  onBookmark,
  isBookmarked,
  formatTimeAgo
}: MemoizedJobCardProps) => {
  return (
    <Card className="rounded-lg border border-border/50 bg-card hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-foreground mb-1">{job.title}</h3>
            <p className="text-muted-foreground font-medium">{job.company}</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onBookmark(job.id)}
            className="text-muted-foreground hover:text-foreground"
          >
            {isBookmarked ? (
              <BookmarkCheck className="h-4 w-4" />
            ) : (
              <Bookmark className="h-4 w-4" />
            )}
          </Button>
        </div>

        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
          <div className="flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            <span>{job.location}</span>
          </div>
          <div className="flex items-center gap-1">
            <Briefcase className="h-4 w-4" />
            <span className="capitalize">{job.job_type.replace('_', ' ')}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{formatTimeAgo(job.created_at)}</span>
          </div>
        </div>

        {job.salary_range && (
          <div className="mb-4">
            <Badge variant="secondary" className="bg-green-50 text-green-700 hover:bg-green-100">
              {job.salary_range}
            </Badge>
          </div>
        )}

        <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
          {job.description}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            {job.requirements?.slice(0, 2).map((req, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {req}
              </Badge>
            ))}
            {job.requirements && job.requirements.length > 2 && (
              <Badge variant="outline" className="text-xs">
                +{job.requirements.length - 2} more
              </Badge>
            )}
          </div>
          <Button onClick={() => onApply(job.id)} size="sm">
            Apply Now
          </Button>
        </div>
      </CardContent>
    </Card>
  );
});

MemoizedJobCard.displayName = 'MemoizedJobCard';
