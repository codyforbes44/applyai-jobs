import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface AiSettings {
  id: string;
  default_ai_provider: 'openai' | 'anthropic' | 'applyai' | 'xai';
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

      setSettings(data ? {
        ...data,
        default_ai_provider: data.default_ai_provider as 'openai' | 'anthropic' | 'applyai' | 'xai'
      } as AiSettings : null);
    } catch (err) {
      console.error('Error loading AI settings:', err);
      setError(err instanceof Error ? err.message : 'Failed to load AI settings');
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (updates: Partial<Omit<AiSettings, 'id' | 'created_at' | 'updated_at'>>) => {
    try {
      // If no settings exist, create the first record
      if (!settings) {
        const { data, error: insertError } = await supabase
          .from('ai_settings')
          .insert([updates])
          .select()
          .single();

        if (insertError) {
          throw insertError;
        }

        setSettings({
          ...data,
          default_ai_provider: data.default_ai_provider as 'openai' | 'anthropic' | 'applyai' | 'xai'
        } as AiSettings);
        return true;
      }

      // Update existing settings
      const { data, error: updateError } = await supabase
        .from('ai_settings')
        .update(updates)
        .eq('id', settings.id)
        .select()
        .single();

      if (updateError) {
        throw updateError;
      }

      setSettings({
        ...data,
        default_ai_provider: data.default_ai_provider as 'openai' | 'anthropic' | 'applyai' | 'xai'
      } as AiSettings);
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