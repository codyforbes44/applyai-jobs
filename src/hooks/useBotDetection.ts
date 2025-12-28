import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface BotDetectionResult {
  isBot: boolean;
  blocked: boolean;
  reason?: string;
}

/**
 * Hook to detect and prevent bot access
 * Runs on component mount and sets a JavaScript token
 */
export const useBotDetection = () => {
  const [result, setResult] = useState<BotDetectionResult>({
    isBot: false,
    blocked: false,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkBotStatus = async () => {
      try {
        // Ensure we have a Supabase session (anonymous is fine) so the Edge Function
        // call includes an Authorization JWT when verify_jwt=true.
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        if (!sessionData.session) {
          const { error: anonError } = await supabase.auth.signInAnonymously();
          if (anonError) throw anonError;
        }

        // Generate a simple JavaScript execution token
        const jsToken = btoa(Date.now().toString());

        // Call bot detection edge function
        const { data, error } = await supabase.functions.invoke('bot-detection', {
          headers: {
            'x-js-token': jsToken,
          },
        });

        if (error) {
          console.error('Bot detection error:', error);
          setResult({
            isBot: false,
            blocked: false,
          });
          return;
        }

        if (data?.error) {
          setResult({
            isBot: true,
            blocked: true,
            reason: data.reason || 'Bot detected',
          });
        } else {
          setResult({
            isBot: false,
            blocked: false,
          });
        }
      } catch (error) {
        console.error('Bot detection exception:', error);
        setResult({
          isBot: false,
          blocked: false,
        });
      } finally {
        setLoading(false);
      }
    };

    checkBotStatus();
  }, []);

  return { ...result, loading };
};
