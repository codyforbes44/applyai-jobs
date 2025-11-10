import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Mic, MicOff, Loader2, Phone } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { createComponentLogger } from '@/utils/logger';
import { useIsMobile, useIsTablet } from '@/hooks/use-mobile';

const logger = createComponentLogger('VoiceJobSearchWidget');

export const VoiceJobSearchWidget: React.FC = () => {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();
  const isNonDesktop = isMobile || isTablet;

  const handleVoiceSearch = async () => {
    // Use voice connect for all devices
    await startVoiceSearch();
  };

  const startVoiceSearch = async () => {
    try {
      setIsConnecting(true);
      logger.info('Starting voice job search');
      
      // Request microphone permission
      await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Get signed URL for conversational job search agent
      const { data, error } = await supabase.functions.invoke('voice-job-search', {
        body: { 
          action: 'start',
          mode: 'exploratory'
        }
      });

      if (error) {
        logger.error('Edge function error', { error });
        // More detailed error message
        throw new Error(error.message || 'Voice service connection failed');
      }

      if (data?.signed_url) {
        // Open ElevenLabs conversation in optimized window
        window.open(data.signed_url, 'AI Job Search', 'width=600,height=800,popup');
        setIsConnected(true);
        
        toast({
          title: "🎙️ Voice Agent Connected",
          description: "Start talking to explore job opportunities",
        });
      } else {
        throw new Error('No signed URL received');
      }
    } catch (error) {
      logger.error('Error starting voice search', { error });
      
      let errorMessage = "Failed to start voice search. Please try again.";
      let showPhoneFallback = false;
      
      if (error instanceof Error) {
        if (error.message.includes('Permission denied')) {
          errorMessage = "Microphone access is required for voice search";
        } else if (error.message.includes('ELEVENLABS_API_KEY')) {
          errorMessage = "Voice service not configured. Please contact support.";
        } else if (error.message.includes('rate limit')) {
          errorMessage = "Daily voice session limit reached. Please try again tomorrow.";
        } else if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          errorMessage = "Network connection failed. Please check your internet connection.";
          showPhoneFallback = true;
        } else {
          errorMessage = error.message;
        }
      }
      
      toast({
        title: "Connection Error",
        description: showPhoneFallback 
          ? `${errorMessage}\n\nCall us: +1 (251) 277-5924`
          : errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <Card className="p-4 bg-card/50 backdrop-blur-sm border-border/50">
      <div className="flex items-center gap-3">
        <Button
          onClick={handleVoiceSearch}
          disabled={isConnecting}
          size="lg"
          className="flex-1 min-h-[56px] active:scale-95 transition-transform"
        >
          {isConnecting ? (
            <>
              <Loader2 className="h-5 w-5 mr-2 animate-spin" />
              Connecting...
            </>
          ) : isConnected ? (
            <>
              <Mic className="h-5 w-5 mr-2" />
              Voice Search Active
            </>
          ) : (
            <>
              <Mic className="h-5 w-5 mr-2" />
              Start Voice Job Search
            </>
          )}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground mt-2 text-center">
        Search for jobs using your voice
      </p>
    </Card>
  );
};
