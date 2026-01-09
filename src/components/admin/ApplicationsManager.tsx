import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { FileCheck, Search, Filter, Eye, CheckCircle, XCircle, Clock, Download, User, Building2, Mail, Phone } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';

interface Application {
  id: string;
  job_id: string;
  name: string;
  email: string;
  phone: string | null;
  status: string;
  ai_score: number | null;
  ai_feedback: string | null;
  resume_url: string | null;
  interview_date: string | null;
  created_at: string;
  updated_at: string;
  jobs?: {
    title: string;
    company: string;
    location: string;
  } | null;
}

const statusColors = {
  pending: 'secondary',
  screening: 'default',
  interview: 'default',
  hired: 'default',
  rejected: 'destructive',
} as const;

const statusLabels = {
  pending: 'Pending Review',
  screening: 'AI Screening',
  interview: 'Interview Scheduled',
  hired: 'Hired',
  rejected: 'Rejected',
} as const;

export default function ApplicationsManager() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('applications')
        .select(`
          *,
          jobs!applications_job_id_fkey (
            title,
            company,
            location
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setApplications(data as any || []);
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
        description: `Application status updated to ${statusLabels[newStatus as keyof typeof statusLabels] || newStatus}`,
      });

      loadApplications(); // Refresh the list
    } catch (error) {
      console.error('Error updating application status:', error);
      toast({
        title: "Error",
        description: "Failed to update application status",
        variant: "destructive",
      });
    }
  };

  const filteredApplications = applications.filter(application => {
    const matchesSearch = !searchTerm || 
      application.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      application.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      application.jobs?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      application.jobs?.company?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || application.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getScoreColor = (score: number | null) => {
    if (!score) return 'text-muted-foreground';
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6 space-y-4">
          <Skeleton className="h-10 w-full" />
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileCheck className="h-5 w-5" />
            Applications Management
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search and Filter Controls */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, job title, or company..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending Review</SelectItem>
                <SelectItem value="screening">AI Screening</SelectItem>
                <SelectItem value="interview">Interview Scheduled</SelectItem>
                <SelectItem value="hired">Hired</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Application Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
            <div className="bg-accent/50 p-4 rounded-lg">
              <div className="text-2xl font-bold">{applications.length}</div>
              <div className="text-sm text-muted-foreground">Total Applications</div>
            </div>
            <div className="bg-accent/50 p-4 rounded-lg">
              <div className="text-2xl font-bold">{applications.filter(a => a.status === 'pending').length}</div>
              <div className="text-sm text-muted-foreground">Pending Review</div>
            </div>
            <div className="bg-accent/50 p-4 rounded-lg">
              <div className="text-2xl font-bold">{applications.filter(a => a.status === 'screening').length}</div>
              <div className="text-sm text-muted-foreground">In Screening</div>
            </div>
            <div className="bg-accent/50 p-4 rounded-lg">
              <div className="text-2xl font-bold">{applications.filter(a => a.status === 'interview').length}</div>
              <div className="text-sm text-muted-foreground">Interviews</div>
            </div>
            <div className="bg-accent/50 p-4 rounded-lg">
              <div className="text-2xl font-bold">{applications.filter(a => a.status === 'hired').length}</div>
              <div className="text-sm text-muted-foreground">Hired</div>
            </div>
          </div>

          {/* Applications Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Applicant</TableHead>
                  <TableHead>Job</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>AI Score</TableHead>
                  <TableHead>Applied</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredApplications.map((application) => (
                  <TableRow key={application.id}>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="font-medium">{application.name}</div>
                        <div className="text-sm text-muted-foreground flex items-center gap-2">
                          <Mail className="h-3 w-3" />
                          {application.email}
                        </div>
                        {application.phone && (
                          <div className="text-sm text-muted-foreground flex items-center gap-2">
                            <Phone className="h-3 w-3" />
                            {application.phone}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="font-medium">{application.jobs?.title || 'Unknown Position'}</div>
                        <div className="text-sm text-muted-foreground flex items-center gap-2">
                          <Building2 className="h-3 w-3" />
                          {application.jobs?.company || 'Unknown Company'}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {application.jobs?.location || 'Location not specified'}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusColors[application.status as keyof typeof statusColors] || 'outline'}>
                        {statusLabels[application.status as keyof typeof statusLabels] || application.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className={`font-semibold ${getScoreColor(application.ai_score)}`}>
                        {application.ai_score ? `${application.ai_score}/100` : 'Not scored'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {formatDate(application.created_at)}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" aria-label="View application actions">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedApplication(application);
                              setIsViewDialogOpen(true);
                            }}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          {application.resume_url && (
                            <DropdownMenuItem asChild>
                              <a href={application.resume_url} target="_blank" rel="noopener noreferrer">
                                <Download className="h-4 w-4 mr-2" />
                                Download Resume
                              </a>
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            onClick={() => updateApplicationStatus(application.id, 'screening')}
                          >
                            <Clock className="h-4 w-4 mr-2" />
                            Start Screening
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => updateApplicationStatus(application.id, 'interview')}
                          >
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Schedule Interview
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => updateApplicationStatus(application.id, 'rejected')}
                          >
                            <XCircle className="h-4 w-4 mr-2" />
                            Reject Application
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredApplications.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No applications found matching your criteria.
            </div>
          )}
        </CardContent>
      </Card>

      {/* View Application Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Application Details</DialogTitle>
          </DialogHeader>
          {selectedApplication && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2">Applicant Information</h3>
                  <div className="space-y-2">
                    <div>
                      <label className="text-sm font-medium">Name</label>
                      <p>{selectedApplication.name}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Email</label>
                      <p>{selectedApplication.email}</p>
                    </div>
                    {selectedApplication.phone && (
                      <div>
                        <label className="text-sm font-medium">Phone</label>
                        <p>{selectedApplication.phone}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Job Information</h3>
                  <div className="space-y-2">
                    <div>
                      <label className="text-sm font-medium">Position</label>
                      <p>{selectedApplication.jobs?.title || 'Unknown Position'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Company</label>
                      <p>{selectedApplication.jobs?.company || 'Unknown Company'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Location</label>
                      <p>{selectedApplication.jobs?.location || 'Not specified'}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Application Status</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Current Status</label>
                    <div className="mt-1">
                      <Badge variant={statusColors[selectedApplication.status as keyof typeof statusColors] || 'outline'}>
                        {statusLabels[selectedApplication.status as keyof typeof statusLabels] || selectedApplication.status}
                      </Badge>
                    </div>
                  </div>
                  {selectedApplication.ai_score && (
                    <div>
                      <label className="text-sm font-medium">AI Score</label>
                      <p className={`font-semibold ${getScoreColor(selectedApplication.ai_score)}`}>
                        {selectedApplication.ai_score}/100
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {selectedApplication.ai_feedback && (
                <div>
                  <label className="text-sm font-medium">AI Feedback</label>
                  <p className="mt-1 p-3 bg-accent/50 rounded-lg text-sm">
                    {selectedApplication.ai_feedback}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Applied</label>
                  <p>{formatDate(selectedApplication.created_at)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Last Updated</label>
                  <p>{formatDate(selectedApplication.updated_at)}</p>
                </div>
              </div>

              {selectedApplication.resume_url && (
                <div className="flex justify-center">
                  <Button asChild>
                    <a href={selectedApplication.resume_url} target="_blank" rel="noopener noreferrer">
                      <Download className="h-4 w-4 mr-2" />
                      Download Resume
                    </a>
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}