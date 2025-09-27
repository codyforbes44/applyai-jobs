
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
    // Add direct call parameter to bypass incallservice acknowledgment
    window.location.href = `tel:${PHONE_NUMBER}?direct=true`;
    track('direct_phone_call', { number: PHONE_NUMBER, bypass_acknowledgment: true });
  };

  const startVoiceAssistant = async () => {
    try {
      setIsLoading(true);
      console.log('📱 Starting mobile voice assistant...');
      
      // Try to use job-search-agent first, fallback to direct URL if needed
      try {
        const response = await fetch('https://shfmhmreawwfjbaeiogp.functions.supabase.co/job-search-agent', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ mode: 'job-search' })
        });

        if (response.ok) {
          const data = await response.json();
          if (data.signed_url) {
            // Navigate to ElevenLabs conversation
            window.location.href = data.signed_url;
            
            toast({
              title: "Voice Assistant Ready",
              description: "Redirecting to AI voice assistant for job search help.",
            });
            
            track('voice_search_started', { type: 'general', device: 'mobile', method: 'supabase_function' });
            return;
          }
        }
      } catch (funcError) {
        console.warn('Supabase function failed, trying direct agent:', funcError);
      }
      
      // Fallback to direct ElevenLabs agent URL
      const agentUrl = "https://elevenlabs.io/convai/conversation/agent_1601k29edesvfd397t2bwesx5me1";
      window.location.href = agentUrl;
      
      toast({
        title: "Voice Assistant Ready", 
        description: "Redirecting to AI voice assistant for job search help.",
      });
      
      track('voice_search_started', { type: 'general', device: 'mobile', method: 'direct_agent' });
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
    <Card className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50 w-80 bg-gradient-to-r from-primary/95 to-primary-glow/95 text-primary-foreground shadow-xl border-primary/20 animate-in slide-in-from-bottom-2 animate-pulse-glow">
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
