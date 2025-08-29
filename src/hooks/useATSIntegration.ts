
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface ATSIntegration {
  id: string;
  company_id: string;
  ats_provider: string;
  api_endpoint?: string;
  webhook_url?: string;
  sync_frequency: number;
  last_sync?: string;
  sync_status: string;
  mapping_config: Record<string, any>;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ATSProvider {
  id: string;
  name: string;
  description: string;
  features: string[];
  setup_fields: Array<{
    key: string;
    label: string;
    type: 'text' | 'url' | 'password' | 'select';
    required: boolean;
    options?: string[];
  }>;
}

export const ATS_PROVIDERS: ATSProvider[] = [
  {
    id: 'greenhouse',
    name: 'Greenhouse',
    description: 'Leading ATS for enterprise recruiting',
    features: ['Job Sync', 'Candidate Import', 'Application Tracking', 'Interview Scheduling'],
    setup_fields: [
      { key: 'api_key', label: 'API Key', type: 'password', required: true },
      { key: 'base_url', label: 'Base URL', type: 'url', required: true },
      { key: 'webhook_secret', label: 'Webhook Secret', type: 'password', required: false }
    ]
  },
  {
    id: 'lever',
    name: 'Lever',
    description: 'Modern recruiting platform',
    features: ['Job Posting', 'Candidate Pipeline', 'Team Collaboration', 'Analytics'],
    setup_fields: [
      { key: 'api_key', label: 'API Key', type: 'password', required: true },
      { key: 'environment', label: 'Environment', type: 'select', required: true, options: ['sandbox', 'production'] }
    ]
  },
  {
    id: 'workday',
    name: 'Workday',
    description: 'Enterprise HR and recruiting solution',
    features: ['HCM Integration', 'Advanced Analytics', 'Compliance Management', 'Global Support'],
    setup_fields: [
      { key: 'tenant_url', label: 'Tenant URL', type: 'url', required: true },
      { key: 'username', label: 'Username', type: 'text', required: true },
      { key: 'password', label: 'Password', type: 'password', required: true }
    ]
  },
  {
    id: 'smartrecruiters',
    name: 'SmartRecruiters',
    description: 'Talent acquisition platform',
    features: ['CRM Integration', 'Sourcing Tools', 'Interview Management', 'Reporting'],
    setup_fields: [
      { key: 'api_key', label: 'API Key', type: 'password', required: true },
      { key: 'company_id', label: 'Company ID', type: 'text', required: true }
    ]
  }
];

// Helper function to convert database record to ATSIntegration
function convertToATSIntegration(dbRecord: any): ATSIntegration {
  return {
    ...dbRecord,
    mapping_config: typeof dbRecord.mapping_config === 'string' 
      ? JSON.parse(dbRecord.mapping_config) 
      : dbRecord.mapping_config || {}
  };
}

export function useATSIntegration(companyId?: string) {
  const [integrations, setIntegrations] = useState<ATSIntegration[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (companyId) {
      loadIntegrations();
    }
  }, [companyId]);

  const loadIntegrations = async () => {
    if (!companyId) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('ats_integrations')
        .select('*')
        .eq('company_id', companyId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      const convertedData = (data || []).map(convertToATSIntegration);
      setIntegrations(convertedData);
    } catch (error) {
      console.error('Error loading ATS integrations:', error);
      toast({
        title: 'Error',
        description: 'Failed to load ATS integrations',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const createIntegration = async (integration: Omit<ATSIntegration, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('ats_integrations')
        .insert([integration])
        .select()
        .single();

      if (error) throw error;

      const convertedData = convertToATSIntegration(data);
      setIntegrations(prev => [convertedData, ...prev]);
      toast({
        title: 'Success',
        description: 'ATS integration created successfully'
      });
      return convertedData;
    } catch (error) {
      console.error('Error creating ATS integration:', error);
      toast({
        title: 'Error',
        description: 'Failed to create ATS integration',
        variant: 'destructive'
      });
      throw error;
    }
  };

  const updateIntegration = async (id: string, updates: Partial<ATSIntegration>) => {
    try {
      const { data, error } = await supabase
        .from('ats_integrations')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      const convertedData = convertToATSIntegration(data);
      setIntegrations(prev => prev.map(int => int.id === id ? convertedData : int));
      toast({
        title: 'Success',
        description: 'ATS integration updated successfully'
      });
      return convertedData;
    } catch (error) {
      console.error('Error updating ATS integration:', error);
      toast({
        title: 'Error',
        description: 'Failed to update ATS integration',
        variant: 'destructive'
      });
      throw error;
    }
  };

  const deleteIntegration = async (id: string) => {
    try {
      const { error } = await supabase
        .from('ats_integrations')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setIntegrations(prev => prev.filter(int => int.id !== id));
      toast({
        title: 'Success',
        description: 'ATS integration deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting ATS integration:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete ATS integration',
        variant: 'destructive'
      });
      throw error;
    }
  };

  const syncIntegration = async (id: string) => {
    try {
      setSyncing(id);
      
      // Call edge function to perform sync
      const { data, error } = await supabase.functions.invoke('sync-ats-data', {
        body: { integration_id: id }
      });

      if (error) throw error;

      await updateIntegration(id, { 
        last_sync: new Date().toISOString(),
        sync_status: 'active'
      });

      toast({
        title: 'Success',
        description: 'ATS sync completed successfully'
      });
      return data;
    } catch (error) {
      console.error('Error syncing ATS integration:', error);
      await updateIntegration(id, { sync_status: 'error' });
      toast({
        title: 'Error',
        description: 'Failed to sync ATS integration',
        variant: 'destructive'
      });
      throw error;
    } finally {
      setSyncing(null);
    }
  };

  return {
    integrations,
    loading,
    syncing,
    createIntegration,
    updateIntegration,
    deleteIntegration,
    syncIntegration,
    refetch: loadIntegrations
  };
}
