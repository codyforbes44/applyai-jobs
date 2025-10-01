import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

export const VoiceJobSearchWidget: React.FC = () => {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const { toast } = useToast();

  const startVoiceSearch = async () => {
    try {
      setIsConnecting(true);
      
      // Get signed URL for job search agent
      const { data, error } = await supabase.functions.invoke('voice-job-search', {
        body: { action: 'start' }
      });

      if (error) throw error;

      if (data?.signed_url) {
        // Open ElevenLabs conversation in new window
        window.open(data.signed_url, '_blank');
        setIsConnected(true);
        
        toast({
          title: "Voice Search Started",
          description: "Conversation opened in new window",
        });
      }
    } catch (error) {
      console.error('Error starting voice search:', error);
      toast({
        title: "Connection Error",
        description: "Failed to start voice search. Please try again.",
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
          onClick={startVoiceSearch}
          disabled={isConnecting}
          size="lg"
          className="flex-1"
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
