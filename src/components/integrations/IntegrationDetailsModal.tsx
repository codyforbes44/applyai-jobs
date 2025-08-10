import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Star, 
  Download, 
  Clock, 
  Shield, 
  Activity,
  CheckCircle,
  AlertCircle,
  Info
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

interface IntegrationDetailsModalProps {
  integration: Integration | null;
  isOpen: boolean;
  onClose: () => void;
  onInstall: (integration: Integration) => void;
  isInstalled: boolean;
  isInstalling: boolean;
}

export default function IntegrationDetailsModal({
  integration,
  isOpen,
  onClose,
  onInstall,
  isInstalled,
  isInstalling
}: IntegrationDetailsModalProps) {
  if (!integration) return null;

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

  const configRequirements = integration.config_schema ? Object.keys(integration.config_schema) : [];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="text-2xl">
              {getProviderIcon(integration.provider_name)}
            </div>
            <div>
              <DialogTitle className="text-xl">{integration.name}</DialogTitle>
              <DialogDescription>
                by {integration.provider_name}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="configuration">Configuration</TabsTrigger>
            <TabsTrigger value="permissions">Permissions</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
          </TabsList>

          <ScrollArea className="max-h-[60vh] mt-4">
            <TabsContent value="overview" className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Badge variant={getPricingBadgeVariant(integration.pricing_model)}>
                  {integration.pricing_model}
                </Badge>
                <Badge variant="outline">{integration.category}</Badge>
                {integration.is_featured && (
                  <Badge variant="secondary">
                    <Star className="h-3 w-3 mr-1" />
                    Featured
                  </Badge>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Description</h3>
                  <p className="text-muted-foreground">
                    {integration.description || 'No description available.'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Card>
                    <CardContent className="pt-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Star className="h-4 w-4 text-yellow-500" />
                        <span className="font-medium">Rating</span>
                      </div>
                      <p className="text-2xl font-bold">
                        {integration.rating ? `${integration.rating}/5` : 'N/A'}
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Download className="h-4 w-4 text-primary" />
                        <span className="font-medium">Installs</span>
                      </div>
                      <p className="text-2xl font-bold">
                        {integration.install_count.toLocaleString()}
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Features</h3>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Real-time synchronization</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Secure API integration</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Automatic updates</span>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="configuration" className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Configuration Requirements</h3>
                {configRequirements.length > 0 ? (
                  <div className="space-y-2">
                    {configRequirements.map((field) => (
                      <div key={field} className="flex items-center gap-2 p-2 border rounded">
                        <AlertCircle className="h-4 w-4 text-orange-500" />
                        <span className="font-medium">{field}</span>
                        <Badge variant="outline" className="ml-auto">
                          {integration.config_schema[field]?.required ? 'Required' : 'Optional'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">No configuration required.</p>
                )}
              </div>

              <div>
                <h3 className="font-semibold mb-2">Setup Instructions</h3>
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">
                      1
                    </div>
                    <div>
                      <p className="font-medium">Install the integration</p>
                      <p className="text-sm text-muted-foreground">
                        Click the install button to add this integration to your account.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">
                      2
                    </div>
                    <div>
                      <p className="font-medium">Configure settings</p>
                      <p className="text-sm text-muted-foreground">
                        Provide the required configuration parameters to connect the integration.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">
                      3
                    </div>
                    <div>
                      <p className="font-medium">Test connection</p>
                      <p className="text-sm text-muted-foreground">
                        Verify that the integration is working correctly.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="permissions" className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Data Access</h3>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 p-2 border rounded">
                    <Shield className="h-4 w-4 text-blue-500" />
                    <span>Read candidate profiles</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 border rounded">
                    <Shield className="h-4 w-4 text-blue-500" />
                    <span>Write interview schedules</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 border rounded">
                    <Shield className="h-4 w-4 text-blue-500" />
                    <span>Access application data</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Security Information</h3>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Data encrypted in transit</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>SOC 2 Type II compliant</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>GDPR compliant</span>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="reviews" className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">User Reviews</h3>
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-medium">{integration.rating || 'N/A'}</span>
                  <span className="text-muted-foreground">
                    ({Math.floor(integration.install_count * 0.1)} reviews)
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Card key={i}>
                    <CardContent className="pt-4">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className="h-3 w-3 fill-yellow-400 text-yellow-400"
                            />
                          ))}
                        </div>
                        <span className="font-medium">User{i}</span>
                        <span className="text-muted-foreground text-sm">2 days ago</span>
                      </div>
                      <p className="text-sm">
                        Great integration! Easy to set up and works perfectly with our workflow.
                        {i === 1 && " The automation features save us hours every week."}
                        {i === 2 && " Support team was very helpful during setup."}
                        {i === 3 && " Highly recommended for HR teams."}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </ScrollArea>
        </Tabs>

        <div className="flex items-center justify-between pt-4 border-t">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>Last updated {new Date(integration.updated_at).toLocaleDateString()}</span>
          </div>
          
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button
              onClick={() => onInstall(integration)}
              disabled={isInstalling || isInstalled}
            >
              {isInstalling ? (
                'Installing...'
              ) : isInstalled ? (
                'Installed'
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  Install
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}