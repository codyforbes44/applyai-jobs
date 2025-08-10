import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Integration, UserIntegration } from '@/types/integration';
import {
  Settings,
  Activity,
  TrendingUp,
  Calendar,
  CheckCircle,
  AlertTriangle,
  BarChart3,
  RefreshCw,
  Power,
  Clock
} from 'lucide-react';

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
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await onRefresh();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const activeIntegrations = userIntegrations.filter(ui => ui.is_active);
  const inactiveIntegrations = userIntegrations.filter(ui => !ui.is_active);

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

  const getHealthStatus = (userIntegration: UserIntegration) => {
    // Mock health status based on activity
    const daysSinceInstall = Math.floor((Date.now() - new Date(userIntegration.installed_at).getTime()) / (1000 * 60 * 60 * 24));
    return daysSinceInstall < 30 ? 'healthy' : 'warning';
  };

  if (userIntegrations.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="mx-auto w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-4">
          <Settings className="h-12 w-12 text-muted-foreground" />
        </div>
        <h3 className="text-xl font-semibold mb-2">No integrations installed</h3>
        <p className="text-muted-foreground mb-4">
          Get started by browsing the marketplace and installing your first integration.
        </p>
        <Button onClick={() => window.location.reload()}>
          Browse Marketplace
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span className="text-sm font-medium">Active</span>
            </div>
            <p className="text-2xl font-bold mt-1">{activeIntegrations.length}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Power className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium">Inactive</span>
            </div>
            <p className="text-2xl font-bold mt-1">{inactiveIntegrations.length}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-blue-500" />
              <span className="text-sm font-medium">This Month</span>
            </div>
            <p className="text-2xl font-bold mt-1">1.2k</p>
            <p className="text-xs text-muted-foreground">API calls</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Success Rate</span>
            </div>
            <p className="text-2xl font-bold mt-1">99.2%</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard */}
      <Tabs defaultValue="active" className="space-y-4">
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="active">Active ({activeIntegrations.length})</TabsTrigger>
            <TabsTrigger value="inactive">Inactive ({inactiveIntegrations.length})</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        <TabsContent value="active" className="space-y-4">
          {activeIntegrations.length === 0 ? (
            <Card className="text-center py-8">
              <CardContent>
                <Power className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold mb-2">No active integrations</h3>
                <p className="text-muted-foreground">Enable some integrations to see them here.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeIntegrations.map((userIntegration) => {
                const integration = userIntegration.integration;
                if (!integration) return null;
                
                const healthStatus = getHealthStatus(userIntegration);
                
                return (
                  <Card key={userIntegration.id} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="text-2xl">
                            {getProviderIcon(integration.provider_name)}
                          </div>
                          <div>
                            <CardTitle className="text-base">{integration.name}</CardTitle>
                            <p className="text-sm text-muted-foreground">{integration.provider_name}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="default">Active</Badge>
                          {healthStatus === 'healthy' ? (
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          ) : (
                            <AlertTriangle className="h-4 w-4 text-yellow-500" />
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Last sync</span>
                          <span>2 hours ago</span>
                        </div>
                        
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">API Usage</span>
                            <span>245/1000</span>
                          </div>
                          <Progress value={24.5} className="h-1" />
                        </div>
                        
                        <div className="flex items-center gap-2 pt-2">
                          <Button
                            size="sm"
                            onClick={() => onConfigure(integration, userIntegration)}
                            className="flex-1"
                          >
                            <Settings className="h-3 w-3 mr-1" />
                            Configure
                          </Button>
                          <Button size="sm" variant="outline">
                            <Activity className="h-3 w-3 mr-1" />
                            Logs
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="inactive" className="space-y-4">
          {inactiveIntegrations.length === 0 ? (
            <Card className="text-center py-8">
              <CardContent>
                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                <h3 className="font-semibold mb-2">All integrations are active</h3>
                <p className="text-muted-foreground">Great! All your installed integrations are currently active.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {inactiveIntegrations.map((userIntegration) => {
                const integration = userIntegration.integration;
                if (!integration) return null;
                
                return (
                  <Card key={userIntegration.id} className="hover:shadow-md transition-shadow opacity-75">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="text-2xl grayscale">
                            {getProviderIcon(integration.provider_name)}
                          </div>
                          <div>
                            <CardTitle className="text-base">{integration.name}</CardTitle>
                            <p className="text-sm text-muted-foreground">{integration.provider_name}</p>
                          </div>
                        </div>
                        <Badge variant="secondary">Inactive</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Installed</span>
                          <span>{new Date(userIntegration.installed_at).toLocaleDateString()}</span>
                        </div>
                        
                        <Button
                          size="sm"
                          onClick={() => onConfigure(integration, userIntegration)}
                          className="w-full"
                        >
                          <Settings className="h-3 w-3 mr-1" />
                          Configure & Enable
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  Usage Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {activeIntegrations.slice(0, 3).map((userIntegration, index) => {
                    const integration = userIntegration.integration;
                    if (!integration) return null;
                    
                    const usage = [850, 650, 450][index];
                    const maxUsage = 1000;
                    
                    return (
                      <div key={userIntegration.id} className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium">{integration.name}</span>
                          <span className="text-muted-foreground">{usage}/1000</span>
                        </div>
                        <Progress value={(usage / maxUsage) * 100} className="h-2" />
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { action: 'Sync completed', integration: 'Google Calendar', time: '2 hours ago' },
                    { action: 'Data imported', integration: 'LinkedIn', time: '4 hours ago' },
                    { action: 'Configuration updated', integration: 'Slack', time: '1 day ago' },
                  ].map((activity, index) => (
                    <div key={index} className="flex items-center gap-3 text-sm">
                      <div className="w-2 h-2 bg-primary rounded-full"></div>
                      <div className="flex-1">
                        <p className="font-medium">{activity.action}</p>
                        <p className="text-muted-foreground">{activity.integration}</p>
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>{activity.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
