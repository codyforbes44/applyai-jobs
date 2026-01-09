import { useState } from "react";
import { useSecureInterviewSessions } from "@/hooks/useSecureInterviewSessions";
import { SecureInterviewSessionCard } from "./SecureInterviewSessionCard";
import { AuditLogViewer } from "./AuditLogViewer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Shield,
  Clock,
  CheckCircle,
  TrendingUp,
  Activity,
  AlertTriangle,
  Eye,
  FileText,
  Copy,
  XCircle,
} from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

const SecureInterviewSessionsManager = () => {
  const {
    sessions,
    statistics,
    loading,
    loadSessions,
    loadAuditLogs,
    loadStatistics,
    cancelSession,
  } = useSecureInterviewSessions();

  const [statusFilter, setStatusFilter] = useState("all");
  const [dateRangeFilter, setDateRangeFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSession, setSelectedSession] = useState<any>(null);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showAuditDialog, setShowAuditDialog] = useState(false);

  const { toast } = useToast();

  const handleFilterChange = () => {
    loadSessions({
      status: statusFilter !== "all" ? statusFilter : undefined,
      dateRange: dateRangeFilter !== "all" ? dateRangeFilter : undefined,
      search: searchQuery || undefined,
    });
  };

  const handleViewDetails = (session: any) => {
    setSelectedSession(session);
    setShowDetailsDialog(true);
  };

  const handleViewAuditLog = async (session: any) => {
    setSelectedSession(session);
    const logs = await loadAuditLogs(session.id);
    setAuditLogs(logs);
    setShowAuditDialog(true);
  };

  const handleCancelSession = async (sessionId: string) => {
    if (confirm("Are you sure you want to cancel this interview session?")) {
      await cancelSession(sessionId);
      setShowDetailsDialog(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard",
      description: "Session token copied successfully",
    });
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; label: string }> = {
      pending_mfa: { variant: "outline", label: "Pending MFA" },
      mfa_verified: { variant: "secondary", label: "MFA Verified" },
      identity_verified: { variant: "secondary", label: "Identity Verified" },
      in_progress: { variant: "default", label: "In Progress" },
      completed: { variant: "default", label: "Completed" },
      expired: { variant: "secondary", label: "Expired" },
      cancelled: { variant: "destructive", label: "Cancelled" },
    };

    const config = variants[status] || { variant: "outline" as const, label: status };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const formatDuration = (seconds: number | null) => {
    if (!seconds) return "N/A";
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}m ${secs}s`;
  };

  return (
    <div className="space-y-6 p-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <SecureInterviewSessionCard
          title="Total Sessions"
          value={statistics.total_sessions}
          icon={Shield}
          description="All-time"
        />
        <SecureInterviewSessionCard
          title="Active"
          value={statistics.active_sessions}
          icon={Activity}
          description="Currently running"
        />
        <SecureInterviewSessionCard
          title="Completed"
          value={statistics.completed_sessions}
          icon={CheckCircle}
          description="Successfully finished"
        />
        <SecureInterviewSessionCard
          title="Success Rate"
          value={`${statistics.success_rate}%`}
          icon={TrendingUp}
          description="Completion rate"
        />
        <SecureInterviewSessionCard
          title="Avg Duration"
          value={formatDuration(statistics.avg_duration_seconds)}
          icon={Clock}
          description="Interview time"
        />
        <SecureInterviewSessionCard
          title="Failed MFA"
          value={statistics.failed_mfa}
          icon={AlertTriangle}
          description="Verification issues"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Input
          placeholder="Search by name, email, or job title..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="sm:w-96 min-h-[44px]"
        />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48 min-h-[44px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending_mfa">Pending MFA</SelectItem>
            <SelectItem value="mfa_verified">MFA Verified</SelectItem>
            <SelectItem value="identity_verified">Identity Verified</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="expired">Expired</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <Select value={dateRangeFilter} onValueChange={setDateRangeFilter}>
          <SelectTrigger className="w-full sm:w-48 min-h-[44px]">
            <SelectValue placeholder="Date Range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Time</SelectItem>
            <SelectItem value="today">Today</SelectItem>
            <SelectItem value="7days">Last 7 Days</SelectItem>
            <SelectItem value="30days">Last 30 Days</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={handleFilterChange} className="min-h-[44px]">Apply Filters</Button>
      </div>

      {/* Sessions Table */}
      <div className="border rounded-lg">
        <ScrollArea className="h-[600px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Session ID</TableHead>
                <TableHead>Candidate</TableHead>
                <TableHead>Job Title</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>MFA</TableHead>
                <TableHead>Identity</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8">
                    Loading sessions...
                  </TableCell>
                </TableRow>
              ) : sessions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                    No sessions found
                  </TableCell>
                </TableRow>
              ) : (
                sessions.map((session) => (
                  <TableRow key={session.id}>
                    <TableCell className="font-mono text-xs">
                      {session.id.substring(0, 8)}...
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="font-medium">{session.candidate_name}</div>
                        <div className="text-xs text-muted-foreground">
                          {session.candidate_email}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="font-medium">
                          {session.jobs?.title || "N/A"}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {session.jobs?.company || "N/A"}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(session.status)}</TableCell>
                    <TableCell>
                      {session.mfa_verified ? (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-muted-foreground" />
                      )}
                    </TableCell>
                    <TableCell>
                      {session.identity_verified ? (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-muted-foreground" />
                      )}
                    </TableCell>
                    <TableCell>{formatDuration(session.interview_duration_seconds)}</TableCell>
                    <TableCell className="text-xs">
                      {format(new Date(session.created_at), "MMM d, yyyy HH:mm")}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewDetails(session)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewAuditLog(session)}
                        >
                          <FileText className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </div>

      {/* Session Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Session Details</DialogTitle>
            <DialogDescription>
              Complete information about this secure interview session
            </DialogDescription>
          </DialogHeader>

          {selectedSession && (
            <div className="space-y-6">
              {/* Candidate Section */}
              <div>
                <h3 className="font-semibold mb-3">Candidate Information</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Name:</span>{" "}
                    <span className="font-medium">{selectedSession.candidate_name}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Email:</span>{" "}
                    <span className="font-medium">{selectedSession.candidate_email}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Phone:</span>{" "}
                    <span className="font-medium">{selectedSession.candidate_phone || "N/A"}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Application ID:</span>{" "}
                    <span className="font-mono text-xs">
                      {selectedSession.application_id?.substring(0, 8) || "N/A"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Job Information */}
              <div>
                <h3 className="font-semibold mb-3">Job Information</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Title:</span>{" "}
                    <span className="font-medium">{selectedSession.jobs?.title || "N/A"}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Company:</span>{" "}
                    <span className="font-medium">{selectedSession.jobs?.company || "N/A"}</span>
                  </div>
                </div>
              </div>

              {/* Security Details */}
              <div>
                <h3 className="font-semibold mb-3">Security Details</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Session Token:</span>
                    <div className="flex items-center gap-2">
                      <code className="text-xs bg-muted px-2 py-1 rounded">
                        {selectedSession.session_token.substring(0, 20)}...
                      </code>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(selectedSession.session_token)}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">IP Address:</span>{" "}
                    <span className="font-mono text-xs">{selectedSession.ip_address || "N/A"}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">User Agent:</span>{" "}
                    <span className="text-xs">{selectedSession.user_agent || "N/A"}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Device Fingerprint:</span>{" "}
                    <span className="font-mono text-xs">
                      {selectedSession.device_fingerprint || "N/A"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Status & Timeline */}
              <div>
                <h3 className="font-semibold mb-3">Status & Timeline</h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Current Status:</span>{" "}
                    {getStatusBadge(selectedSession.status)}
                  </div>
                  <div>
                    <span className="text-muted-foreground">MFA Verified:</span>{" "}
                    {selectedSession.mfa_verified ? (
                      <span className="text-green-600">
                        ✓ {selectedSession.mfa_verified_at && format(new Date(selectedSession.mfa_verified_at), "MMM d, yyyy HH:mm")}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">Not verified</span>
                    )}
                  </div>
                  <div>
                    <span className="text-muted-foreground">Identity Verified:</span>{" "}
                    {selectedSession.identity_verified ? (
                      <span className="text-green-600">
                        ✓ {selectedSession.identity_verified_at && format(new Date(selectedSession.identity_verified_at), "MMM d, yyyy HH:mm")}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">Not verified</span>
                    )}
                  </div>
                  <div>
                    <span className="text-muted-foreground">Interview Duration:</span>{" "}
                    <span className="font-medium">
                      {formatDuration(selectedSession.interview_duration_seconds)}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Created:</span>{" "}
                    {format(new Date(selectedSession.created_at), "MMM d, yyyy HH:mm:ss")}
                  </div>
                  <div>
                    <span className="text-muted-foreground">Expires:</span>{" "}
                    {format(new Date(selectedSession.expires_at), "MMM d, yyyy HH:mm:ss")}
                  </div>
                </div>
              </div>

              {/* Actions */}
              {selectedSession.status === "in_progress" && (
                <div className="flex justify-end gap-2">
                  <Button
                    variant="destructive"
                    onClick={() => handleCancelSession(selectedSession.id)}
                  >
                    Cancel Session
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Audit Log Dialog */}
      <Dialog open={showAuditDialog} onOpenChange={setShowAuditDialog}>
        <DialogContent className="max-w-3xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Audit Log</DialogTitle>
            <DialogDescription>
              Complete event timeline for session {selectedSession?.id.substring(0, 8)}
            </DialogDescription>
          </DialogHeader>
          <AuditLogViewer logs={auditLogs} />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SecureInterviewSessionsManager;
