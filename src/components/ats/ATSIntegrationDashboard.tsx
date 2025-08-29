
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ResponsiveContainer, ResponsiveGrid, ResponsiveStack } from '@/components/ui/responsive';
import { useATSIntegration, ATS_PROVIDERS } from '@/hooks/useATSIntegration';
import { useCompanyProfile } from '@/hooks/useCompanyProfile';
import { Plus, Settings, RotateCw, Trash2, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import { ATSSetupModal } from './ATSSetupModal';

export function ATSIntegrationDashboard() {
  const { profile } = useCompanyProfile();
  const { integrations, loading, syncing, syncIntegration, deleteIntegration } = useATSIntegration(profile?.id);
  const [showSetup, setShowSetup] = useState(false);
  const [editingIntegration, setEditingIntegration] = useState<string | null>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'default';
      case 'syncing': return 'secondary';
      case 'error': return 'destructive';
      default: return 'outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return CheckCircle;
      case 'syncing': return Clock;
      case 'error': return AlertCircle;
      default: return Clock;
    }
  };

  if (loading) {
    return (
      <ResponsiveContainer>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      </ResponsiveContainer>
    );
  }

  return (
    <ResponsiveContainer maxWidth="xl" padding="lg">
      <ResponsiveStack direction={{ xs: 'col' }} gap="lg">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">ATS Integrations</h1>
            <p className="text-muted-foreground">Connect your Applicant Tracking System</p>
          </div>
          <Button onClick={() => setShowSetup(true)} className="w-full sm:w-auto">
            <Plus className="h-4 w-4 mr-2" />
            Add Integration
          </Button>
        </div>

        {integrations.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <div className="mx-auto w-12 h-12 bg-muted rounded-lg flex items-center justify-center mb-4">
                <Settings className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No ATS Integrations</h3>
              <p className="text-muted-foreground mb-4">
                Connect your ATS to automatically sync jobs and candidates
              </p>
              <Button onClick={() => setShowSetup(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Integration
              </Button>
            </CardContent>
          </Card>
        ) : (
          <ResponsiveGrid cols={{ xs: 1, md: 2, lg: 3 }} gap="md">
            {integrations.map((integration) => {
              const provider = ATS_PROVIDERS.find(p => p.id === integration.ats_provider);
              const StatusIcon = getStatusIcon(integration.sync_status);
              
              return (
                <Card key={integration.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{provider?.name || integration.ats_provider}</CardTitle>
                        <CardDescription>{provider?.description}</CardDescription>
                      </div>
                      <Badge variant={getStatusColor(integration.sync_status)} className="flex items-center gap-1">
                        <StatusIcon className="h-3 w-3" />
                        {integration.sync_status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="font-medium">Last Sync</p>
                        <p className="text-muted-foreground">
                          {integration.last_sync 
                            ? new Date(integration.last_sync).toLocaleDateString()
                            : 'Never'
                          }
                        </p>
                      </div>
                      <div>
                        <p className="font-medium">Frequency</p>
                        <p className="text-muted-foreground">
                          {Math.floor(integration.sync_frequency / 3600)}h
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => syncIntegration(integration.id)}
                        disabled={syncing === integration.id}
                        className="flex-1"
                      >
                        <RotateCw className={`h-4 w-4 mr-2 ${syncing === integration.id ? 'animate-spin' : ''}`} />
                        Sync
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditingIntegration(integration.id)}
                      >
                        <Settings className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteIntegration(integration.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </ResponsiveGrid>
        )}

        {showSetup && (
          <ATSSetupModal
            isOpen={showSetup}
            onClose={() => setShowSetup(false)}
            companyId={profile?.id}
          />
        )}
      </ResponsiveStack>
    </ResponsiveContainer>
  );
}
