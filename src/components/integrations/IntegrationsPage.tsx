import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/Layout';
import IntegrationsHeader from './IntegrationsHeader';
import IntegrationsMarketplace from './IntegrationsMarketplace';
import IntegrationDetailsModal from './IntegrationDetailsModal';
import IntegrationConfigModal from './IntegrationConfigModal';
import IntegrationDashboard from './IntegrationDashboard';
import { Integration, UserIntegration } from '@/types/integration';
import { ResponsiveContainer, ResponsiveGrid } from '@/components/ui/responsive';
import { Skeleton } from '@/components/ui/skeleton';

export default function IntegrationsPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [userIntegrations, setUserIntegrations] = useState<UserIntegration[]>([]);
  const [installing, setInstalling] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'marketplace' | 'dashboard'>('marketplace');
  const [sortBy, setSortBy] = useState<'popular' | 'name' | 'rating' | 'newest'>('popular');
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [configModalOpen, setConfigModalOpen] = useState(false);
  const [configIntegration, setConfigIntegration] = useState<{
    integration: Integration;
    userIntegration: UserIntegration | null;
  } | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
      return;
    }

    if (user) {
      loadData();
    }
    // navigate is stable from react-router-dom, doesn't need to be in deps
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading]);

  const loadData = async () => {
    try {
      // Check if user is authenticated
      const { data: { session } } = await supabase.auth.getSession();
      
      let integrationsData;

      if (session?.user) {
        // Authenticated users get full integration data
        let integrationsQuery = supabase
          .from('integrations')
          .select('*');

        // Apply sorting
        switch (sortBy) {
          case 'name':
            integrationsQuery = integrationsQuery.order('name');
            break;
          case 'rating':
            integrationsQuery = integrationsQuery.order('rating', { ascending: false, nullsFirst: false });
            break;
          case 'newest':
            integrationsQuery = integrationsQuery.order('created_at', { ascending: false });
            break;
          default: // popular
            integrationsQuery = integrationsQuery
              .order('is_featured', { ascending: false })
              .order('install_count', { ascending: false });
        }

        const { data, error: integrationsError } = await integrationsQuery;
        if (integrationsError) throw integrationsError;
        integrationsData = data;
      } else {
        // Unauthenticated users get limited showcase data
        const { data, error: integrationsError } = await supabase.rpc('get_public_integration_showcase', {
          p_limit: 6
        });
        if (integrationsError) throw integrationsError;
        
        // Transform showcase data to match expected structure
        integrationsData = (data || []).map((item: any) => ({
          ...item,
          description: 'Sign in to view full integration details',
          pricing_model: 'Sign in to view pricing',
          rating: null,
          install_count: null,
          config_schema: null
        }));
      }

      setIntegrations(integrationsData || []);

      // Load user integrations if authenticated
      if (user) {
        const { data: userIntegrationsData, error: userIntegrationsError } = await supabase
          .from('user_integrations')
          .select('*')
          .eq('user_id', user.id);

        if (userIntegrationsError) throw userIntegrationsError;

        // Add integration details manually
        const enrichedUserIntegrations = (userIntegrationsData || []).map(ui => ({
          ...ui,
          integration: integrationsData?.find(i => i.id === ui.integration_id)
        }));

        setUserIntegrations(enrichedUserIntegrations);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: "Error",
        description: "Failed to load integrations",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const installIntegration = async (integration: Integration) => {
    if (!user) {
      navigate('/auth');
      return;
    }

    setInstalling(integration.id);
    try {
      const { error } = await supabase
        .from('user_integrations')
        .upsert([
          {
            user_id: user.id,
            integration_id: integration.id,
            config: {},
            is_active: true,
          }
        ]);

      if (error) throw error;

      // Update install count
      const { error: updateError } = await supabase
        .from('integrations')
        .update({ install_count: integration.install_count + 1 })
        .eq('id', integration.id);

      if (updateError) console.error('Error updating install count:', updateError);

      toast({
        title: "Success",
        description: `${integration.name} has been installed successfully!`,
      });

      await loadData();
    } catch (error) {
      console.error('Error installing integration:', error);
      toast({
        title: "Error",
        description: "Failed to install integration",
        variant: "destructive",
      });
    } finally {
      setInstalling(null);
    }
  };

  const isInstalled = (integrationId: string) => {
    return userIntegrations.some(ui => ui.integration_id === integrationId && ui.is_active);
  };

  const handleViewDetails = (integration: Integration) => {
    setSelectedIntegration(integration);
    setDetailsModalOpen(true);
  };

  const handleConfigure = (integration: Integration, userIntegration?: UserIntegration) => {
    setConfigIntegration({
      integration,
      userIntegration: userIntegration || null
    });
    setConfigModalOpen(true);
  };

  const handleInstallFromModal = (integration: Integration) => {
    setDetailsModalOpen(false);
    installIntegration(integration);
  };

  const handleConfigUpdate = () => {
    setConfigModalOpen(false);
    loadData();
  };

  const handleSortChange = (value: 'popular' | 'name' | 'rating' | 'newest') => {
    setSortBy(value);
    loadData();
  };

  if (authLoading || loading) {
    return (
      <Layout>
        <ResponsiveContainer maxWidth="xl" padding="md" className="py-6 sm:py-8">
          <div className="space-y-6">
            <Skeleton className="h-10 w-1/3" />
            <Skeleton className="h-4 w-1/2" />
            <ResponsiveGrid cols={{ mobile: 1, tabletPortrait: 2, desktop: 3 }} gap="md">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} className="h-48 w-full rounded-lg" />
              ))}
            </ResponsiveGrid>
          </div>
        </ResponsiveContainer>
      </Layout>
    );
  }

  return (
    <Layout>
      <ResponsiveContainer maxWidth="xl" padding="md" className="py-6 sm:py-8">
        <IntegrationsHeader
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        {viewMode === 'dashboard' ? (
          <IntegrationDashboard
            userIntegrations={userIntegrations}
            onConfigure={(integration, userIntegration) => handleConfigure(integration, userIntegration)}
            onRefresh={loadData}
          />
        ) : (
          <IntegrationsMarketplace
            integrations={integrations}
            isInstalled={isInstalled}
            installing={installing}
            sortBy={sortBy}
            onInstall={installIntegration}
            onViewDetails={handleViewDetails}
            onConfigure={handleConfigure}
            onSortChange={handleSortChange}
            userIntegrations={userIntegrations}
          />
        )}

        {/* Modals */}
        <IntegrationDetailsModal
          integration={selectedIntegration}
          isOpen={detailsModalOpen}
          onClose={() => setDetailsModalOpen(false)}
          onInstall={handleInstallFromModal}
          isInstalled={selectedIntegration ? isInstalled(selectedIntegration.id) : false}
          isInstalling={installing === selectedIntegration?.id}
        />

        <IntegrationConfigModal
          integration={configIntegration?.integration || null}
          userIntegration={configIntegration?.userIntegration || null}
          isOpen={configModalOpen}
          onClose={() => setConfigModalOpen(false)}
          onUpdate={handleConfigUpdate}
          userId={user?.id || ''}
        />
      </ResponsiveContainer>
    </Layout>
  );
}