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

  const handleVoiceSearch = () => {
    if (isNonDesktop) {
      // Direct phone call for mobile/tablet
      window.location.href = "tel:+12512775924";
    } else {
      // Desktop: use voice connect
      startVoiceSearch();
    }
  };

  const startVoiceSearch = async () => {
    try {
      setIsConnecting(true);
      logger.info('Starting voice job search');
      
      // Check authentication
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('Please sign in to use voice search');
      }
      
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
        throw error;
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
      
      if (error instanceof Error) {
        if (error.message.includes('Authentication required') || error.message.includes('sign in')) {
          errorMessage = "Please sign in to use voice search";
        } else if (error.message.includes('ELEVENLABS_API_KEY')) {
          errorMessage = "Voice service not configured. Please contact support.";
        } else if (error.message.includes('rate limit')) {
          errorMessage = "Daily voice session limit reached. Please try again tomorrow.";
        } else {
          errorMessage = error.message;
        }
      }
      
      toast({
        title: "Connection Error",
        description: errorMessage,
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
          {isNonDesktop ? (
            <>
              <Phone className="h-5 w-5 mr-2" />
              Call for Voice Job Search
            </>
          ) : isConnecting ? (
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
        {isNonDesktop ? 'Call to search for jobs using your voice' : 'Search for jobs using your voice'}
      </p>
    </Card>
  );
};
