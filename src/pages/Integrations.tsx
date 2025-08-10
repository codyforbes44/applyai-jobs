import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/Layout';
import IntegrationDetailsModal from '@/components/integrations/IntegrationDetailsModal';
import IntegrationConfigModal from '@/components/integrations/IntegrationConfigModal';
import IntegrationDashboard from '@/components/integrations/IntegrationDashboard';
import { 
  Puzzle, 
  Search, 
  Star, 
  Download, 
  Settings, 
  Check, 
  Filter,
  Grid3X3,
  List,
  Info,
  Zap,
  TrendingUp
} from 'lucide-react';

interface Integration {
  id: string;
  name: string;
  description: string | null;
  category: string;
  icon_url: string | null;
  provider_name: string;
  config_schema: any;
  is_featured: boolean;
  pricing_model: string | null;
  rating: number | null;
  install_count: number;
  created_at: string;
  updated_at: string;
}

interface UserIntegration {
  id: string;
  integration_id: string;
  config: any;
  is_active: boolean;
  installed_at: string;
  integration?: Integration;
}

export default function Integrations() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [userIntegrations, setUserIntegrations] = useState<UserIntegration[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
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
  }, [user, authLoading, navigate]);

  const loadData = async () => {
    try {
      // Load integrations with proper sorting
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

      const { data: integrationsData, error: integrationsError } = await integrationsQuery;

      if (integrationsError) throw integrationsError;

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

  const filteredIntegrations = integrations.filter(integration => {
    const matchesSearch = integration.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         integration.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         integration.provider_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = categoryFilter === 'all' || integration.category === categoryFilter;
    
    return matchesSearch && matchesCategory;
  });

  const categories = Array.from(new Set(integrations.map(i => i.category)));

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

  const getPricingBadgeVariant = (pricing: string | null) => {
    switch (pricing) {
      case 'Free': return 'secondary';
      case 'Freemium': return 'outline';
      case 'Premium': return 'default';
      default: return 'outline';
    }
  };

  if (authLoading || loading) {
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

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Puzzle className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground">Integration Hub</h1>
                <p className="text-muted-foreground">Extend your recruitment workflow with powerful integrations</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === 'marketplace' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('marketplace')}
              >
                <Grid3X3 className="h-4 w-4 mr-2" />
                Marketplace
              </Button>
              <Button
                variant={viewMode === 'dashboard' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('dashboard')}
              >
                <List className="h-4 w-4 mr-2" />
                My Integrations
              </Button>
            </div>
          </div>

          {viewMode === 'marketplace' && (
            <div className="flex flex-col lg:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search integrations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full lg:w-48">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map(category => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={(value: 'popular' | 'name' | 'rating' | 'newest') => {
                setSortBy(value);
                loadData();
              }}>
                <SelectTrigger className="w-full lg:w-48">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popular">Most Popular</SelectItem>
                  <SelectItem value="rating">Highest Rated</SelectItem>
                  <SelectItem value="name">Name A-Z</SelectItem>
                  <SelectItem value="newest">Newest</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        {viewMode === 'dashboard' ? (
          <IntegrationDashboard
            userIntegrations={userIntegrations}
            onConfigure={(integration, userIntegration) => handleConfigure(integration, userIntegration)}
            onRefresh={loadData}
          />
        ) : (
          <Tabs defaultValue="featured" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="featured" className="flex items-center gap-2">
                <Star className="h-4 w-4" />
                Featured
              </TabsTrigger>
              <TabsTrigger value="all" className="flex items-center gap-2">
                <Puzzle className="h-4 w-4" />
                All Integrations ({filteredIntegrations.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="featured" className="space-y-6">
              {integrations.some(i => i.is_featured) ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {integrations
                    .filter(i => i.is_featured)
                    .map((integration) => (
                      <Card key={integration.id} className="border-primary/20 hover:shadow-lg transition-all">
                        <CardHeader className="pb-3">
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
                              {integration.is_featured && (
                                <Badge variant="secondary" className="text-xs">
                                  <Star className="h-3 w-3 mr-1 fill-yellow-400 text-yellow-400" />
                                  Featured
                                </Badge>
                              )}
                              {isInstalled(integration.id) && (
                                <Badge variant="default" className="flex items-center gap-1">
                                  <Check className="h-3 w-3" />
                                  Installed
                                </Badge>
                              )}
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                            {integration.description}
                          </p>
                          
                          <div className="flex items-center gap-2 mb-4">
                            <Badge variant={getPricingBadgeVariant(integration.pricing_model)}>
                              {integration.pricing_model}
                            </Badge>
                            {integration.rating && (
                              <div className="flex items-center gap-1 text-sm">
                                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                {integration.rating}
                              </div>
                            )}
                            <span className="text-xs text-muted-foreground">
                              {integration.install_count.toLocaleString()} installs
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleViewDetails(integration)}
                              className="flex-1"
                            >
                              <Info className="h-3 w-3 mr-1" />
                              Details
                            </Button>
                            
                            {isInstalled(integration.id) ? (
                              <Button
                                size="sm"
                                onClick={() => {
                                  const userIntegration = userIntegrations.find(ui => ui.integration_id === integration.id);
                                  handleConfigure(integration, userIntegration);
                                }}
                                className="flex-1"
                              >
                                <Settings className="h-3 w-3 mr-1" />
                                Configure
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                onClick={() => installIntegration(integration)}
                                disabled={installing === integration.id}
                                className="flex-1"
                              >
                                {installing === integration.id ? (
                                  'Installing...'
                                ) : (
                                  <>
                                    <Download className="h-3 w-3 mr-1" />
                                    Install
                                  </>
                                )}
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </div>
              ) : (
                <Card className="text-center py-16">
                  <CardContent>
                    <Star className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">No featured integrations</h3>
                    <p className="text-muted-foreground">
                      Check back soon for featured integrations.
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="all" className="space-y-6">
              {filteredIntegrations.length === 0 ? (
                <Card className="text-center py-16">
                  <CardContent>
                    <Puzzle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">No integrations found</h3>
                    <p className="text-muted-foreground">
                      Try adjusting your search terms or category filter.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredIntegrations.map((integration) => (
                    <Card key={integration.id} className="hover:shadow-md transition-shadow">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="text-2xl">
                              {getProviderIcon(integration.provider_name)}
                            </div>
                            <div>
                              <CardTitle className="text-lg">{integration.name}</CardTitle>
                              <p className="text-sm text-muted-foreground">{integration.provider_name}</p>
                            </div>
                          </div>
                          {isInstalled(integration.id) && (
                            <Badge variant="default" className="flex items-center gap-1">
                              <Check className="h-3 w-3" />
                              Installed
                            </Badge>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                          {integration.description}
                        </p>
                        
                        <div className="flex items-center gap-2 mb-4">
                          <Badge variant="outline">{integration.category}</Badge>
                          <Badge variant={getPricingBadgeVariant(integration.pricing_model)}>
                            {integration.pricing_model}
                          </Badge>
                        </div>

                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            {integration.rating && (
                              <div className="flex items-center gap-1">
                                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                {integration.rating}
                              </div>
                            )}
                            <span>{integration.install_count.toLocaleString()} installs</span>
                          </div>
                          
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleViewDetails(integration)}
                          >
                            <Info className="h-3 w-3 mr-1" />
                            Details
                          </Button>
                        </div>
                        
                        {isInstalled(integration.id) ? (
                          <Button
                            className="w-full"
                            size="sm"
                            onClick={() => {
                              const userIntegration = userIntegrations.find(ui => ui.integration_id === integration.id);
                              handleConfigure(integration, userIntegration);
                            }}
                          >
                            <Settings className="h-3 w-3 mr-1" />
                            Configure
                          </Button>
                        ) : (
                          <Button
                            className="w-full"
                            size="sm"
                            onClick={() => installIntegration(integration)}
                            disabled={installing === integration.id}
                          >
                            {installing === integration.id ? (
                              'Installing...'
                            ) : (
                              <>
                                <Download className="h-3 w-3 mr-1" />
                                Install
                              </>
                            )}
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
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
      </div>
    </Layout>
  );
}