import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Check, Info, Settings, Download } from 'lucide-react';
import { Integration } from '@/types/integration';

interface IntegrationCardProps {
  integration: Integration;
  isInstalled: boolean;
  installing: boolean;
  onInstall: () => void;
  onViewDetails: () => void;
  onConfigure: () => void;
  variant: 'featured' | 'all';
}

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

export default function IntegrationCard({
  integration,
  isInstalled,
  installing,
  onInstall,
  onViewDetails,
  onConfigure,
  variant
}: IntegrationCardProps) {
  if (variant === 'featured') {
    return (
      <Card className="border-primary/20 hover:shadow-lg transition-all">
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
              {isInstalled && (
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
              onClick={onViewDetails}
              className="flex-1"
            >
              <Info className="h-3 w-3 mr-1" />
              Details
            </Button>
            
            {isInstalled ? (
              <Button
                size="sm"
                onClick={onConfigure}
                className="flex-1"
              >
                <Settings className="h-3 w-3 mr-1" />
                Configure
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={onInstall}
                disabled={installing}
                className="flex-1"
              >
                {installing ? (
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
    );
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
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
          {isInstalled && (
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
            onClick={onViewDetails}
          >
            <Info className="h-3 w-3 mr-1" />
            Details
          </Button>
        </div>
        
        {isInstalled ? (
          <Button
            className="w-full"
            size="sm"
            onClick={onConfigure}
          >
            <Settings className="h-3 w-3 mr-1" />
            Configure
          </Button>
        ) : (
          <Button
            className="w-full"
            size="sm"
            onClick={onInstall}
            disabled={installing}
          >
            {installing ? (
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
  );
}