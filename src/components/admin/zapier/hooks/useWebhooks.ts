import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface ZapierWebhook {
  id: string;
  name: string;
  webhook_url: string;
  trigger_event: string;
  is_active: boolean;
  created_at: string;
}

export interface WebhookFormData {
  name: string;
  webhook_url: string;
  trigger_event: string;
  is_active: boolean;
}

export const useWebhooks = () => {
  const [webhooks, setWebhooks] = useState<ZapierWebhook[]>([]);
  const [loading, setLoading] = useState(true);
  const [testingWebhook, setTestingWebhook] = useState<string | null>(null);
  const { toast } = useToast();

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

  const createWebhook = async (formData: WebhookFormData) => {
    try {
      const { error } = await supabase
        .from('zapier_webhooks')
        .insert(formData);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Webhook created successfully"
      });

      await loadWebhooks();
      return true;
    } catch (error) {
      console.error('Error creating webhook:', error);
      toast({
        title: "Error",
        description: "Failed to create webhook",
        variant: "destructive"
      });
      return false;
    }
  };

  const deleteWebhook = async (id: string) => {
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
      await loadWebhooks();
    } catch (error) {
      console.error('Error deleting webhook:', error);
      toast({
        title: "Error",
        description: "Failed to delete webhook",
        variant: "destructive"
      });
    }
  };

  const toggleWebhookActive = async (id: string, currentStatus: boolean) => {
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
      await loadWebhooks();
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

      await fetch(webhook.webhook_url, {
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

  return {
    webhooks,
    loading,
    testingWebhook,
    createWebhook,
    deleteWebhook,
    toggleWebhookActive,
    testWebhook,
    loadWebhooks
  };
};