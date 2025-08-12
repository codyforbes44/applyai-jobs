import { Card, CardContent } from '@/components/ui/card';
import { Star, Puzzle } from 'lucide-react';
import IntegrationCard from './IntegrationCard';
import { Integration, UserIntegration } from '@/types/integration';

interface IntegrationGridProps {
  integrations: Integration[];
  isInstalled: (integrationId: string) => boolean;
  installing: string | null;
  onInstall: (integration: Integration) => void;
  onViewDetails: (integration: Integration) => void;
  onConfigure: (integration: Integration, userIntegration?: UserIntegration) => void;
  userIntegrations: UserIntegration[];
  variant: 'featured' | 'all';
}

export default function IntegrationGrid({
  integrations,
  isInstalled,
  installing,
  onInstall,
  onViewDetails,
  onConfigure,
  userIntegrations,
  variant
}: IntegrationGridProps) {
  if (integrations.length === 0) {
    return (
      <Card className="text-center py-16">
        <CardContent>
          {variant === 'featured' ? (
            <>
              <Star className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No featured integrations</h3>
              <p className="text-muted-foreground">
                Check back soon for featured integrations.
              </p>
            </>
          ) : (
            <>
              <Puzzle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No integrations found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search terms or category filter.
              </p>
            </>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {integrations.map((integration) => (
        <IntegrationCard
          key={integration.id}
          integration={integration}
          isInstalled={isInstalled(integration.id)}
          installing={installing === integration.id}
          onInstall={() => onInstall(integration)}
          onViewDetails={() => onViewDetails(integration)}
          onConfigure={() => {
            const userIntegration = userIntegrations.find(ui => ui.integration_id === integration.id);
            onConfigure(integration, userIntegration);
          }}
          variant={variant}
        />
      ))}
    </div>
  );
}