import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, MapPin, DollarSign, Users, Calendar, Zap, Briefcase } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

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
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    loadJobs();
  }, []);

  const loadJobs = async () => {
    try {
      console.log('Loading active jobs from Supabase...');
      
      // Force fresh data by disabling cache
      const { data: jobsData, error: jobsError } = await supabase
        .from("jobs")
        .select("*")
        .eq("status", "active")
        .order("created_at", { ascending: false });

      console.log('Jobs query result:', { jobsData, jobsError });

      if (jobsError) {
        console.error('Error loading jobs:', jobsError);
        throw jobsError;
      }

      // Get application counts for each job
      const { data: applicationsData, error: appsError } = await supabase
        .from("applications")
        .select("job_id");

      console.log('Applications query result:', { applicationsData, appsError });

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
    } catch (error) {
      console.error("Error in loadJobs:", error);
      toast({
        title: "Error",
        description: "Failed to load jobs. Check console for details.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApply = (jobId: string) => {
    navigate(`/apply/${jobId}`);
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
    return (
      <Layout>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4 leading-tight">
            AI-Powered Job Opportunities
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto px-4 leading-relaxed">
            Experience the future of hiring. Apply with just your name and email, 
            then complete an AI interview to fast-track your application process.
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Found {jobs.length} active positions
          </p>
        </div>

        {/* Features Banner */}
        <div className="bg-gradient-to-r from-primary/10 to-accent border border-border/50 rounded-lg p-4 sm:p-6 mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl font-semibold mb-3 sm:mb-4 text-center">How Our AI Hiring Process Works</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Simple Application</h3>
              <p className="text-sm text-muted-foreground">Just enter your name and email to get started</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">AI Interview</h3>
              <p className="text-sm text-muted-foreground">40-minute automated interview available 24/7</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <Clock className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Fast Response</h3>
              <p className="text-sm text-muted-foreground">Receive feedback within 48 hours</p>
            </div>
          </div>
        </div>

        {/* Job Listings */}
        {jobs.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No active positions</h3>
              <p className="text-muted-foreground mb-6">
                Check back soon for new AI-powered job opportunities
              </p>
              <Button asChild variant="outline">
                <Link to="/">Return Home</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4 sm:space-y-6">
            {jobs.map((job) => (
              <Card key={job.id} className="shadow-lg hover:shadow-xl transition-all duration-300 border-border/50">
                <CardHeader>
                  <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-4">
                    <div className="flex-1">
                      <CardTitle className="text-lg sm:text-xl mb-2 leading-tight">{job.title}</CardTitle>
                      <CardDescription className="text-base sm:text-lg font-medium text-foreground">{job.company}</CardDescription>
                    </div>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3">
                      <Badge variant="secondary" className="w-fit">
                        {job.job_type.replace("_", " ")}
                      </Badge>
                      <Button
                        onClick={() => handleApply(job.id)}
                        variant="gradient" 
                        size="sm"
                        className="w-full sm:w-auto"
                      >
                        Apply Now
                      </Button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-3 sm:gap-4 text-sm text-muted-foreground mt-4">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {job.location}
                    </div>
                    {job.salary_range && (
                      <div className="flex items-center gap-1">
                        <DollarSign className="h-4 w-4" />
                        {job.salary_range}
                      </div>
                    )}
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
                        {job.requirements.map((req, idx) => (
                          <li key={idx} className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                            {req}
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold mb-2">Benefits:</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        {job.benefits.map((benefit, idx) => (
                          <li key={idx} className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 bg-success rounded-full" />
                            {benefit}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
                
                <CardFooter className="bg-accent/30 border-t border-border/30">
                  <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center w-full gap-3 lg:gap-4">
                    <div className="text-sm text-muted-foreground text-center lg:text-left">
                      AI interview takes ~40 minutes • Response within 48 hours
                    </div>
                    <Button 
                      onClick={() => handleApply(job.id)}
                      variant="gradient" 
                      size="lg"
                      className="w-full lg:w-auto"
                    >
                      Apply Now with AI Interview
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Jobs;
