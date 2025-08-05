import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, MapPin, DollarSign, Users, Calendar, Zap, Briefcase, Star, Bookmark, ArrowRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import JobFiltersComponent, { JobFilters } from "@/components/jobs/JobFilters";
import JobBookmarks from "@/components/jobs/JobBookmarks";
import CandidateFitScore from "@/components/jobs/CandidateFitScore";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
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
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [paginatedJobs, setPaginatedJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const jobsPerPage = 20;
  const [filters, setFilters] = useState<JobFilters>({
    search: '',
    location: '',
    jobType: 'all',
    salaryMin: 0,
    salaryMax: 200000,
    sortBy: 'created_at',
    sortOrder: 'desc'
  });
  const {
    toast
  } = useToast();
  const navigate = useNavigate();
  useEffect(() => {
    loadJobs();
  }, []);
  const loadJobs = async () => {
    try {
      console.log('Loading active jobs from Supabase...');

      // Force fresh data by disabling cache
      const {
        data: jobsData,
        error: jobsError
      } = await supabase.from("jobs").select("*").eq("status", "active").order("created_at", {
        ascending: false
      });
      console.log('Jobs query result:', {
        jobsData,
        jobsError
      });
      if (jobsError) {
        console.error('Error loading jobs:', jobsError);
        throw jobsError;
      }

      // Get application counts for each job
      const {
        data: applicationsData,
        error: appsError
      } = await supabase.from("applications").select("job_id");
      console.log('Applications query result:', {
        applicationsData,
        appsError
      });
      if (appsError) {
        console.error('Error loading applications:', appsError);
        // Don't throw, continue without application counts
      }

      // Count applications per job
      const applicationCounts = applicationsData?.reduce((acc, app) => {
        acc[app.job_id] = (acc[app.job_id] || 0) + 1;
        return acc;
      }, {} as Record<string, number>) || {};

      // Combine jobs with their application counts
      const jobsWithCounts = jobsData?.map(job => ({
        ...job,
        application_count: applicationCounts[job.id] || 0
      })) as Job[];
      console.log('Final jobs with application counts:', jobsWithCounts);
      setJobs(jobsWithCounts || []);
      setFilteredJobs(jobsWithCounts || []);
    } catch (error) {
      console.error("Error in loadJobs:", error);
      toast({
        title: "Error",
        description: "Failed to load jobs. Check console for details.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };
  const handleApply = (jobId: string) => {
    navigate(`/interview/${jobId}`);
  };

  // Apply filters and sorting
  useEffect(() => {
    let filtered = [...jobs];

    // Apply search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(job => job.title.toLowerCase().includes(searchLower) || job.company.toLowerCase().includes(searchLower) || job.description.toLowerCase().includes(searchLower) || job.requirements.some(req => req.toLowerCase().includes(searchLower)));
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
    setCurrentPage(1); // Reset to first page when filters change
  }, [jobs, filters]);

  // Handle pagination
  useEffect(() => {
    const totalPagesCount = Math.ceil(filteredJobs.length / jobsPerPage);
    setTotalPages(totalPagesCount);
    
    const startIndex = (currentPage - 1) * jobsPerPage;
    const endIndex = startIndex + jobsPerPage;
    setPaginatedJobs(filteredJobs.slice(startIndex, endIndex));
  }, [filteredJobs, currentPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const handleFiltersChange = (newFilters: JobFilters) => {
    setFilters(newFilters);
  };
  const handleClearFilters = () => {
    setFilters({
      search: '',
      location: '',
      jobType: 'all',
      salaryMin: 0,
      salaryMax: 200000,
      sortBy: 'created_at',
      sortOrder: 'desc'
    });
  };

  // Force refresh data when component mounts or when user returns to page
  useEffect(() => {
    const handleFocus = () => {
      console.log('Page focus detected, refreshing jobs data...');
      loadJobs();
    };
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        console.log('Page visibility change detected, refreshing jobs data...');
        loadJobs();
      }
    };

    // Listen for page focus and visibility changes to refresh data
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Initial load
    loadJobs();
    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);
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
    return <Layout>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        </div>
      </Layout>;
  }
  return <Layout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Enhanced Hero Section */}
        <div className="text-center mb-12">
          <Badge variant="outline" className="mb-6 px-4 py-2 text-sm font-medium">
            <Zap className="h-4 w-4 mr-2" />
            AI-Powered Hiring Platform
          </Badge>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-6 leading-tight">
            Experience the Future of
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent block">
              AI-Powered Interviews
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto px-4 leading-relaxed mb-4">
            Skip traditional applications and connect directly with opportunities through our advanced AI interview system. 
            Available 24/7 with instant feedback and bias-free evaluation.
          </p>
          
        </div>

        {/* Job Filters */}
        <div className="mb-8">
          <JobFiltersComponent filters={filters} onFiltersChange={handleFiltersChange} onClearFilters={handleClearFilters} totalResults={filteredJobs.length} />
        </div>

        {/* Enhanced Job Listings */}
        {filteredJobs.length === 0 && !loading && jobs.length > 0 && <Card className="text-center py-12">
            <CardContent>
              <h3 className="text-xl font-semibold mb-2">No jobs match your filters</h3>
              <p className="text-muted-foreground mb-4">
                Try adjusting your search criteria or clearing filters to see more results.
              </p>
              <Button onClick={handleClearFilters} variant="outline">
                Clear All Filters
              </Button>
            </CardContent>
          </Card>}

        {jobs.length === 0 ? <Card className="text-center py-16 bg-gradient-to-br from-accent/30 to-background">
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
          </Card> : <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              {paginatedJobs.map(job => <Card key={job.id} className="group shadow-lg hover:shadow-2xl transition-all duration-300 border-border/50 hover:border-primary/30 bg-gradient-to-br from-background to-accent/5">
                <CardHeader>
                  <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-4">
                    <div className="flex-1">
                      <CardTitle className="text-xl sm:text-2xl mb-3 leading-tight group-hover:text-primary transition-colors">{job.title}</CardTitle>
                      <CardDescription className="text-base sm:text-lg font-medium text-foreground">{job.company}</CardDescription>
                    </div>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                      <div className="flex items-center gap-2">
                        <JobBookmarks jobId={job.id} />
                        <Badge variant="secondary" className="w-fit px-3 py-1">
                          {job.job_type.replace("_", " ")}
                        </Badge>
                      </div>
                      <Button onClick={() => handleApply(job.id)} size="lg" className="w-full sm:w-auto bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90">
                        Start AI Interview
                        <ArrowRight className="h-4 w-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-3 sm:gap-4 text-sm text-muted-foreground mt-4">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {job.location}
                    </div>
                    {job.salary_range && <div className="flex items-center gap-1">
                        <DollarSign className="h-4 w-4" />
                        {job.salary_range}
                      </div>}
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {formatTimeAgo(job.created_at)}
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {job.application_count || 0} applicants
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <p className="text-muted-foreground mb-4">{job.description}</p>
                  
                  <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
                    <div>
                      <h4 className="font-semibold mb-2">Requirements:</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        {job.requirements.map((req, idx) => <li key={idx} className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                            {req}
                          </li>)}
                      </ul>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold mb-2">Benefits:</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        {job.benefits.map((benefit, idx) => <li key={idx} className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 bg-success rounded-full" />
                            {benefit}
                          </li>)}
                      </ul>
                    </div>
                  </div>
                </CardContent>
                
                <CardFooter className="bg-gradient-to-r from-primary/5 to-secondary/5 border-t border-border/30">
                  <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center w-full gap-4">
                    <div className="text-sm text-muted-foreground text-center lg:text-left">
                      <span className="font-medium">AI Interview Features:</span> Voice conversation • Real-time analysis • Bias-free evaluation • Available 24/7
                    </div>
                    <Button onClick={() => handleApply(job.id)} size="lg" className="w-full lg:w-auto bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90">
                      Start Live AI Interview
                    </Button>
                  </div>
                </CardFooter>
              </Card>)}
              
              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center mt-8">
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious 
                          onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
                          className={currentPage === 1 ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                        />
                      </PaginationItem>
                      
                      {/* First page */}
                      {currentPage > 3 && (
                        <>
                          <PaginationItem>
                            <PaginationLink onClick={() => handlePageChange(1)} className="cursor-pointer">
                              1
                            </PaginationLink>
                          </PaginationItem>
                          {currentPage > 4 && <PaginationItem><PaginationEllipsis /></PaginationItem>}
                        </>
                      )}
                      
                      {/* Pages around current page */}
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        const pageNum = Math.max(1, Math.min(currentPage - 2 + i, totalPages - 4 + i));
                        if (pageNum < 1 || pageNum > totalPages) return null;
                        if (totalPages <= 5 || (pageNum >= currentPage - 2 && pageNum <= currentPage + 2)) {
                          return (
                            <PaginationItem key={pageNum}>
                              <PaginationLink 
                                onClick={() => handlePageChange(pageNum)}
                                isActive={currentPage === pageNum}
                                className="cursor-pointer"
                              >
                                {pageNum}
                              </PaginationLink>
                            </PaginationItem>
                          );
                        }
                        return null;
                      })}
                      
                      {/* Last page */}
                      {currentPage < totalPages - 2 && (
                        <>
                          {currentPage < totalPages - 3 && <PaginationItem><PaginationEllipsis /></PaginationItem>}
                          <PaginationItem>
                            <PaginationLink onClick={() => handlePageChange(totalPages)} className="cursor-pointer">
                              {totalPages}
                            </PaginationLink>
                          </PaginationItem>
                        </>
                      )}
                      
                      <PaginationItem>
                        <PaginationNext 
                          onClick={() => currentPage < totalPages && handlePageChange(currentPage + 1)}
                          className={currentPage === totalPages ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              )}
            </div>
            
            {/* Sidebar with Job Match Analysis */}
            <div className="space-y-6">
              {paginatedJobs.length > 0 && <CandidateFitScore job={paginatedJobs[0]} />}
              
              {/* Job Statistics */}
              <Card className="bg-gradient-to-br from-primary/10 to-secondary/10 border-0">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg">Job Market Insights</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary">{filteredJobs.length}</div>
                      <div className="text-xs text-muted-foreground">Available Jobs</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-secondary">
                        {Math.round(filteredJobs.reduce((acc, job) => acc + (job.application_count || 0), 0) / filteredJobs.length) || 0}
                      </div>
                      <div className="text-xs text-muted-foreground">Avg. Applications</div>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t border-border/50">
                    <div className="text-sm font-medium mb-2">Popular Job Types</div>
                    <div className="space-y-2">
                      {['full-time', 'contract', 'part-time'].map(type => {
                    const count = filteredJobs.filter(job => job.job_type === type).length;
                    return count > 0 ? <div key={type} className="flex justify-between text-xs">
                            <span className="capitalize">{type.replace('_', ' ')}</span>
                            <span className="text-muted-foreground">{count}</span>
                          </div> : null;
                  })}
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* Quick Apply Tips */}
              <Card className="border-0 bg-accent/50">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg">Quick Tips</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-sm space-y-2">
                    <div className="flex items-start gap-2">
                      <Star className="h-4 w-4 text-warning mt-0.5 flex-shrink-0" />
                      <span>Use specific keywords from job descriptions to improve your fit score</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Bookmark className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      <span>Bookmark interesting jobs to apply later</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Clock className="h-4 w-4 text-secondary mt-0.5 flex-shrink-0" />
                      <span>Most interviews take 20-30 minutes</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>}
      </div>
    </Layout>;
};
export default Jobs;