import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { IntegrationsCatalog } from './integrations/IntegrationsCatalog';
import { UserIntegrationsOverview } from './integrations/UserIntegrationsOverview';
import { ATSIntegrationsManager } from './integrations/ATSIntegrationsManager';
import { ZapierWebhooksManager } from './ZapierWebhooksManager';
import ElevenLabsWebhookManager from './ElevenLabsWebhookManager';
import { Package, Users, Building2, Zap, MessageCircle } from 'lucide-react';

export function IntegrationsManager() {
  const [activeTab, setActiveTab] = useState('catalog');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Integrations Management</h1>
        <p className="text-muted-foreground mt-1">
          Manage integrations catalog, user installations, and system connections
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="catalog" className="flex items-center gap-2">
            <Package className="h-4 w-4" />
            <span className="hidden sm:inline">Catalog</span>
          </TabsTrigger>
          <TabsTrigger value="users" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">Users</span>
          </TabsTrigger>
          <TabsTrigger value="ats" className="flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            <span className="hidden sm:inline">ATS</span>
          </TabsTrigger>
          <TabsTrigger value="zapier" className="flex items-center gap-2">
            <Zap className="h-4 w-4" />
            <span className="hidden sm:inline">Zapier</span>
          </TabsTrigger>
          <TabsTrigger value="elevenlabs" className="flex items-center gap-2">
            <MessageCircle className="h-4 w-4" />
            <span className="hidden sm:inline">ElevenLabs</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="catalog" className="space-y-6">
          <IntegrationsCatalog />
        </TabsContent>

        <TabsContent value="users" className="space-y-6">
          <UserIntegrationsOverview />
        </TabsContent>

        <TabsContent value="ats" className="space-y-6">
          <ATSIntegrationsManager />
        </TabsContent>

        <TabsContent value="zapier" className="space-y-6">
          <ZapierWebhooksManager />
        </TabsContent>

        <TabsContent value="elevenlabs" className="space-y-6">
          <ElevenLabsWebhookManager />
        </TabsContent>
      </Tabs>
    </div>
  );
}
