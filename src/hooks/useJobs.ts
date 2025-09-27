import { useState, useEffect, useCallback } from "react";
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

  const loadJobs = useCallback(async () => {
    try {
      console.log('🔄 Loading active jobs from Supabase...');

      // Check if user is authenticated
      const { data: { session } } = await supabase.auth.getSession();
      console.log('📝 Auth session status:', session ? 'authenticated' : 'anonymous');
      
      // Load jobs for all users (authenticated and unauthenticated) with public policy
      const { data: jobsData, error: jobsError } = await supabase
        .from("jobs")
        .select("*")
        .eq("status", "active")
        .order("created_at", { ascending: false });

      console.log('📊 Jobs query result:', { 
        jobsCount: jobsData?.length || 0, 
        error: jobsError?.message,
        firstJob: jobsData?.[0]?.title 
      });

      if (jobsError) {
        console.error('Error loading jobs:', jobsError);
        throw jobsError;
      }

      if (session?.user) {
        // Only try to get application counts for authenticated users
        try {
          const { data: applicationsData, error: appsError } = await supabase
            .from("applications")
            .select("job_id");

          console.log('Applications query result:', { applicationsData, appsError });

          if (!appsError && applicationsData) {
            // Count applications per job
            const applicationCounts = applicationsData.reduce((acc, app) => {
              acc[app.job_id] = (acc[app.job_id] || 0) + 1;
              return acc;
            }, {} as Record<string, number>);

            // Combine jobs with their application counts
            const jobsWithCounts = jobsData?.map(job => ({
              ...job,
              application_count: applicationCounts[job.id] || 0
            })) as Job[];

            console.log('Final jobs with application counts:', jobsWithCounts);
            setJobs(jobsWithCounts || []);
          } else {
            // If applications query fails, continue with jobs but no counts
            console.warn('Could not load application counts, continuing with jobs only');
            const jobsWithoutCounts = jobsData?.map(job => ({
              ...job,
              application_count: 0
            })) as Job[];
            setJobs(jobsWithoutCounts || []);
          }
        } catch (appError) {
          console.warn('Error loading application counts:', appError);
          // Continue with jobs but no application counts
          const jobsWithoutCounts = jobsData?.map(job => ({
            ...job,
            application_count: 0
          })) as Job[];
          setJobs(jobsWithoutCounts || []);
        }
      } else {
        // Unauthenticated users get jobs without application counts
        const jobsWithoutCounts = jobsData?.map(job => ({
          ...job,
          application_count: 0
        })) as Job[];

        console.log('Jobs for unauthenticated user:', jobsWithoutCounts);
        setJobs(jobsWithoutCounts || []);
      }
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
  }, [toast]);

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

    // Initial load
    loadJobs();

    // Listen for page focus and visibility changes to refresh data
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [loadJobs]);

  return { jobs, loading, loadJobs };
};