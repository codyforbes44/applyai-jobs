import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Building2, RefreshCw, Settings, AlertCircle } from 'lucide-react';

interface ATSIntegration {
  id: string;
  company_id: string;
  ats_provider: string;
  sync_status: string;
  last_sync: string | null;
  sync_frequency: number;
  company_profiles?: {
    company_name: string;
  };
}

export function ATSIntegrationsManager() {
  const { toast } = useToast();
  const [integrations, setIntegrations] = useState<ATSIntegration[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState<string | null>(null);

  useEffect(() => {
    loadIntegrations();
  }, []);

  const loadIntegrations = async () => {
    try {
      const { data, error } = await supabase
        .from('ats_integrations')
        .select('*, company_profiles(company_name)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setIntegrations(data || []);
    } catch (error) {
      console.error('Error loading ATS integrations:', error);
      toast({
        title: 'Error',
        description: 'Failed to load ATS integrations',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async (integrationId: string) => {
    setSyncing(integrationId);
    try {
      const { error } = await supabase.functions.invoke('sync-ats-data', {
        body: { integration_id: integrationId }
      });

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'ATS sync initiated successfully',
      });

      await loadIntegrations();
    } catch (error) {
      console.error('Error syncing ATS:', error);
      toast({
        title: 'Error',
        description: 'Failed to sync ATS data',
        variant: 'destructive',
      });
    } finally {
      setSyncing(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'bg-green-500/10 text-green-600 border-green-500/20';
      case 'syncing': return 'bg-blue-500/10 text-blue-600 border-blue-500/20';
      case 'failed': return 'bg-red-500/10 text-red-600 border-red-500/20';
      default: return 'bg-muted text-muted-foreground border-border';
    }
  };

  if (loading) {
    return <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">ATS Integrations</h2>
        <p className="text-muted-foreground">Manage Applicant Tracking System connections</p>
      </div>

      {integrations.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Building2 className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">No ATS integrations configured</p>
            <Button>Configure ATS Integration</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {integrations.map((integration) => (
            <Card key={integration.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Building2 className="h-5 w-5" />
                      {(integration.company_profiles as any)?.company_name || 'Unknown Company'}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      Provider: {integration.ats_provider}
                    </p>
                  </div>
                  <Badge className={getStatusColor(integration.sync_status)}>
                    {integration.sync_status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Sync Frequency</p>
                    <p className="font-medium">{integration.sync_frequency}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Last Sync</p>
                    <p className="font-medium">
                      {integration.last_sync 
                        ? new Date(integration.last_sync).toLocaleDateString()
                        : 'Never'}
                    </p>
                  </div>
                </div>

                {integration.sync_status === 'failed' && (
                  <div className="flex items-start gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                    <AlertCircle className="h-4 w-4 text-destructive mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium text-destructive">Sync Failed</p>
                      <p className="text-muted-foreground">Check credentials and try again</p>
                    </div>
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleSync(integration.id)}
                    disabled={syncing === integration.id}
                  >
                    <RefreshCw className={`h-3 w-3 mr-1 ${syncing === integration.id ? 'animate-spin' : ''}`} />
                    Sync Now
                  </Button>
                  <Button variant="outline" size="sm">
                    <Settings className="h-3 w-3 mr-1" />
                    Configure
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
