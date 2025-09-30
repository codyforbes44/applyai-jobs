import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Mic, Move } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { track } from "@/utils/analytics";
import { useIsMobile } from "@/hooks/use-mobile";
import { supabase } from "@/integrations/supabase/client";
import VoiceInterface from "./VoiceInterface";

interface VoiceWidgetProps {
  position?: "bottom-center" | "bottom-right";
}

export const VoiceWidget = ({ position = "bottom-center" }: VoiceWidgetProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [showVoiceInterface, setShowVoiceInterface] = useState(false);
  const { toast } = useToast();
  const isMobile = useIsMobile();

  const startVoiceAssistant = async () => {
    try {
      setIsLoading(true);
      console.log('🎯 Starting voice assistant...');
      
      // For desktop, use the in-app interface
      if (!isMobile) {
        try {
          await navigator.mediaDevices.getUserMedia({ audio: true });
          setShowVoiceInterface(true);
          track('voice_assistant_started', { 
            type: 'in_app_webrtc',
            device: 'desktop'
          });
        } catch (micError) {
          toast({
            title: "Microphone Access Required",
            description: "Please allow microphone access to use the voice assistant.",
            variant: "destructive",
          });
        }
      } else {
        // For mobile, try to connect to job search agent via ElevenLabs directly
        try {
          const { data, error } = await supabase.functions.invoke('job-search-agent', {
            body: { mode: 'voice_search' }
          });

          if (error) throw error;

          if (data?.signed_url) {
            // Open ElevenLabs in new tab for mobile
            window.open(data.signed_url, '_blank');
            track('voice_assistant_started', { 
              type: 'elevenlabs_external',
              device: 'mobile'
            });
          } else {
            throw new Error('No signed URL received');
          }
        } catch (error) {
          console.error('❌ Failed to connect to voice search:', error);
          toast({
            title: "Voice Search Error",
            description: "Could not connect to voice search. Please try again.",
            variant: "destructive"
          });
        }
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

  // Desktop version (floating widget)
  const getPositionStyle = () => {
    return position === "bottom-right" 
      ? { position: 'fixed' as const, bottom: '2rem', right: '2rem', zIndex: 50 }
      : { position: 'fixed' as const, bottom: '3rem', left: '50%', transform: 'translateX(-50%)', zIndex: 50 };
  };

  return (
    <>
      {/* Mobile version (direct dial numbers) */}
      {isMobile ? (
        <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50 w-80 bg-gradient-to-r from-primary/95 to-primary-glow/95 text-primary-foreground shadow-xl border-primary/20 rounded-lg animate-in slide-in-from-bottom-2">
          <div className="p-4 space-y-3">
            <div className="text-center mb-3">
              <h3 className="font-semibold text-white mb-1">Voice AI Support</h3>
              <p className="text-xs text-primary-foreground/80">Call directly for instant voice assistance</p>
            </div>
            
            <div className="space-y-2">
              <a 
                href="tel:+14782427759" 
                className="block w-full p-3 bg-white/20 hover:bg-white/30 rounded-lg border border-white/30 transition-colors"
              >
                <div className="text-center">
                  <div className="font-semibold text-white">Voice Interview</div>
                  <div className="text-sm text-primary-foreground/90">+1 478 242 7759</div>
                </div>
              </a>
              
              <a 
                href="tel:+12512775924" 
                className="block w-full p-3 bg-white/20 hover:bg-white/30 rounded-lg border border-white/30 transition-colors"
              >
                <div className="text-center">
                  <div className="font-semibold text-white">Voice Job Search</div>
                  <div className="text-sm text-primary-foreground/90">+1 251 277 5924</div>
                </div>
              </a>
            </div>
          </div>
        </div>
      ) : (
        /* Desktop version (floating widget) */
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
              aria-label={isLoading ? "Starting voice assistant..." : "Start voice assistant"}
            >
              {isLoading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              ) : (
                <Mic className="h-5 w-5" />
              )}
            </Button>
            
            <div className="flex-1 text-sm pr-3">
              <div className={`font-semibold ${isLoading ? 'text-orange-200' : 'text-white'}`}>
                {isLoading ? 'Starting...' : 'Voice Assistant'}
              </div>
              <div className="text-xs text-white/80">
                {isLoading ? 'Please wait...' : 'In-app voice chat'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Voice Interface Modal */}
      {showVoiceInterface && (
        <VoiceInterface onClose={() => setShowVoiceInterface(false)} />
      )}
    </>
  );
};