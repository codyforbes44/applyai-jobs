import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Trash2, Plus, TestTube, ExternalLink, Webhook, Database } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { WebhookPayloadPreview } from './WebhookPayloadPreview';

interface ZapierWebhook {
  id: string;
  name: string;
  webhook_url: string;
  trigger_event: string;
  is_active: boolean;
  created_at: string;
}

export function ZapierWebhooksManager() {
  const [webhooks, setWebhooks] = useState<ZapierWebhook[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [testingWebhook, setTestingWebhook] = useState<string | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    webhook_url: '',
    trigger_event: 'interview_completed',
    is_active: true
  });

  const loadWebhooks = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('zapier_webhooks')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setWebhooks(data || []);
    } catch (error) {
      console.error('Error loading webhooks:', error);
      toast({
        title: "Error",
        description: "Failed to load webhooks",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.webhook_url) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('zapier_webhooks')
        .insert(formData);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Webhook created successfully"
      });

      setFormData({
        name: '',
        webhook_url: '',
        trigger_event: 'interview_completed',
        is_active: true
      });
      setIsDialogOpen(false);
      loadWebhooks();
    } catch (error) {
      console.error('Error creating webhook:', error);
      toast({
        title: "Error",
        description: "Failed to create webhook",
        variant: "destructive"
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('zapier_webhooks')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Webhook deleted successfully"
      });
      loadWebhooks();
    } catch (error) {
      console.error('Error deleting webhook:', error);
      toast({
        title: "Error",
        description: "Failed to delete webhook",
        variant: "destructive"
      });
    }
  };

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('zapier_webhooks')
        .update({ is_active: !currentStatus })
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Webhook ${!currentStatus ? 'activated' : 'deactivated'}`
      });
      loadWebhooks();
    } catch (error) {
      console.error('Error updating webhook:', error);
      toast({
        title: "Error",
        description: "Failed to update webhook",
        variant: "destructive"
      });
    }
  };

  const testWebhook = async (webhook: ZapierWebhook) => {
    setTestingWebhook(webhook.id);
    
    try {
      const testData = {
        event: webhook.trigger_event,
        timestamp: new Date().toISOString(),
        test: true,
        data: {
          application_id: 'test-application-id',
          job_title: 'Test Job Position',
          candidate_name: 'Test Candidate',
          candidate_email: 'test@example.com',
          score: 85,
          feedback: 'This is a test webhook from your AI recruitment system.',
          interview_duration_minutes: 30,
          completed_at: new Date().toISOString()
        }
      };

      const response = await fetch(webhook.webhook_url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        mode: 'no-cors',
        body: JSON.stringify(testData),
      });

      toast({
        title: "Test Webhook Sent",
        description: "Test data was sent to your Zapier webhook. Check your Zap's history to verify it was received.",
      });
    } catch (error) {
      console.error('Error testing webhook:', error);
      toast({
        title: "Error",
        description: "Failed to send test webhook",
        variant: "destructive"
      });
    } finally {
      setTestingWebhook(null);
    }
  };

  useEffect(() => {
    loadWebhooks();
  }, []);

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

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Zapier Webhooks</h2>
          <p className="text-muted-foreground">
            Automate recruitment workflows with real-time webhook notifications
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Webhook
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add Zapier Webhook</DialogTitle>
              <DialogDescription>
                Create a new webhook to trigger Zapier automations based on recruitment events.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Webhook Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Interview Follow-up Automation"
                  required
                />
              </div>
              <div>
                <Label htmlFor="webhook_url">Zapier Webhook URL</Label>
                <Input
                  id="webhook_url"
                  value={formData.webhook_url}
                  onChange={(e) => setFormData({ ...formData, webhook_url: e.target.value })}
                  placeholder="https://hooks.zapier.com/hooks/catch/..."
                  required
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Get this URL from your Zap's "Catch Hook" trigger step
                </p>
              </div>
              <div>
                <Label htmlFor="trigger_event">Trigger Event</Label>
                <Select
                  value={formData.trigger_event}
                  onValueChange={(value: string) =>
                    setFormData({ ...formData, trigger_event: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="interview_completed">
                      <div className="flex items-center gap-2">
                        <Webhook className="h-4 w-4" />
                        Interview Completed
                      </div>
                    </SelectItem>
                    <SelectItem value="application_screened">
                      <div className="flex items-center gap-2">
                        <Database className="h-4 w-4" />
                        Application Screened
                      </div>
                    </SelectItem>
                    <SelectItem value="application_rejected">
                      <div className="flex items-center gap-2">
                        <Database className="h-4 w-4" />
                        Application Rejected
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <WebhookPayloadPreview triggerEvent={formData.trigger_event} />
              
              <div className="flex items-center space-x-2">
                <Switch
                  id="is_active"
                  checked={formData.is_active}
                  onCheckedChange={(checked: boolean) => setFormData({ ...formData, is_active: checked })}
                />
                <Label htmlFor="is_active">Active</Label>
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Create Webhook</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Quick Setup Guide</CardTitle>
            <CardDescription>
              Follow these steps to connect your recruitment system to Zapier
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0">
                  1
                </div>
                <div>
                  <h4 className="font-semibold">Create a Zap</h4>
                  <p className="text-sm text-muted-foreground">
                    Go to Zapier and create a new Zap with "Webhooks by Zapier" as the trigger
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0">
                  2
                </div>
                <div>
                  <h4 className="font-semibold">Choose "Catch Hook"</h4>
                  <p className="text-sm text-muted-foreground">
                    Select "Catch Hook" as your trigger event to receive webhook data
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0">
                  3
                </div>
                <div>
                  <h4 className="font-semibold">Copy Webhook URL</h4>
                  <p className="text-sm text-muted-foreground">
                    Copy the webhook URL provided by Zapier and paste it above
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0">
                  4
                </div>
                <div>
                  <h4 className="font-semibold">Test & Activate</h4>
                  <p className="text-sm text-muted-foreground">
                    Test your webhook, then configure your Zap actions and turn it on
                  </p>
                </div>
              </div>
            </div>
            <Button variant="outline" asChild className="w-full">
              <a href="https://zapier.com/apps/webhook/integrations" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="w-4 h-4 mr-2" />
                Learn more about Zapier Webhooks
              </a>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Available Events</CardTitle>
            <CardDescription>
              Choose which recruitment events should trigger your Zaps
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center space-x-3">
                  <Webhook className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Interview Completed</p>
                    <p className="text-sm text-muted-foreground">When an AI interview finishes</p>
                  </div>
                </div>
                <Badge variant="secondary">Rich Data</Badge>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center space-x-3">
                  <Database className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Application Screened</p>
                    <p className="text-sm text-muted-foreground">When AI screening is complete</p>
                  </div>
                </div>
                <Badge variant="secondary">AI Insights</Badge>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center space-x-3">
                  <Database className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Application Rejected</p>
                    <p className="text-sm text-muted-foreground">When an application is rejected</p>
                  </div>
                </div>
                <Badge variant="secondary">Instant</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Active Webhooks</CardTitle>
          <CardDescription>
            Manage your Zapier webhook integrations and monitor their activity
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="text-muted-foreground mt-2">Loading webhooks...</p>
            </div>
          ) : webhooks.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Webhook className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium mb-2">No webhooks configured</p>
              <p className="mb-4">Create your first webhook to start automating your recruitment workflow</p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Webhook
              </Button>
            </div>
          ) : (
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
                            onCheckedChange={() => handleToggleActive(webhook.id, webhook.is_active)}
                            size="sm"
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
                            onClick={() => testWebhook(webhook)}
                            disabled={testingWebhook === webhook.id}
                          >
                            <TestTube className="w-4 h-4" />
                            {testingWebhook === webhook.id ? "Testing..." : "Test"}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(webhook.id)}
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
          )}
        </CardContent>
      </Card>
    </div>
  );
}
