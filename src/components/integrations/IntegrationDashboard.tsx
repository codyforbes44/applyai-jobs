import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  Activity,
  Settings,
  AlertTriangle,
  CheckCircle,
  Clock,
  BarChart3,
  Zap,
  Shield
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface Integration {
  id: string;
  name: string;
  provider_name: string;
  category: string;
}

interface UserIntegration {
  id: string;
  integration_id: string;
  config: any;
  is_active: boolean;
  installed_at: string;
  integration?: Integration;
}

interface IntegrationDashboardProps {
  userIntegrations: UserIntegration[];
  onConfigure: (integration: Integration, userIntegration: UserIntegration) => void;
  onRefresh: () => void;
}

export default function IntegrationDashboard({
  userIntegrations,
  onConfigure,
  onRefresh
}: IntegrationDashboardProps) {
  const [activityLogs, setActivityLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  const activeIntegrations = userIntegrations.filter(ui => ui.is_active);
  const inactiveIntegrations = userIntegrations.filter(ui => !ui.is_active);

  const getStatusIcon = (isActive: boolean) => {
    return isActive ? (
      <CheckCircle className="h-4 w-4 text-green-500" />
    ) : (
      <AlertTriangle className="h-4 w-4 text-yellow-500" />
    );
  };

  const getProviderIcon = (providerName: string) => {
    const icons: { [key: string]: string } = {
      'Slack': '💬',
      'Google': '🔍',
      'Microsoft': '🖥️',
      'LinkedIn': '💼',
      'Zoom': '📹',
    };
    return icons[providerName] || '🔧';
  };

  const categoryStats = userIntegrations.reduce((acc, ui) => {
    const category = ui.integration?.category || 'Unknown';
    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Mock activity data
  const mockActivities = [
    {
      id: '1',
      integration: 'Slack Notifications',
      action: 'Sent notification',
      status: 'success',
      timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      details: 'Interview scheduled notification sent'
    },
    {
      id: '2',
      integration: 'Google Calendar',
      action: 'Created event',
      status: 'success',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      details: 'Interview slot created for candidate'
    },
    {
      id: '3',
      integration: 'Zoom Meetings',
      action: 'Created meeting',
      status: 'failed',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
      details: 'Failed to create meeting room'
    },
    {
      id: '4',
      integration: 'LinkedIn Integration',
      action: 'Imported profile',
      status: 'success',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
      details: 'Candidate profile imported successfully'
    }
  ];

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'Sent notification':
        return <Zap className="h-4 w-4 text-blue-500" />;
      case 'Created event':
        return <Clock className="h-4 w-4 text-green-500" />;
      case 'Created meeting':
        return <Activity className="h-4 w-4 text-purple-500" />;
      case 'Imported profile':
        return <Shield className="h-4 w-4 text-orange-500" />;
      default:
        return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
        return <Badge variant="secondary" className="text-green-700 bg-green-100">Success</Badge>;
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>;
      case 'pending':
        return <Badge variant="outline">Pending</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Integrations</p>
                <p className="text-2xl font-bold">{userIntegrations.length}</p>
              </div>
              <Activity className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-green-600">{activeIntegrations.length}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Inactive</p>
                <p className="text-2xl font-bold text-yellow-600">{inactiveIntegrations.length}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Categories</p>
                <p className="text-2xl font-bold">{Object.keys(categoryStats).length}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="activity">Activity Log</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Installed Integrations</CardTitle>
            </CardHeader>
            <CardContent>
              {userIntegrations.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No integrations installed yet. Browse the marketplace to get started!
                </p>
              ) : (
                <div className="space-y-3">
                  {userIntegrations.map((userIntegration) => (
                    <div
                      key={userIntegration.id}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div className="text-xl">
                          {getProviderIcon(userIntegration.integration?.provider_name || 'Unknown')}
                        </div>
                        <div>
                          <h4 className="font-medium">{userIntegration.integration?.name || 'Unknown Integration'}</h4>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(userIntegration.is_active)}
                            <span className="text-sm text-muted-foreground">
                              {userIntegration.is_active ? 'Active' : 'Inactive'}
                            </span>
                            <Badge variant="outline" className="text-xs">
                              {userIntegration.integration?.category || 'Unknown'}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => userIntegration.integration && onConfigure(userIntegration.integration, userIntegration)}
                      >
                        <Settings className="h-4 w-4 mr-1" />
                        Configure
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Integration</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockActivities.map((activity) => (
                    <TableRow key={activity.id}>
                      <TableCell className="flex items-center gap-2">
                        {getActionIcon(activity.action)}
                        {activity.integration}
                      </TableCell>
                      <TableCell>{activity.action}</TableCell>
                      <TableCell>{getStatusBadge(activity.status)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(activity.timestamp).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-sm">{activity.details}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Integration Usage</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(categoryStats).map(([category, count]) => (
                  <div key={category} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>{category}</span>
                      <span>{count} integration{count !== 1 ? 's' : ''}</span>
                    </div>
                    <Progress 
                      value={(count / userIntegrations.length) * 100} 
                      className="h-2"
                    />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Success Rate</span>
                  <span className="font-bold text-green-600">94.2%</span>
                </div>
                <Progress value={94.2} className="h-2" />

                <div className="flex justify-between items-center">
                  <span className="text-sm">Average Response Time</span>
                  <span className="font-bold">1.2s</span>
                </div>
                <Progress value={75} className="h-2" />

                <div className="flex justify-between items-center">
                  <span className="text-sm">Uptime</span>
                  <span className="font-bold text-green-600">99.8%</span>
                </div>
                <Progress value={99.8} className="h-2" />
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}