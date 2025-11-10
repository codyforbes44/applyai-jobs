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
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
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

  const handleVoiceSearch = async () => {
    // Use voice connect for all devices
    await startVoiceJobSearch();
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
        // Store URL and open in lightbox
        setSignedUrl(data.signed_url);
        
        toast({
          title: "🎙️ Voice Agent Started",
          description: "Chat with our AI to explore job opportunities",
        });
      } else {
        throw new Error('No signed URL received');
      }
    } catch (error) {
      logger.error('Error starting voice search', { error });
      
      let errorMessage = "Failed to start voice agent. Please try again.";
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
      setIsStarting(false);
    }
  };

  if (!isVisible || isDismissed) return null;

  // Full-screen lightbox when voice session is active
  if (signedUrl) {
    return (
      <div className="fixed inset-0 z-50 bg-background">
        <div className="h-full flex flex-col">
          <div className="flex items-center justify-between p-4 border-b bg-background/95 backdrop-blur">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 bg-success rounded-full animate-pulse" />
              <span className="text-sm font-medium">Voice Job Search Active</span>
            </div>
            <Button 
              onClick={() => setSignedUrl(null)}
              variant="destructive"
              size="sm"
            >
              <X className="h-4 w-4 mr-2" />
              End Session
            </Button>
          </div>
          
          {/* ElevenLabs Widget Container */}
          <div className="flex-1 w-full flex items-center justify-center p-8">
            <div 
              ref={(el) => {
                if (el && signedUrl && !el.querySelector('elevenlabs-convai')) {
                  // Function to initialize widget after custom element is defined
                  const initializeWidget = async () => {
                    try {
                      // Wait for custom element to be defined
                      await customElements.whenDefined('elevenlabs-convai');
                      logger.info('Custom element elevenlabs-convai is defined');
                      
                      const widget = document.createElement('elevenlabs-convai');
                      widget.setAttribute('signed-url', signedUrl);
                      widget.setAttribute('variant', 'expanded');
                      el.appendChild(widget);
                      logger.info('ElevenLabs widget initialized successfully');
                    } catch (error) {
                      logger.error('Failed to initialize widget', error);
                      toast({
                        title: "Widget Error",
                        description: "Failed to initialize voice interface. Please try again.",
                        variant: "destructive"
                      });
                    }
                  };

                  // Check if script is already loaded
                  const existingScript = document.querySelector('script[src*="convai-widget-embed"]');
                  
                  if (existingScript) {
                    // Script exists, wait for element definition and initialize
                    initializeWidget();
                  } else {
                    // Load script first
                    const script = document.createElement('script');
                    script.src = 'https://unpkg.com/@elevenlabs/convai-widget-embed';
                    script.async = true;
                    script.type = 'text/javascript';
                    
                    script.onload = () => {
                      logger.info('ElevenLabs script loaded successfully');
                      // Wait a bit for script to register the custom element
                      setTimeout(() => {
                        initializeWidget();
                      }, 100);
                    };
                    
                    script.onerror = () => {
                      logger.error('Failed to load ElevenLabs script');
                      toast({
                        title: "Widget Load Error",
                        description: "Failed to load voice interface. Please check your connection and try again.",
                        variant: "destructive"
                      });
                    };
                    
                    document.body.appendChild(script);
                  }
                }
              }}
              className="w-full max-w-4xl h-full"
            />
          </div>
        </div>
      </div>
    );
  }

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
          {isStarting ? (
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
          💬 Explore jobs, get recommendations, or apply - all through conversation
        </p>
      </div>
    </div>
  );
};
