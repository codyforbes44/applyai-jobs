import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Trash2, TestTube, Plus, Webhook } from 'lucide-react';
import { ZapierWebhook } from './hooks/useWebhooks';

interface WebhookTableProps {
  webhooks: ZapierWebhook[];
  loading: boolean;
  testingWebhook: string | null;
  onToggleActive: (id: string, currentStatus: boolean) => void;
  onTest: (webhook: ZapierWebhook) => void;
  onDelete: (id: string) => void;
  onAddWebhook: () => void;
}

export function WebhookTable({
  webhooks,
  loading,
  testingWebhook,
  onToggleActive,
  onTest,
  onDelete,
  onAddWebhook
}: WebhookTableProps) {
  const getTriggerEventLabel = (event: string) => {
    switch (event) {
      case 'interview_completed':
        return 'Interview Completed';
      case 'application_screened':
        return 'Application Screened';
      case 'application_rejected':
        return 'Application Rejected';
      default:
        return event;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Active Webhooks</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="text-muted-foreground mt-2">Loading webhooks...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (webhooks.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Active Webhooks</CardTitle>
          <CardDescription>
            Manage your Zapier webhook integrations and monitor their activity
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-muted-foreground">
            <Webhook className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium mb-2">No webhooks configured</p>
            <p className="mb-4">Create your first webhook to start automating your recruitment workflow</p>
            <Button onClick={onAddWebhook}>
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Webhook
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Active Webhooks</CardTitle>
        <CardDescription>
          Manage your Zapier webhook integrations and monitor their activity
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {webhooks.length} webhook{webhooks.length !== 1 ? 's' : ''} configured
            </p>
            <div className="flex items-center gap-2">
              <Badge variant="outline">{webhooks.filter(w => w.is_active).length} Active</Badge>
              <Badge variant="secondary">{webhooks.filter(w => !w.is_active).length} Inactive</Badge>
            </div>
          </div>
          
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Event</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {webhooks.map((webhook) => (
                  <TableRow key={webhook.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{webhook.name}</p>
                        <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                          {webhook.webhook_url}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">
                        {getTriggerEventLabel(webhook.trigger_event)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={webhook.is_active}
                          onCheckedChange={() => onToggleActive(webhook.id, webhook.is_active)}
                        />
                        <Badge variant={webhook.is_active ? "default" : "secondary"}>
                          {webhook.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(webhook.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onTest(webhook)}
                          disabled={testingWebhook === webhook.id}
                        >
                          <TestTube className="w-4 h-4" />
                          {testingWebhook === webhook.id ? "Testing..." : "Test"}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onDelete(webhook.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}