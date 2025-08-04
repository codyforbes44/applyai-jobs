import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Eye, Filter, Download, Calendar, User, Briefcase, Star } from "lucide-react";

interface Application {
  id: string;
  name: string;
  email: string;
  phone?: string;
  resume_url?: string;
  status: 'pending' | 'screened' | 'interview_scheduled' | 'interviewed' | 'accepted' | 'rejected';
  ai_score?: number;
  ai_feedback?: string;
  interview_date?: string;
  created_at: string;
  job: {
    id: string;
    title: string;
    company: string;
  };
  interview_sessions?: {
    id: string;
    status: string;
    score?: number;
    feedback?: string;
    completed_at?: string;
  }[];
}

const ApplicationsManager = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const { toast } = useToast();

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    try {
      const { data, error } = await supabase
        .from('applications')
        .select(`
          *,
          jobs!applications_job_id_fkey(id, title, company),
          interview_sessions!interview_sessions_application_id_fkey(id, status, score, feedback, completed_at)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Transform the data to match our interface
      const transformedData = data?.map(item => ({
        ...item,
        job: item.jobs, // Rename jobs to job to match interface
        status: item.status as Application['status']
      })) || [];
      
      setApplications(transformedData);
    } catch (error) {
      console.error('Error loading applications:', error);
      toast({
        title: "Error",
        description: "Failed to load applications",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateApplicationStatus = async (applicationId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('applications')
        .update({ status: newStatus })
        .eq('id', applicationId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Application status updated successfully",
      });

      loadApplications();
    } catch (error) {
      console.error('Error updating application status:', error);
      toast({
        title: "Error",
        description: "Failed to update application status",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { variant: "outline" as const, label: "Pending" },
      screened: { variant: "secondary" as const, label: "Screened" },
      interview_scheduled: { variant: "default" as const, label: "Interview Scheduled" },
      interviewed: { variant: "success" as const, label: "Interviewed" },
      accepted: { variant: "success" as const, label: "Accepted" },
      rejected: { variant: "destructive" as const, label: "Rejected" },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const filteredApplications = applications.filter(app => 
    statusFilter === 'all' || app.status === statusFilter
  );

  const showApplicationDetails = (application: Application) => {
    setSelectedApplication(application);
    setDetailsOpen(true);
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Application Management</h3>
          <p className="text-sm text-muted-foreground">
            Review and manage job applications
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Applications</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="screened">Screened</SelectItem>
              <SelectItem value="interview_scheduled">Interview Scheduled</SelectItem>
              <SelectItem value="interviewed">Interviewed</SelectItem>
              <SelectItem value="accepted">Accepted</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Applicant</TableHead>
                <TableHead>Job</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>AI Score</TableHead>
                <TableHead>Interview</TableHead>
                <TableHead>Applied</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredApplications.map((application) => (
                <TableRow key={application.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{application.name}</div>
                      <div className="text-sm text-muted-foreground">{application.email}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{application.job.title}</div>
                      <div className="text-sm text-muted-foreground">{application.job.company}</div>
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(application.status)}</TableCell>
                  <TableCell>
                    {application.ai_score ? (
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-warning text-warning" />
                        {application.ai_score}/100
                      </div>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {application.interview_sessions?.length ? (
                      <Badge variant="success">Completed</Badge>
                    ) : application.interview_date ? (
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {new Date(application.interview_date).toLocaleDateString()}
                      </div>
                    ) : (
                      <span className="text-muted-foreground">Not scheduled</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {new Date(application.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => showApplicationDetails(application)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Select 
                        value={application.status}
                        onValueChange={(value) => updateApplicationStatus(application.id, value)}
                      >
                        <SelectTrigger className="w-36">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="screened">Screened</SelectItem>
                          <SelectItem value="interview_scheduled">Interview Scheduled</SelectItem>
                          <SelectItem value="interviewed">Interviewed</SelectItem>
                          <SelectItem value="accepted">Accepted</SelectItem>
                          <SelectItem value="rejected">Rejected</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Application Details</DialogTitle>
            <DialogDescription>
              Review detailed information about this application
            </DialogDescription>
          </DialogHeader>
          
          {selectedApplication && (
            <Tabs defaultValue="overview" className="w-full">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="ai-analysis">AI Analysis</TabsTrigger>
                <TabsTrigger value="interview">Interview</TabsTrigger>
              </TabsList>
              
              <TabsContent value="overview" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Applicant Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        <span className="font-medium">{selectedApplication.name}</span>
                      </div>
                      <div>Email: {selectedApplication.email}</div>
                      {selectedApplication.phone && (
                        <div>Phone: {selectedApplication.phone}</div>
                      )}
                      <div>Applied: {new Date(selectedApplication.created_at).toLocaleDateString()}</div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Job Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Briefcase className="h-4 w-4" />
                        <span className="font-medium">{selectedApplication.job.title}</span>
                      </div>
                      <div>Company: {selectedApplication.job.company}</div>
                      <div>Status: {getStatusBadge(selectedApplication.status)}</div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
              
              <TabsContent value="ai-analysis" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">AI Screening Results</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {selectedApplication.ai_score ? (
                      <div className="space-y-4">
                        <div className="flex items-center gap-2">
                          <Star className="h-5 w-5 fill-warning text-warning" />
                          <span className="text-lg font-semibold">
                            {selectedApplication.ai_score}/100
                          </span>
                        </div>
                        {selectedApplication.ai_feedback && (
                          <div>
                            <h4 className="font-medium mb-2">AI Feedback:</h4>
                            <p className="text-muted-foreground">{selectedApplication.ai_feedback}</p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">No AI analysis available</p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="interview" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Interview Information</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {selectedApplication.interview_sessions?.length ? (
                      <div className="space-y-4">
                        {selectedApplication.interview_sessions.map((session) => (
                          <div key={session.id} className="border rounded-lg p-4">
                            <div className="flex justify-between items-start mb-2">
                              <Badge variant="success">Completed</Badge>
                              {session.completed_at && (
                                <span className="text-sm text-muted-foreground">
                                  {new Date(session.completed_at).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                            {session.score && (
                              <div className="mb-2">
                                <span className="font-medium">Score: {session.score}/100</span>
                              </div>
                            )}
                            {session.feedback && (
                              <div>
                                <h5 className="font-medium mb-1">Feedback:</h5>
                                <p className="text-sm text-muted-foreground">{session.feedback}</p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : selectedApplication.interview_date ? (
                      <div>
                        <p>Interview scheduled for: {new Date(selectedApplication.interview_date).toLocaleDateString()}</p>
                      </div>
                    ) : (
                      <p className="text-muted-foreground">No interview scheduled</p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ApplicationsManager;