
import { Phone, Mic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useIsMobile } from "@/hooks/use-mobile";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { track } from "@/utils/analytics";

const PHONE_NUMBER = "+12512775924";

const MobileVoiceSearchWidget = () => {
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  if (!isMobile) {
    return null;
  }

  const initiatePhoneCall = () => {
    window.location.href = `tel:${PHONE_NUMBER}`;
  };

  const startVoiceAssistant = async () => {
    try {
      setIsLoading(true);
      console.log('📱 Starting mobile voice assistant...');
      
      // Call ElevenLabs for general job search
      const { data, error } = await supabase.functions.invoke('elevenlabs-interview', {
        body: { jobId: 'general-search' }
      });

      if (error) throw error;

      if (data?.signed_url) {
        // Open ElevenLabs conversation
        window.open(data.signed_url, '_blank');
        
        toast({
          title: "Voice Assistant Ready",
          description: "AI voice assistant opened for job search help.",
        });
        
        track('voice_search_started', { type: 'general', device: 'mobile' });
      } else {
        throw new Error('Failed to get voice assistant URL');
      }
    } catch (error) {
      console.error('❌ Mobile voice search error:', error);
      toast({
        title: "Voice Search Error",
        description: error instanceof Error ? error.message : "Failed to start voice search",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50 w-80 bg-primary/95 text-primary-foreground shadow-xl border-primary/20 animate-in slide-in-from-bottom-2">
      <CardContent className="p-4 space-y-3">
        <Button 
          onClick={startVoiceAssistant}
          disabled={isLoading}
          variant="secondary"
          size="sm"
          className="w-full bg-white/20 hover:bg-white/30 text-primary-foreground border-white/30"
          aria-label="Start AI Voice Assistant"
        >
          {isLoading ? (
            <>
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2" />
              Connecting...
            </>
          ) : (
            <>
              <Mic className="h-4 w-4 mr-2" />
              AI Voice Assistant
            </>
          )}
        </Button>
        
        <Button 
          onClick={initiatePhoneCall}
          variant="secondary"
          size="sm"
          className="w-full bg-white/10 hover:bg-white/20 text-primary-foreground border-white/20"
          aria-label="Call Now: (251) APPLY-AI"
        >
          <Phone className="h-4 w-4 mr-2" />
          Call: (251) APPLY-AI
        </Button>
      </CardContent>
    </Card>
  );
};

export default MobileVoiceSearchWidget;
