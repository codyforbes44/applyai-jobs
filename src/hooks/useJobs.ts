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
      console.log('Loading active jobs from Supabase...');

      // Check if user is authenticated
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        // Authenticated users get full job data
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
      } else {
        // Unauthenticated users get limited job previews
        const { data: jobPreviews, error: jobsError } = await supabase.rpc('get_public_job_previews', {
          p_limit: 10
        });

        if (jobsError) {
          console.error('Error loading job previews:', jobsError);
          throw jobsError;
        }

        // Transform preview data to match expected job structure
        const previewJobs = (jobPreviews || []).map((job: any) => ({
          ...job,
          description: 'Sign in to view full job description and requirements',
          requirements: ['Sign in to view requirements'],
          benefits: ['Sign in to view benefits'],
          salary_range: 'Sign in to view salary',
          application_count: 0
        })) as Job[];

        console.log('Job previews for unauthenticated user:', previewJobs);
        setJobs(previewJobs);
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