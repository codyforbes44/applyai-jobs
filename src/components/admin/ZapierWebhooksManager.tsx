import { useState } from 'react';
import { WebhookFormModal } from './zapier/WebhookFormModal';
import { WebhookQuickSetup } from './zapier/WebhookQuickSetup';
import { WebhookEventCards } from './zapier/WebhookEventCards';
import { WebhookTable } from './zapier/WebhookTable';
import { useWebhooks } from './zapier/hooks/useWebhooks';

export function ZapierWebhooksManager() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const {
    webhooks,
    loading,
    testingWebhook,
    createWebhook,
    deleteWebhook,
    toggleWebhookActive,
    testWebhook
  } = useWebhooks();

  const handleAddWebhook = () => {
    setIsFormOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Zapier Webhooks</h2>
          <p className="text-muted-foreground">
            Automate recruitment workflows with real-time webhook notifications
          </p>
        </div>
        <WebhookFormModal onSubmit={createWebhook} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WebhookQuickSetup />
        <WebhookEventCards />
      </div>

      <WebhookTable
        webhooks={webhooks}
        loading={loading}
        testingWebhook={testingWebhook}
        onToggleActive={toggleWebhookActive}
        onTest={testWebhook}
        onDelete={deleteWebhook}
        onAddWebhook={handleAddWebhook}
      />
    </div>
  );
}