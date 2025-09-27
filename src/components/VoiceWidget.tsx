import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Mic, Move } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { track } from "@/utils/analytics";
import { supabase } from "@/integrations/supabase/client";
import { useIsMobile } from "@/hooks/use-mobile";

interface VoiceWidgetProps {
  position?: "bottom-center" | "bottom-right";
}

export const VoiceWidget = ({ position = "bottom-center" }: VoiceWidgetProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const isMobile = useIsMobile();

  const startVoiceAssistant = async () => {
    try {
      setIsLoading(true);
      console.log('🎯 Starting voice assistant...');
      
      // Call the job-search-agent function via Supabase
      const { data, error } = await supabase.functions.invoke('job-search-agent', {
        body: { mode: 'job-search' }
      });

      if (error) {
        console.error('Supabase function error:', error);
        throw new Error(error.message || 'Failed to connect to voice assistant');
      }

      if (data?.signed_url) {
        console.log('✅ Got signed URL, redirecting to voice assistant');
        // Navigate to ElevenLabs conversation
        window.location.href = data.signed_url;
        
        toast({
          title: "Voice Assistant Ready",
          description: "Redirecting to AI voice assistant for job search help.",
        });
        
        track('voice_assistant_started', { 
          type: 'job_search',
          device: isMobile ? 'mobile' : 'desktop'
        });
      } else {
        throw new Error('No signed URL received from voice assistant service');
      }
    } catch (error) {
      console.error('❌ Voice assistant error:', error);
      toast({
        title: "Voice Assistant Error",
        description: error instanceof Error ? error.message : "Failed to start voice assistant",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Mobile version (card style)
  if (isMobile) {
    return (
      <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50 w-80 bg-gradient-to-r from-primary/95 to-primary-glow/95 text-primary-foreground shadow-xl border-primary/20 rounded-lg animate-in slide-in-from-bottom-2">
        <div className="p-4 space-y-3">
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
          
          <div className="text-center text-sm text-primary-foreground/80">
            Talk to our AI to find your perfect job
          </div>
        </div>
      </div>
    );
  }

  // Desktop version (floating widget)
  const getPositionStyle = () => {
    return position === "bottom-right" 
      ? { position: 'fixed' as const, bottom: '2rem', right: '2rem', zIndex: 50 }
      : { position: 'fixed' as const, bottom: '3rem', left: '50%', transform: 'translateX(-50%)', zIndex: 50 };
  };

  return (
    <div 
      className="hidden md:block rounded-xl"
      style={getPositionStyle()}
    >
      <div className="bg-gradient-to-r from-primary/95 to-primary-glow/95 backdrop-blur-sm rounded-full shadow-xl border border-primary/30 p-2 flex items-center gap-3 min-w-[200px] select-none animate-pulse-glow">
        <div 
          className="p-1 hover:bg-white/20 rounded transition-colors" 
          role="button"
          aria-label="Voice assistant widget"
          tabIndex={0}
        >
          <Move className="h-3 w-3 text-white/80" />
        </div>
        
        <Button
          onClick={startVoiceAssistant}
          disabled={isLoading}
          className={`relative h-12 w-12 rounded-full p-0 transition-all duration-300 shadow-lg ${
            isLoading 
              ? 'bg-orange-500 text-white cursor-not-allowed animate-pulse' 
              : 'bg-white hover:bg-white/90 text-primary shadow-white/20'
          }`}
          aria-label={isLoading ? "Connecting to voice assistant..." : "Start voice assistant"}
        >
          {isLoading ? (
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          ) : (
            <Mic className="h-5 w-5" />
          )}
        </Button>
        
        <div className="flex-1 text-sm pr-3">
          <div className={`font-semibold ${isLoading ? 'text-orange-200' : 'text-white'}`}>
            {isLoading ? 'Connecting...' : 'Voice Assistant'}
          </div>
          <div className="text-xs text-white/80">
            {isLoading ? 'Please wait...' : 'Click to start job search'}
          </div>
        </div>
      </div>
    </div>
  );
};