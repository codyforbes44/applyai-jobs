import React, { useState, useEffect, useCallback, useMemo, memo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Zap, Briefcase, Brain, Filter } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import Layout from "@/components/Layout";
import { useJobs } from "@/hooks/useJobs";
import { usePagination } from "@/hooks/usePagination";
import { useIsMobile } from "@/hooks/use-mobile";
import { JobFilters } from "@/components/jobs/JobFilters";
import { MobileJobFilters } from "@/components/jobs/MobileJobFilters";
import { JobList, JobListSkeleton } from "@/components/jobs/JobList";
import { MobileJobList, MobileJobListSkeleton } from "@/components/jobs/MobileJobList";
import { SEO } from "@/components/SEO";
import { VoiceSearchWidget } from "@/components/VoiceSearchWidget";
import { AIService } from "@/utils/aiService";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { track } from "@/utils/analytics";
import { useAdvancedCaching } from "@/hooks/useAdvancedCaching";
import { usePerformanceTracking } from "@/hooks/usePerformanceMonitoring";
import { useEnhancedApplicationState } from "@/context/EnhancedApplicationContext";
import { 
  MemoizedFilters, 
  MemoizedJobStats, 
  MemoizedJobCardSkeleton 
} from "@/components/performance/MemoizedComponents";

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

// Memoized AI Enhancement Hook
const useAIJobEnhancement = () => {
  const { user } = useAuth();
  const { cacheData } = useAdvancedCaching('ai-jobs');
  
  return useCallback(async (jobs: Job[], enabled: boolean) => {
    if (!user || !enabled) return jobs;

    const cacheKey = `ai-enhanced-jobs-${user.id}`;
    
    return cacheData(
      cacheKey,
      async () => {
        try {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('user_id', user.id)
            .single();

          if (!profile) return jobs;

          const enhancedJobs = await Promise.all(
            jobs.map(async (job) => {
              try {
                const matchResult = await AIService.performJobMatch(profile, {
                  title: job.title,
                  requirements: job.requirements,
                  description: job.description
                });
                
                return {
                  ...job,
                  ai_match_score: Math.round(matchResult.overallMatch * 100),
                  aiInsights: matchResult.keyInsights
                };
              } catch (error) {
                console.error('AI matching failed for job:', job.id, error);
                return job;
              }
            })
          );

          return enhancedJobs;
        } catch (error) {
          console.error('AI enhancement failed:', error);
          return jobs;
        }
      },
      'stale-while-revalidate',
      { ttl: 10 * 60 * 1000, tags: ['ai-jobs', `user-${user.id}`] }
    );
  }, [user, cacheData]);
};

// Memoized Job Processing Hook
const useJobProcessing = (jobs: Job[], filters: JobFiltersState, aiMatchingEnabled: boolean) => {
  const enhanceJobs = useAIJobEnhancement();
  const { measureAsync } = usePerformanceTracking();

  return useMemo(() => {
    return measureAsync(
      async () => {
        let processed = await enhanceJobs(jobs, aiMatchingEnabled);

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

        // Apply location filter
        if (filters.location) {
          const locationLower = filters.location.toLowerCase();
          processed = processed.filter(job => 
            job.location.toLowerCase().includes(locationLower)
          );
        }

        // Apply job type filter
        if (filters.jobType !== 'all') {
          processed = processed.filter(job => job.job_type === filters.jobType);
        }

        // Apply salary filter
        if (filters.salaryMin > 0 || filters.salaryMax < 200000) {
          processed = processed.filter(job => {
            if (!job.salary_range) return true;
            const salaryNumbers = job.salary_range.match(/\d+/g);
            if (!salaryNumbers) return true;
            const minSalary = parseInt(salaryNumbers[0]) * (job.salary_range.includes('k') ? 1000 : 1);
            const maxSalary = salaryNumbers.length > 1 ? parseInt(salaryNumbers[1]) * (job.salary_range.includes('k') ? 1000 : 1) : minSalary;
            return maxSalary >= filters.salaryMin && minSalary <= filters.salaryMax;
          });
        }

        // Apply sorting
        processed.sort((a, b) => {
          let aValue: any, bValue: any;
          
          // Prioritize AI match score if available
          if (aiMatchingEnabled && a.ai_match_score && b.ai_match_score) {
            return b.ai_match_score - a.ai_match_score;
          }
          
          switch (filters.sortBy) {
            case 'title':
              aValue = a.title.toLowerCase();
              bValue = b.title.toLowerCase();
              break;
            case 'company':
              aValue = a.company.toLowerCase();
              bValue = b.company.toLowerCase();
              break;
            case 'application_count':
              aValue = a.application_count || 0;
              bValue = b.application_count || 0;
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
      },
      'process_jobs',
      { jobCount: jobs.length.toString(), aiEnabled: aiMatchingEnabled.toString() }
    );
  }, [jobs, filters, aiMatchingEnabled, enhanceJobs, measureAsync]);
};

const OptimizedJobs = memo(() => {
  const { jobs, loading } = useJobs();
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const location = useLocation();
  const { recordCustomMetric } = usePerformanceTracking();
  const { actions } = useEnhancedApplicationState();

  // State management
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [aiMatchingEnabled, setAiMatchingEnabled] = useState(false);
  const [filters, setFilters] = useState<JobFiltersState>({
    search: location.state?.searchQuery || '',
    location: location.state?.location || '',
    jobType: 'all',
    salaryMin: 0,
    salaryMax: 200000,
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

  // Process jobs with performance tracking
  const processedJobs = useJobProcessing(jobs, filters, aiMatchingEnabled);

  // Update filtered jobs when processing completes
  useEffect(() => {
    processedJobs.then(processed => {
      setFilteredJobs(processed);
      resetPage();
    });
  }, [processedJobs, resetPage]);

  // Handlers with performance tracking
  const handleApply = useCallback((jobId: string) => {
    recordCustomMetric('job_apply_click', 1, { jobId, source: 'jobs_page' });
    track('apply_start', { jobId });
    navigate(`/interview/${jobId}`);
  }, [navigate, recordCustomMetric]);

  const handleFiltersChange = useCallback((newFilters: JobFiltersState) => {
    setFilters(newFilters);
    recordCustomMetric('jobs_filter_change', 1, { filterType: 'multiple' });
    track('jobs_filter_change', { filters: newFilters });
  }, [recordCustomMetric]);

  const handleClearFilters = useCallback(() => {
    const clearedFilters = {
      search: '',
      location: '',
      jobType: 'all',
      salaryMin: 0,
      salaryMax: 200000,
      sortBy: 'created_at',
      sortOrder: 'desc'
    } as const;
    setFilters({ ...clearedFilters });
    recordCustomMetric('jobs_filters_cleared', 1);
    track('jobs_filters_cleared');
  }, [recordCustomMetric]);

  const handleToggleAI = useCallback(() => {
    const newValue = !aiMatchingEnabled;
    setAiMatchingEnabled(newValue);
    recordCustomMetric('ai_matching_toggled', 1, { enabled: newValue.toString() });
    actions.setUI({ aiMatchingEnabled: newValue });
  }, [aiMatchingEnabled, recordCustomMetric, actions]);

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
        <SEO title="Jobs - AI Apply" description="Browse AI-matched jobs and start instant AI interviews." />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="space-y-4">
            {Array.from({ length: isMobile ? 5 : 10 }).map((_, i) => (
              <MemoizedJobCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEO title="Jobs - AI Apply" description="Browse AI-matched jobs and start instant AI interviews." />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Enhanced Mobile Header */}
        {isMobile && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <h1 className="text-xl font-bold text-foreground">Find Your Next Role</h1>
              <Button
                variant={aiMatchingEnabled ? "default" : "outline"}
                size="sm"
                onClick={handleToggleAI}
                className="ml-2"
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
          <Card className="text-center py-12">
            <CardContent>
              <Filter className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No jobs match your filters</h3>
              <p className="text-muted-foreground mb-4">
                Try adjusting your search criteria or clearing filters to see more results.
              </p>
              <Button onClick={handleClearFilters} variant="outline">
                Clear All Filters
              </Button>
            </CardContent>
          </Card>
        )}

        {jobs.length === 0 ? (
          <Card className="text-center py-16 bg-gradient-to-br from-accent/30 to-background">
            <CardContent>
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Briefcase className="h-10 w-10 text-primary" />
              </div>
              <h3 className="text-2xl font-bold mb-3">No Active Positions</h3>
              <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                We're constantly adding new AI-powered job opportunities. Check back soon for exciting positions that match your skills.
              </p>
              <Button asChild variant="outline" size="lg">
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
              onApply={handleApply}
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
                onApply={handleApply}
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
        
        <VoiceSearchWidget position="bottom-right" />
      </div>
    </Layout>
  );
});

OptimizedJobs.displayName = 'OptimizedJobs';

export default OptimizedJobs;