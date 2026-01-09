import React, { useState, useEffect, useCallback, useMemo, memo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Briefcase, Brain, Filter } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import Layout from "@/components/Layout";
import { useJobs } from "@/hooks/useJobs";
import { usePagination } from "@/hooks/usePagination";
import { useIsMobile } from "@/hooks/use-mobile";
import { JobList } from "@/components/jobs/JobList";
import { MobileJobList } from "@/components/jobs/MobileJobList";
import { SEO } from "@/components/SEO";
import { FloatingVoiceCTA } from '@/components/voice/FloatingVoiceCTA';
import { useAuth } from "@/hooks/useAuth";
import { track } from "@/utils/analytics";
import { 
  MemoizedFilters, 
  MemoizedJobStats, 
  MemoizedJobCardSkeleton 
} from "@/components/performance/MemoizedComponents";
import { ResponsiveContainer, ResponsiveGrid } from "@/components/ui/responsive";
import type { Job } from "@/types/job";

interface JobFiltersState {
  search: string;
  jobType: string;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

const OptimizedJobs = memo(() => {
  const { jobs, loading } = useJobs();
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const location = useLocation();

  // State management
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [aiMatchingEnabled, setAiMatchingEnabled] = useState(false);
  const [filters, setFilters] = useState<JobFiltersState>({
    search: location.state?.searchQuery || '',
    jobType: 'all',
    sortBy: 'created_at',
    sortOrder: 'desc'
  });

  // Pagination
  const itemsPerPage = isMobile ? 10 : 20;
  const { 
    currentPage, 
    totalPages, 
    paginatedItems: paginatedJobs, 
    handlePageChange, 
    resetPage 
  } = usePagination(filteredJobs, itemsPerPage);

  // Process jobs with filters
  const processedJobs = useMemo(() => {
    let processed = [...jobs];

    // Apply search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      processed = processed.filter(job => 
        job.title.toLowerCase().includes(searchLower) || 
        job.company.toLowerCase().includes(searchLower) || 
        job.description.toLowerCase().includes(searchLower) || 
        job.requirements.some(req => req.toLowerCase().includes(searchLower))
      );
    }

    // Apply job type filter
    if (filters.jobType !== 'all') {
      processed = processed.filter(job => job.job_type === filters.jobType);
    }

    // Apply sorting
    processed.sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;
      
      switch (filters.sortBy) {
        case 'title':
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
          break;
        case 'company':
          aValue = a.company.toLowerCase();
          bValue = b.company.toLowerCase();
          break;
        case 'interview_count':
          aValue = (a.interview_count ?? 0) as number;
          bValue = (b.interview_count ?? 0) as number;
          break;
        case 'created_at':
        default:
          aValue = new Date(a.created_at).getTime();
          bValue = new Date(b.created_at).getTime();
          break;
      }
      
      if (filters.sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return processed;
  }, [jobs, filters]);

  // Update filtered jobs when processing completes
  useEffect(() => {
    setFilteredJobs(processedJobs);
    resetPage();
  }, [processedJobs, resetPage]);

  // Handlers
  const handleStartInterview = useCallback((jobId: string) => {
    track('interview_start', { jobId });
    // Interview is now handled by InterviewLauncher in OptimizedJobCard
  }, []);

  const handleFiltersChange = useCallback((newFilters: JobFiltersState) => {
    setFilters(newFilters);
    track('jobs_filter_change', { filters: newFilters });
  }, []);

  const handleClearFilters = useCallback(() => {
    const clearedFilters: JobFiltersState = {
      search: '',
      jobType: 'all',
      sortBy: 'created_at',
      sortOrder: 'desc'
    };
    setFilters(clearedFilters);
    track('jobs_filters_cleared');
  }, []);

  const handleToggleAI = useCallback(() => {
    const newValue = !aiMatchingEnabled;
    setAiMatchingEnabled(newValue);
  }, [aiMatchingEnabled]);

  const formatTimeAgo = useCallback((dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (diffInDays === 0) return "Today";
    if (diffInDays === 1) return "1 day ago";
    if (diffInDays < 7) return `${diffInDays} days ago`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`;
    return `${Math.floor(diffInDays / 30)} months ago`;
  }, []);

  // Loading state
  if (loading) {
    return (
      <Layout>
        <SEO title="Jobs - Apply AI" description="Browse AI-matched jobs and start instant AI interviews." />
        <ResponsiveContainer maxWidth="xl" padding="lg" className="py-6 sm:py-8">
          <div className="space-y-4">
            {Array.from({ length: isMobile ? 5 : 10 }).map((_, i) => (
              <MemoizedJobCardSkeleton key={i} />
            ))}
          </div>
        </ResponsiveContainer>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEO title="Jobs - Apply AI" description="Browse AI-matched jobs and start instant AI interviews." />
      <ResponsiveContainer maxWidth="xl" padding="lg" className="py-6 sm:py-8">

        {/* Enhanced Mobile Header */}
        {isMobile && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <h1 className="text-xl font-bold text-foreground">Find Your Next Role</h1>
              <Button
                variant={aiMatchingEnabled ? "default" : "outline"}
                size="sm"
                onClick={handleToggleAI}
                className="ml-2 min-h-[44px] min-w-[44px] active:scale-[0.98] transition-transform"
              >
                <Brain className="h-4 w-4 mr-1" />
                AI Match
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              {filteredJobs.length} job opportunities {aiMatchingEnabled ? 'with AI matching' : 'available'}
            </p>
          </div>
        )}

        {/* Optimized Filters */}
        <MemoizedFilters
          filters={filters}
          onFiltersChange={handleFiltersChange}
          onClearFilters={handleClearFilters}
          totalResults={filteredJobs.length}
        />

        {/* Enhanced Job Listings */}
        {filteredJobs.length === 0 && !loading && jobs.length > 0 && (
          <Card className="text-center py-8 sm:py-12">
            <CardContent className="px-4 sm:px-6">
              <Filter className="h-10 w-10 sm:h-12 sm:w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg sm:text-xl font-semibold mb-2">No jobs match your filters</h3>
              <p className="text-sm sm:text-base text-muted-foreground mb-4">
                Try adjusting your search criteria or clearing filters to see more results.
              </p>
              <Button 
                onClick={handleClearFilters} 
                variant="outline"
                className="min-h-[44px] active:scale-[0.98] transition-transform"
              >
                Clear All Filters
              </Button>
            </CardContent>
          </Card>
        )}

        {jobs.length === 0 ? (
          <Card className="text-center py-12 sm:py-16 bg-gradient-to-br from-accent/30 to-background">
            <CardContent className="px-4 sm:px-6">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
                <Briefcase className="h-8 w-8 sm:h-10 sm:w-10 text-primary" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold mb-2 sm:mb-3">No Active Positions</h3>
              <p className="text-sm sm:text-base text-muted-foreground mb-6 sm:mb-8 max-w-md mx-auto">
                We're constantly adding new AI-powered job opportunities. Check back soon for exciting positions that match your skills.
              </p>
              <Button 
                asChild 
                variant="outline" 
                size="lg"
                className="min-h-[48px] active:scale-[0.98] transition-transform"
              >
                <Link to="/">Return Home</Link>
              </Button>
            </CardContent>
          </Card>
        ) : isMobile ? (
          <div className="px-4 pb-4">
            <MobileJobList 
              jobs={paginatedJobs}
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              onStartInterview={handleStartInterview}
              formatTimeAgo={formatTimeAgo}
            />
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <JobList 
                jobs={paginatedJobs}
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                onStartInterview={handleStartInterview}
                formatTimeAgo={formatTimeAgo}
              />
            </div>
            
            {/* Sidebar with Memoized Stats */}
            <div className="space-y-6">
              <MemoizedJobStats jobs={filteredJobs} />
              
              {/* AI Enhancement Toggle for Desktop */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold">AI Job Matching</h3>
                    <Button
                      variant={aiMatchingEnabled ? "default" : "outline"}
                      size="sm"
                      onClick={handleToggleAI}
                    >
                      <Brain className="h-4 w-4 mr-2" />
                      {aiMatchingEnabled ? 'Enabled' : 'Enable'}
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Get personalized job recommendations based on your profile and preferences.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
        
        <FloatingVoiceCTA alwaysVisible position="bottom-right" />
      </ResponsiveContainer>
    </Layout>
  );
});

OptimizedJobs.displayName = 'OptimizedJobs';

export default OptimizedJobs;
