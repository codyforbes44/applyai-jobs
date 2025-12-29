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
        // Check if user has an existing session for the Authorization header
        // If no session exists, we skip bot detection (allow access for unauthenticated users)
        const { data: sessionData } = await supabase.auth.getSession();
        
        // If no session, skip bot detection - the edge function requires JWT
        // but we don't want to block unauthenticated users from accessing public pages
        if (!sessionData.session) {
          setResult({ isBot: false, blocked: false });
          setLoading(false);
          return;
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
