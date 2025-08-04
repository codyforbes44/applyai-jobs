
import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, User, Mail, Phone, FileText, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Application {
  id: string;
  name: string;
  email: string;
  phone?: string;
  status: string;
  ai_score?: number;
  ai_feedback?: string;
  interview_date?: string;
  created_at: string;
  job_id: string;
  job?: {
    id: string;
    title: string;
    company: string;
  };
}

const Applications = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    try {
      // Get applications first
      const { data: appsData, error: appsError } = await supabase
        .from("applications")
        .select(`
          id,
          name,
          email,
          phone,
          status,
          ai_score,
          ai_feedback,
          interview_date,
          created_at,
          job_id
        `)
        .order("created_at", { ascending: false });

      if (appsError) throw appsError;

      // Get job details separately to avoid relationship issues
      const jobIds = appsData?.map(app => app.job_id) || [];
      const { data: jobsData, error: jobsError } = await supabase
        .from("jobs")
        .select("id, title, company")
        .in("id", jobIds);

      if (jobsError) throw jobsError;

      // Create a map of jobs by ID
      const jobsMap = jobsData?.reduce((acc, job) => {
        acc[job.id] = job;
        return acc;
      }, {} as Record<string, { id: string; title: string; company: string }>) || {};

      // Combine applications with job data
      const transformedData = appsData?.map(app => ({
        ...app,
        job: jobsMap[app.job_id] || { id: app.job_id, title: "Unknown Position", company: "Unknown Company" }
      })) as Application[];
      
      setApplications(transformedData || []);
      console.log('Loaded applications:', transformedData);
    } catch (error) {
      console.error("Error loading applications:", error);
      toast({
        title: "Error",
        description: "Failed to load applications",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: "secondary",
      under_review: "outline",
      interview_scheduled: "default",
      interview_completed: "success",
      rejected: "destructive",
      hired: "success",
    } as const;

    return (
      <Badge variant={variants[status as keyof typeof variants] || "secondary"}>
        {status.replace("_", " ").toUpperCase()}
      </Badge>
    );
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
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">Application Status</h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Track your applications and interview progress
          </p>
        </div>

        {applications.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No applications yet</h3>
              <p className="text-muted-foreground mb-6">
                Start your AI-powered job search journey today
              </p>
              <Button asChild variant="gradient">
                <Link to="/jobs">Browse Jobs</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4 sm:space-y-6">
            {applications.map((application) => (
              <Card key={application.id} className="shadow-lg hover:shadow-xl transition-all duration-300">
                <CardHeader>
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
                    <div className="flex-1">
                      <CardTitle className="text-lg sm:text-xl mb-1 leading-tight">
                        {application.job?.title || "Unknown Position"}
                      </CardTitle>
                      <CardDescription className="text-base sm:text-lg font-medium text-foreground">
                        {application.job?.company || "Unknown Company"}
                      </CardDescription>
                    </div>
                    {getStatusBadge(application.status)}
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span>{application.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span className="truncate">{application.email}</span>
                    </div>
                    {application.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <span>{application.phone}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>{new Date(application.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {application.ai_score && (
                    <div className="bg-accent/30 rounded-lg p-4">
                      <h4 className="font-semibold mb-2">AI Assessment Results</h4>
                      <div className="flex items-center gap-4 mb-2">
                        <span className="text-sm text-muted-foreground">Score:</span>
                        <Badge variant="success">{application.ai_score}/100</Badge>
                      </div>
                      {application.ai_feedback && (
                        <p className="text-sm text-muted-foreground">{application.ai_feedback}</p>
                      )}
                    </div>
                  )}

                  {application.interview_date && (
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="h-4 w-4 text-primary" />
                      <span>Interview scheduled for {new Date(application.interview_date).toLocaleString()}</span>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2 pt-2">
                    <Button asChild variant="outline" size="sm" className="w-full sm:w-auto">
                      <Link to={`/interview-scheduled/${application.job_id}`}>
                        <ExternalLink className="h-4 w-4 mr-2" />
                        View Details
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Applications;
