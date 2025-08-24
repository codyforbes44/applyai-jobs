import React, { memo, useMemo, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

// Memoized HeroSection for better performance
export const MemoizedHeroSection = memo(({ 
  title, 
  subtitle, 
  onSearchChange, 
  onLocationChange, 
  onSearch,
  searchValue,
  locationValue 
}: {
  title: string;
  subtitle: string;
  onSearchChange: (value: string) => void;
  onLocationChange: (value: string) => void;
  onSearch: () => void;
  searchValue: string;
  locationValue: string;
}) => {
  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    onSearchChange(e.target.value);
  }, [onSearchChange]);

  const handleLocationChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    onLocationChange(e.target.value);
  }, [onLocationChange]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      onSearch();
    }
  }, [onSearch]);

  return (
    <section className="bg-gradient-to-br from-primary/10 via-background to-secondary/10 py-20">
      <div className="max-w-4xl mx-auto text-center px-4">
        <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          {title}
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          {subtitle}
        </p>
        <Card className="max-w-2xl mx-auto">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <input
                type="text"
                placeholder="Job title, keywords, or company"
                value={searchValue}
                onChange={handleSearchChange}
                onKeyDown={handleKeyDown}
                className="flex-1 px-4 py-3 border rounded-lg focus:outline-none focus:border-primary"
              />
              <input
                type="text"
                placeholder="City, state, or remote"
                value={locationValue}
                onChange={handleLocationChange}
                onKeyDown={handleKeyDown}
                className="flex-1 px-4 py-3 border rounded-lg focus:outline-none focus:border-primary"
              />
              <Button onClick={onSearch} size="lg" className="px-8">
                Search Jobs
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
});

MemoizedHeroSection.displayName = 'MemoizedHeroSection';

// Memoized Job Card for lists
export const MemoizedJobCard = memo(({ 
  job, 
  onApply, 
  onBookmark, 
  isBookmarked,
  formatTimeAgo 
}: {
  job: any;
  onApply: (jobId: string) => void;
  onBookmark: (jobId: string) => void;
  isBookmarked: boolean;
  formatTimeAgo: (date: string) => string;
}) => {
  const handleApply = useCallback(() => {
    onApply(job.id);
  }, [onApply, job.id]);

  const handleBookmark = useCallback(() => {
    onBookmark(job.id);
  }, [onBookmark, job.id]);

  const formattedTime = useMemo(() => 
    formatTimeAgo(job.created_at), 
    [formatTimeAgo, job.created_at]
  );

  const salaryDisplay = useMemo(() => 
    job.salary_range || 'Salary not specified',
    [job.salary_range]
  );

  return (
    <Card className="hover:shadow-lg transition-shadow duration-200">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg">{job.title}</CardTitle>
            <p className="text-muted-foreground">{job.company}</p>
          </div>
          <Badge variant="secondary">{job.job_type}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>{job.location}</span>
            <span>{salaryDisplay}</span>
            <span>{formattedTime}</span>
          </div>
          <p className="text-sm line-clamp-3">{job.description}</p>
          <div className="flex gap-2 pt-2">
            <Button onClick={handleApply} size="sm">
              Apply Now
            </Button>
            <Button 
              onClick={handleBookmark} 
              variant={isBookmarked ? "default" : "outline"} 
              size="sm"
            >
              {isBookmarked ? "Bookmarked" : "Bookmark"}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
});

MemoizedJobCard.displayName = 'MemoizedJobCard';

// Memoized Filter Component
export const MemoizedFilters = memo(({ 
  filters, 
  onFiltersChange, 
  onClearFilters,
  totalResults 
}: {
  filters: any;
  onFiltersChange: (filters: any) => void;
  onClearFilters: () => void;
  totalResults: number;
}) => {
  const handleSearchChange = useCallback((value: string) => {
    onFiltersChange({ ...filters, search: value });
  }, [filters, onFiltersChange]);

  const handleLocationChange = useCallback((value: string) => {
    onFiltersChange({ ...filters, location: value });
  }, [filters, onFiltersChange]);

  const handleJobTypeChange = useCallback((value: string) => {
    onFiltersChange({ ...filters, jobType: value });
  }, [filters, onFiltersChange]);

  return (
    <Card className="mb-6">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Filter Jobs</h3>
          <span className="text-sm text-muted-foreground">
            {totalResults} results
          </span>
        </div>
        <div className="grid gap-4 md:grid-cols-4">
          <input
            type="text"
            placeholder="Search jobs..."
            value={filters.search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="px-3 py-2 border rounded-lg focus:outline-none focus:border-primary"
          />
          <input
            type="text"
            placeholder="Location"
            value={filters.location}
            onChange={(e) => handleLocationChange(e.target.value)}
            className="px-3 py-2 border rounded-lg focus:outline-none focus:border-primary"
          />
          <select
            value={filters.jobType}
            onChange={(e) => handleJobTypeChange(e.target.value)}
            className="px-3 py-2 border rounded-lg focus:outline-none focus:border-primary"
          >
            <option value="all">All Job Types</option>
            <option value="full-time">Full Time</option>
            <option value="part-time">Part Time</option>
            <option value="contract">Contract</option>
            <option value="remote">Remote</option>
          </select>
          <Button onClick={onClearFilters} variant="outline">
            Clear Filters
          </Button>
        </div>
      </CardContent>
    </Card>
  );
});

MemoizedFilters.displayName = 'MemoizedFilters';

// Memoized Loading Skeleton
export const MemoizedJobCardSkeleton = memo(() => (
  <Card>
    <CardHeader>
      <div className="flex justify-between items-start">
        <div className="space-y-2">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
        <Skeleton className="h-6 w-20" />
      </div>
    </CardHeader>
    <CardContent>
      <div className="space-y-3">
        <div className="flex gap-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-20" />
        </div>
        <Skeleton className="h-12 w-full" />
        <div className="flex gap-2">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-24" />
        </div>
      </div>
    </CardContent>
  </Card>
));

MemoizedJobCardSkeleton.displayName = 'MemoizedJobCardSkeleton';

// Memoized Stats Component
export const MemoizedJobStats = memo(({ jobs }: { jobs: any[] }) => {
  const stats = useMemo(() => {
    const totalJobs = jobs.length;
    const remoteJobs = jobs.filter(job => 
      job.location.toLowerCase().includes('remote') || 
      job.job_type === 'remote'
    ).length;
    const fullTimeJobs = jobs.filter(job => job.job_type === 'full-time').length;
    const recentJobs = jobs.filter(job => {
      const daysDiff = (Date.now() - new Date(job.created_at).getTime()) / (1000 * 60 * 60 * 24);
      return daysDiff <= 7;
    }).length;

    return { totalJobs, remoteJobs, fullTimeJobs, recentJobs };
  }, [jobs]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Job Statistics</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex justify-between">
            <span>Total Jobs</span>
            <span className="font-semibold">{stats.totalJobs}</span>
          </div>
          <div className="flex justify-between">
            <span>Remote Available</span>
            <span className="font-semibold">{stats.remoteJobs}</span>
          </div>
          <div className="flex justify-between">
            <span>Full Time</span>
            <span className="font-semibold">{stats.fullTimeJobs}</span>
          </div>
          <div className="flex justify-between">
            <span>Posted This Week</span>
            <span className="font-semibold">{stats.recentJobs}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
});

MemoizedJobStats.displayName = 'MemoizedJobStats';