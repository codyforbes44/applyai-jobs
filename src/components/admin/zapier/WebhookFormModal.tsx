import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Plus, Webhook, Database } from 'lucide-react';
import { WebhookPayloadPreview } from '../WebhookPayloadPreview';
import { WebhookFormData } from './hooks/useWebhooks';
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
  ResponsiveDialogTrigger,
  ResponsiveDialogFooter,
} from '@/components/ui/responsive-dialog';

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
    <ResponsiveDialog open={isOpen} onOpenChange={setIsOpen}>
      <ResponsiveDialogTrigger asChild>
        {children || (
          <Button className="h-11 sm:h-10">
            <Plus className="w-4 h-4 mr-2" />
            Add Webhook
          </Button>
        )}
      </ResponsiveDialogTrigger>
      <ResponsiveDialogContent className="max-w-2xl">
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle>Add Zapier Webhook</ResponsiveDialogTitle>
          <ResponsiveDialogDescription>
            Create a new webhook to trigger Zapier automations based on recruitment events.
          </ResponsiveDialogDescription>
        </ResponsiveDialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6 px-1">
          <div className="space-y-4">
            <div className="space-y-1.5 sm:space-y-2">
              <Label htmlFor="name" className="text-sm">Webhook Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Interview Follow-up Automation"
                required
                className="h-11 sm:h-10"
              />
            </div>
            
            <div className="space-y-1.5 sm:space-y-2">
              <Label htmlFor="webhook_url" className="text-sm">Zapier Webhook URL</Label>
              <Input
                id="webhook_url"
                value={formData.webhook_url}
                onChange={(e) => setFormData({ ...formData, webhook_url: e.target.value })}
                placeholder="https://hooks.zapier.com/hooks/catch/..."
                required
                className="h-11 sm:h-10"
              />
              <p className="text-xs text-muted-foreground">
                Get this URL from your Zap's "Catch Hook" trigger step
              </p>
            </div>
            
            <div className="space-y-1.5 sm:space-y-2">
              <Label htmlFor="trigger_event" className="text-sm">Trigger Event</Label>
              <Select
                value={formData.trigger_event}
                onValueChange={(value: string) =>
                  setFormData({ ...formData, trigger_event: value })
                }
              >
                <SelectTrigger className="h-11 sm:h-10">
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
            
            <div className="flex items-center space-x-3 py-2">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked: boolean) => setFormData({ ...formData, is_active: checked })}
              />
              <Label htmlFor="is_active" className="text-sm cursor-pointer">Active</Label>
            </div>
          </div>
          
          <WebhookPayloadPreview triggerEvent={formData.trigger_event} />
          
          <ResponsiveDialogFooter className="flex-col-reverse sm:flex-row gap-2 pt-4 border-t">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setIsOpen(false)}
              className="w-full sm:w-auto h-11 sm:h-10"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full sm:w-auto h-11 sm:h-10"
            >
              {isSubmitting ? "Creating..." : "Create Webhook"}
            </Button>
          </ResponsiveDialogFooter>
        </form>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
