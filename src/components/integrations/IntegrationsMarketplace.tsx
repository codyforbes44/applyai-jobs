import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Star, Puzzle } from 'lucide-react';
import IntegrationsFilters from './IntegrationsFilters';
import IntegrationGrid from './IntegrationGrid';
import { Integration, UserIntegration } from '@/types/integration';

interface IntegrationsMarketplaceProps {
  integrations: Integration[];
  isInstalled: (integrationId: string) => boolean;
  installing: string | null;
  sortBy: 'popular' | 'name' | 'rating' | 'newest';
  onInstall: (integration: Integration) => void;
  onViewDetails: (integration: Integration) => void;
  onConfigure: (integration: Integration, userIntegration?: UserIntegration) => void;
  onSortChange: (value: 'popular' | 'name' | 'rating' | 'newest') => void;
  userIntegrations: UserIntegration[];
}

export default function IntegrationsMarketplace({
  integrations,
  isInstalled,
  installing,
  sortBy,
  onInstall,
  onViewDetails,
  onConfigure,
  onSortChange,
  userIntegrations
}: IntegrationsMarketplaceProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const filteredIntegrations = integrations.filter(integration => {
    const matchesSearch = integration.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         integration.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         integration.provider_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = categoryFilter === 'all' || integration.category === categoryFilter;
    
    return matchesSearch && matchesCategory;
  });

  const categories = Array.from(new Set(integrations.map(i => i.category)));
  const featuredIntegrations = integrations.filter(i => i.is_featured);

  return (
    <>
      <IntegrationsFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        categoryFilter={categoryFilter}
        onCategoryChange={setCategoryFilter}
        categories={categories}
        sortBy={sortBy}
        onSortChange={onSortChange}
      />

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
          <IntegrationGrid
            integrations={featuredIntegrations}
            isInstalled={isInstalled}
            installing={installing}
            onInstall={onInstall}
            onViewDetails={onViewDetails}
            onConfigure={onConfigure}
            userIntegrations={userIntegrations}
            variant="featured"
          />
        </TabsContent>

        <TabsContent value="all" className="space-y-6">
          <IntegrationGrid
            integrations={filteredIntegrations}
            isInstalled={isInstalled}
            installing={installing}
            onInstall={onInstall}
            onViewDetails={onViewDetails}
            onConfigure={onConfigure}
            userIntegrations={userIntegrations}
            variant="all"
          />
        </TabsContent>
      </Tabs>
    </>
  );
}