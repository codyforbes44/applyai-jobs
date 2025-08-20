import { useState, useEffect, lazy, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Zap, Briefcase, Brain } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import { useJobs } from "@/hooks/useJobs";
import { usePagination } from "@/hooks/usePagination";
import { useIsMobile } from "@/hooks/use-mobile";
import JobFiltersComponent, { JobFilters } from "@/components/jobs/JobFilters";
import { MobileJobFilters } from "@/components/jobs/MobileJobFilters";
import { JobList, JobListSkeleton } from "@/components/jobs/JobList";
import { MobileJobList, MobileJobListSkeleton } from "@/components/jobs/MobileJobList";
import { JobStats } from "@/components/jobs/JobStats";
import { JobTips } from "@/components/jobs/JobTips";
import { SEO } from "@/components/SEO";
import { VoiceSearchWidget } from "@/components/VoiceSearchWidget";
import { AIService } from "@/utils/aiService";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

import { track } from "@/utils/analytics";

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
}

const Jobs = () => {
  const { jobs, loading } = useJobs();
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [aiMatchingEnabled, setAiMatchingEnabled] = useState(false);
  const [filters, setFilters] = useState<JobFilters>({
    search: '',
    location: '',
    jobType: 'all',
    salaryMin: 0,
    salaryMax: 200000,
    sortBy: 'created_at',
    sortOrder: 'desc'
  });

  const itemsPerPage = isMobile ? 10 : 20;
  const { currentPage, totalPages, paginatedItems: paginatedJobs, handlePageChange, resetPage } = usePagination(filteredJobs, itemsPerPage);
  const navigate = useNavigate();

  const handleApply = (jobId: string) => {
    track('apply_start', { jobId });
    navigate(`/interview/${jobId}`);
  };

  const enhanceJobsWithAI = async (jobsList: Job[]) => {
    if (!user || !aiMatchingEnabled) return jobsList;

    try {
      // Get user profile for AI matching
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (!profile) return jobsList;

      // Enhance jobs with AI matching scores
      const enhancedJobs = await Promise.all(
        jobsList.map(async (job) => {
          try {
            const matchResult = await AIService.performJobMatch(profile, {
              title: job.title,
              requirements: job.requirements,
              description: job.description
            });
            
            return {
              ...job,
              aiMatch: Math.round(matchResult.overallMatch * 100),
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
      return jobsList;
    }
  };

  // Apply filters and sorting with AI enhancement
  useEffect(() => {
    const processJobs = async () => {
      let filtered = await enhanceJobsWithAI([...jobs]);

    // Apply search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(job => 
        job.title.toLowerCase().includes(searchLower) || 
        job.company.toLowerCase().includes(searchLower) || 
        job.description.toLowerCase().includes(searchLower) || 
        job.requirements.some(req => req.toLowerCase().includes(searchLower))
      );
    }

    // Apply location filter
    if (filters.location) {
      const locationLower = filters.location.toLowerCase();
      filtered = filtered.filter(job => job.location.toLowerCase().includes(locationLower));
    }

    // Apply job type filter
    if (filters.jobType !== 'all') {
      filtered = filtered.filter(job => job.job_type === filters.jobType);
    }

    // Apply salary filter (basic implementation)
    if (filters.salaryMin > 0 || filters.salaryMax < 200000) {
      filtered = filtered.filter(job => {
        if (!job.salary_range) return true; // Include jobs without salary info

        // Extract numbers from salary range string
        const salaryNumbers = job.salary_range.match(/\d+/g);
        if (!salaryNumbers) return true;
        const minSalary = parseInt(salaryNumbers[0]) * (job.salary_range.includes('k') ? 1000 : 1);
        const maxSalary = salaryNumbers.length > 1 ? parseInt(salaryNumbers[1]) * (job.salary_range.includes('k') ? 1000 : 1) : minSalary;
        return maxSalary >= filters.salaryMin && minSalary <= filters.salaryMax;
      });
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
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
      
      setFilteredJobs(filtered);
      resetPage(); // Reset to first page when filters change
    };

    processJobs();
  }, [jobs, filters, aiMatchingEnabled, resetPage]);

  useEffect(() => {
    track('jobs_filter_change', { filters });
  }, [filters]);

  const handleFiltersChange = (newFilters: JobFilters) => {
    setFilters(newFilters);
  };
  const handleClearFilters = () => {
    const cleared = {
      search: '',
      location: '',
      jobType: 'all',
      salaryMin: 0,
      salaryMax: 200000,
      sortBy: 'created_at',
      sortOrder: 'desc'
    } as const;
    setFilters({ ...cleared });
    track('jobs_filters_cleared');
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (diffInDays === 0) return "Today";
    if (diffInDays === 1) return "1 day ago";
    if (diffInDays < 7) return `${diffInDays} days ago`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`;
    return `${Math.floor(diffInDays / 30)} months ago`;
  };

  if (loading) {
    return (
      <Layout>
        <SEO title="Jobs - AI Apply" description="Browse AI-matched jobs and start instant AI interviews." />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {isMobile ? <MobileJobListSkeleton /> : <JobListSkeleton />}
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEO title="Jobs - AI Apply" description="Browse AI-matched jobs and start instant AI interviews." />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Enhanced Mobile Header with AI Features */}
        {isMobile && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <h1 className="text-xl font-bold text-foreground">Find Your Next Role</h1>
              <Button
                variant={aiMatchingEnabled ? "default" : "outline"}
                size="sm"
                onClick={() => setAiMatchingEnabled(!aiMatchingEnabled)}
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

        {/* Job Filters */}
        {isMobile ? (
          <MobileJobFilters 
            filters={filters} 
            onFiltersChange={handleFiltersChange} 
            onClearFilters={handleClearFilters} 
            totalResults={filteredJobs.length} 
          />
        ) : (
          <div className="mb-8">
            <JobFiltersComponent 
              filters={filters} 
              onFiltersChange={handleFiltersChange} 
              onClearFilters={handleClearFilters} 
              totalResults={filteredJobs.length} 
            />
          </div>
        )}

        {/* Enhanced Job Listings */}
        {filteredJobs.length === 0 && !loading && jobs.length > 0 && (
          <Card className="text-center py-12">
            <CardContent>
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
            
            {/* Sidebar */}
            <div className="space-y-6">
              <JobStats jobs={filteredJobs} />
              <JobTips />
            </div>
          </div>
        )}
        <VoiceSearchWidget position="bottom-right" />
        
      </div>
    </Layout>
  );
};

export default Jobs;