import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Mic, X, Loader2, Phone } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { createComponentLogger } from "@/utils/logger";
import { useIsMobile, useIsTablet } from "@/hooks/use-mobile";

const logger = createComponentLogger('FloatingCTA');

export const FloatingCTA = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();
  const isNonDesktop = isMobile || isTablet;

  useEffect(() => {
    const handleScroll = () => {
      // Show after scrolling 600px
      if (window.scrollY > 600 && !isDismissed) {
        setIsVisible(true);
      } else if (window.scrollY <= 600) {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isDismissed]);

  const handleVoiceSearch = () => {
    if (isNonDesktop) {
      // Direct phone call for mobile/tablet
      window.location.href = "tel:+12512775924";
    } else {
      // Desktop: use voice connect
      startVoiceJobSearch();
    }
  };

  const startVoiceJobSearch = async () => {
    try {
      setIsStarting(true);
      logger.info('Starting voice job search');
      
      // Request microphone permission first
      await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Get signed URL for conversational job search agent
      const { data, error } = await supabase.functions.invoke('voice-job-search', {
        body: { 
          action: 'start',
          mode: 'exploratory' // No specific job, just conversational search
        }
      });

      if (error) throw error;

      if (data?.signed_url) {
        // Open AI voice agent in modal or redirect
        window.open(data.signed_url, 'AI Job Search', 'width=600,height=800,popup');
        
        toast({
          title: "🎙️ Voice Agent Started",
          description: "Chat with our AI to explore job opportunities",
        });
      } else {
        throw new Error('No signed URL received');
      }
    } catch (error) {
      logger.error('Error starting voice search', { error });
      toast({
        title: "Connection Error",
        description: error instanceof Error && error.message.includes('Permission denied')
          ? "Microphone access is required for voice search"
          : "Failed to start voice agent. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsStarting(false);
    }
  };

  if (!isVisible || isDismissed) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-fade-in">
      <div className="bg-gradient-to-br from-primary/10 to-primary-hover/10 backdrop-blur-lg border border-primary/20 shadow-2xl rounded-xl p-5 max-w-sm relative">
        <button
          onClick={() => setIsDismissed(true)}
          className="absolute -top-2 -right-2 w-7 h-7 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center hover:bg-destructive/90 transition-colors shadow-lg"
          aria-label="Dismiss"
        >
          <X className="h-4 w-4" />
        </button>
        
        <div className="mb-4">
          <h4 className="font-bold text-base mb-2 flex items-center gap-2">
            <Mic className="h-5 w-5 text-primary animate-pulse" />
            Talk to Our AI Job Agent
          </h4>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Start a voice conversation to explore opportunities. No application needed - just chat naturally about what you're looking for.
          </p>
        </div>
        
        <Button 
          onClick={handleVoiceSearch}
          disabled={isStarting}
          size="lg"
          className="w-full bg-gradient-to-r from-primary to-primary-hover hover:from-primary-hover hover:to-primary shadow-lg"
        >
          {isNonDesktop ? (
            <>
              <Phone className="h-5 w-5 mr-2" />
              Call for Voice Job Search
            </>
          ) : isStarting ? (
            <>
              <Loader2 className="h-5 w-5 mr-2 animate-spin" />
              Connecting...
            </>
          ) : (
            <>
              <Mic className="h-5 w-5 mr-2" />
              Start Voice Job Search
            </>
          )}
        </Button>
        
        <p className="text-[10px] text-muted-foreground mt-3 text-center">
          💬 {isNonDesktop ? 'Call to explore jobs and opportunities' : 'Explore jobs, get recommendations, or apply - all through conversation'}
        </p>
      </div>
    </div>
  );
};
