import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface AiSettings {
  id: string;
  default_ai_provider: 'openai' | 'anthropic';
  voice_enabled: boolean;
  auto_screening: boolean;
  interview_duration: number;
  created_at: string;
  updated_at: string;
}

export const useAiSettings = () => {
  const [settings, setSettings] = useState<AiSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSettings = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('ai_settings')
        .select('*')
        .maybeSingle();

      if (fetchError) {
        throw fetchError;
      }

      setSettings(data as AiSettings);
    } catch (err) {
      console.error('Error loading AI settings:', err);
      setError(err instanceof Error ? err.message : 'Failed to load AI settings');
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (updates: Partial<Omit<AiSettings, 'id' | 'created_at' | 'updated_at'>>) => {
    if (!settings) return false;

    try {
      const { error: updateError } = await supabase
        .from('ai_settings')
        .update(updates)
        .eq('id', settings.id);

      if (updateError) {
        throw updateError;
      }

      // Reload settings to get the updated data
      await loadSettings();
      return true;
    } catch (err) {
      console.error('Error updating AI settings:', err);
      setError(err instanceof Error ? err.message : 'Failed to update AI settings');
      return false;
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  return {
    settings,
    loading,
    error,
    refetch: loadSettings,
    updateSettings
  };
};