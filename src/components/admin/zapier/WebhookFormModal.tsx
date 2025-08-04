import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Webhook, Database } from 'lucide-react';
import { WebhookPayloadPreview } from '../WebhookPayloadPreview';
import { WebhookFormData } from './hooks/useWebhooks';

interface WebhookFormModalProps {
  onSubmit: (formData: WebhookFormData) => Promise<boolean>;
  children?: React.ReactNode;
}

export function WebhookFormModal({ onSubmit, children }: WebhookFormModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState<WebhookFormData>({
    name: '',
    webhook_url: '',
    trigger_event: 'interview_completed',
    is_active: true
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.webhook_url) {
      return;
    }

    setIsSubmitting(true);
    const success = await onSubmit(formData);
    
    if (success) {
      setFormData({
        name: '',
        webhook_url: '',
        trigger_event: 'interview_completed',
        is_active: true
      });
      setIsOpen(false);
    }
    
    setIsSubmitting(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Add Webhook
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Zapier Webhook</DialogTitle>
          <DialogDescription>
            Create a new webhook to trigger Zapier automations based on recruitment events.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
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
            
            <div className="flex items-center space-x-2">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked: boolean) => setFormData({ ...formData, is_active: checked })}
              />
              <Label htmlFor="is_active">Active</Label>
            </div>
          </div>
          
          <WebhookPayloadPreview triggerEvent={formData.trigger_event} />
          
          <div className="flex justify-end space-x-2 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create Webhook"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}