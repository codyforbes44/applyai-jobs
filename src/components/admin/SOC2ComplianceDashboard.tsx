import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Shield, CheckCircle2, AlertTriangle, Clock, FileText, Download, RefreshCw } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface ComplianceStatus {
  total_controls: number;
  implemented_controls: number;
  in_progress_controls: number;
  not_implemented_controls: number;
  compliance_percentage: number;
  last_audit_date: string | null;
  critical_findings: number;
}

interface SOC2Control {
  id: string;
  control_id: string;
  control_name: string;
  category: string;
  description: string;
  implementation_status: string;
  last_verified_at: string | null;
  automated_check: boolean;
}

interface AuditEvent {
  id: string;
  event_type: string;
  control_id: string | null;
  action: string;
  status: string;
  details: any;
  created_at: string;
}

export default function SOC2ComplianceDashboard() {
  const [complianceStatus, setComplianceStatus] = useState<ComplianceStatus | null>(null);
  const [controls, setControls] = useState<SOC2Control[]>([]);
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const { toast } = useToast();

  useEffect(() => {
    loadComplianceData();
  }, []);

  const loadComplianceData = async () => {
    try {
      setLoading(true);

      // Get compliance status
      const { data: statusData, error: statusError } = await supabase
        .rpc('get_soc2_compliance_status');

      if (statusError) throw statusError;
      if (statusData && statusData.length > 0) {
        setComplianceStatus(statusData[0]);
      }

      // Get all controls
      const { data: controlsData, error: controlsError } = await supabase
        .from('soc2_controls')
        .select('*')
        .order('control_id');

      if (controlsError) throw controlsError;
      setControls(controlsData || []);

      // Get recent audit events
      const { data: eventsData, error: eventsError } = await supabase
        .from('soc2_audit_events')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (eventsError) throw eventsError;
      setAuditEvents(eventsData || []);

    } catch (error: any) {
      console.error('Error loading compliance data:', error);
      toast({
        title: "Error",
        description: "Failed to load compliance data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const generateComplianceReport = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('soc2-compliance-report', {
        body: { 
          reportType: 'on-demand',
          includeEvidence: true 
        }
      });

      if (error) throw error;

      toast({
        title: "Report Generated",
        description: "SOC2 compliance report has been generated successfully"
      });

      loadComplianceData();
    } catch (error: any) {
      console.error('Error generating report:', error);
      toast({
        title: "Error",
        description: "Failed to generate compliance report",
        variant: "destructive"
      });
    }
  };

  const runAccessReview = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('soc2-access-review');

      if (error) throw error;

      toast({
        title: "Access Review Complete",
        description: `Reviewed ${data.usersReviewed} users and ${data.rolesReviewed} roles`
      });

      loadComplianceData();
    } catch (error: any) {
      console.error('Error running access review:', error);
      toast({
        title: "Error",
        description: "Failed to run access review",
        variant: "destructive"
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      implemented: { variant: "default", icon: CheckCircle2, label: "Implemented" },
      verified: { variant: "default", icon: CheckCircle2, label: "Verified" },
      in_progress: { variant: "secondary", icon: Clock, label: "In Progress" },
      not_implemented: { variant: "destructive", icon: AlertTriangle, label: "Not Implemented" }
    };

    const config = variants[status] || variants.not_implemented;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant}>
        <Icon className="h-3 w-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      Security: "text-red-600 dark:text-red-400",
      Availability: "text-blue-600 dark:text-blue-400",
      "Processing Integrity": "text-green-600 dark:text-green-400",
      Confidentiality: "text-purple-600 dark:text-purple-400",
      Privacy: "text-orange-600 dark:text-orange-400"
    };
    return colors[category] || "text-gray-600 dark:text-gray-400";
  };

  const categories = ["all", ...Array.from(new Set(controls.map(c => c.category)))];
  const filteredControls = selectedCategory === "all" 
    ? controls 
    : controls.filter(c => c.category === selectedCategory);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-6 w-6" />
            SOC2 Compliance Dashboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="h-8 w-8 animate-spin text-primary" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold flex items-center gap-2">
            <Shield className="h-8 w-8 text-primary" />
            SOC2 Compliance
          </h2>
          <p className="text-muted-foreground mt-1">
            Security and Organizational Control compliance monitoring
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={runAccessReview} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Access Review
          </Button>
          <Button onClick={generateComplianceReport}>
            <FileText className="h-4 w-4 mr-2" />
            Generate Report
          </Button>
        </div>
      </div>

      {/* Compliance Overview */}
      {complianceStatus && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{complianceStatus.compliance_percentage}%</div>
              <Progress value={complianceStatus.compliance_percentage} className="mt-2" />
              <p className="text-xs text-muted-foreground mt-2">
                {complianceStatus.implemented_controls} of {complianceStatus.total_controls} controls
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Implemented</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                {complianceStatus.implemented_controls}
              </div>
              <p className="text-xs text-muted-foreground mt-2">Fully operational controls</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                {complianceStatus.in_progress_controls}
              </div>
              <p className="text-xs text-muted-foreground mt-2">Controls being implemented</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Critical Findings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-600 dark:text-red-400">
                {complianceStatus.critical_findings}
              </div>
              <p className="text-xs text-muted-foreground mt-2">Last 30 days</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Alerts */}
      {complianceStatus && complianceStatus.critical_findings > 0 && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {complianceStatus.critical_findings} critical compliance findings require immediate attention.
            Review the audit events tab for details.
          </AlertDescription>
        </Alert>
      )}

      {/* Tabs */}
      <Tabs defaultValue="controls" className="space-y-4">
        <TabsList>
          <TabsTrigger value="controls">Controls</TabsTrigger>
          <TabsTrigger value="audit">Audit Events</TabsTrigger>
          <TabsTrigger value="evidence">Evidence</TabsTrigger>
        </TabsList>

        {/* Controls Tab */}
        <TabsContent value="controls" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>SOC2 Controls</CardTitle>
                  <CardDescription>
                    Security and compliance control implementation status
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  {categories.map(cat => (
                    <Button
                      key={cat}
                      variant={selectedCategory === cat ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedCategory(cat)}
                    >
                      {cat === "all" ? "All" : cat}
                    </Button>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredControls.map(control => (
                  <div key={control.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline">{control.control_id}</Badge>
                          <span className={`font-semibold ${getCategoryColor(control.category)}`}>
                            {control.category}
                          </span>
                        </div>
                        <h4 className="font-medium">{control.control_name}</h4>
                        <p className="text-sm text-muted-foreground mt-1">
                          {control.description}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        {getStatusBadge(control.implementation_status)}
                        {control.automated_check && (
                          <Badge variant="secondary" className="text-xs">
                            Automated
                          </Badge>
                        )}
                      </div>
                    </div>
                    {control.last_verified_at && (
                      <p className="text-xs text-muted-foreground mt-2">
                        Last verified: {new Date(control.last_verified_at).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Audit Events Tab */}
        <TabsContent value="audit" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Audit Events</CardTitle>
              <CardDescription>
                Compliance-related activities and findings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {auditEvents.map(event => (
                  <div key={event.id} className="border rounded-lg p-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <Badge variant={
                            event.status === 'success' ? 'default' :
                            event.status === 'warning' ? 'secondary' : 'destructive'
                          }>
                            {event.status}
                          </Badge>
                          <span className="font-medium">{event.event_type}</span>
                          {event.control_id && (
                            <Badge variant="outline">{event.control_id}</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          Action: {event.action}
                        </p>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {new Date(event.created_at).toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Evidence Tab */}
        <TabsContent value="evidence" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Compliance Evidence</CardTitle>
              <CardDescription>
                Documentation and evidence for audit purposes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Alert>
                  <FileText className="h-4 w-4" />
                  <AlertDescription>
                    Automated evidence collection is active. All relevant security events,
                    access logs, and control verifications are being tracked.
                  </AlertDescription>
                </Alert>

                <div className="grid gap-4 md:grid-cols-2">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Access Logs</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs text-muted-foreground">
                        Complete audit trail of all system access and authentication events
                      </p>
                      <Button variant="outline" size="sm" className="mt-2">
                        <Download className="h-3 w-3 mr-2" />
                        Export Logs
                      </Button>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Security Events</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs text-muted-foreground">
                        Security incidents, rate limit violations, and anomaly detection
                      </p>
                      <Button variant="outline" size="sm" className="mt-2">
                        <Download className="h-3 w-3 mr-2" />
                        Export Events
                      </Button>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Role Changes</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs text-muted-foreground">
                        User role modifications and authorization updates
                      </p>
                      <Button variant="outline" size="sm" className="mt-2">
                        <Download className="h-3 w-3 mr-2" />
                        Export Changes
                      </Button>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Data Access</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs text-muted-foreground">
                        Sensitive data access tracking and PII handling logs
                      </p>
                      <Button variant="outline" size="sm" className="mt-2">
                        <Download className="h-3 w-3 mr-2" />
                        Export Records
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
