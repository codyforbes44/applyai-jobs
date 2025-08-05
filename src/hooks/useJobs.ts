import { useState, useEffect } from "react";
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

export const useJobs = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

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
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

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

  return { jobs, loading, loadJobs };
};