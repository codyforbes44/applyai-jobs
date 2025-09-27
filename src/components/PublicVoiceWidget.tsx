import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Mic, Move } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { track } from "@/utils/analytics";

export const PublicVoiceWidget = ({ position = "bottom-center" }: { position?: "bottom-center" | "bottom-right" }) => {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const startPublicVoiceSearch = async () => {
    try {
      setIsLoading(true);
      console.log('🎯 Starting public voice search...');
      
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
            // Open ElevenLabs conversation in new window/tab
            const conversationWindow = window.open(data.signed_url, '_blank', 'width=800,height=600');
            
            if (conversationWindow) {
              toast({
                title: "Voice Assistant Ready",
                description: "AI voice assistant opened in new window for job search help.",
              });
              
              track('voice_search_started', { type: 'public', authenticated: false, method: 'supabase_function' });
              return;
            }
          }
        }
      } catch (funcError) {
        console.warn('Supabase function failed, trying direct agent:', funcError);
      }
      
      // Fallback to direct ElevenLabs agent URL
      const agentUrl = "https://elevenlabs.io/convai/conversation/agent_1601k29edesvfd397t2bwesx5me1";
      
      // Open ElevenLabs conversation in new window/tab
      const conversationWindow = window.open(agentUrl, '_blank', 'width=800,height=600');
      
      if (conversationWindow) {
        toast({
          title: "Voice Assistant Ready",
          description: "AI voice assistant opened in new window for job search help.",
        });
        
        track('voice_search_started', { type: 'public', authenticated: false, method: 'direct_agent' });
      } else {
        throw new Error('Please allow pop-ups to use the voice assistant');
      }
    } catch (error) {
      console.error('❌ Public voice search error:', error);
      toast({
        title: "Voice Search Error",
        description: error instanceof Error ? error.message : "Failed to start voice search",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Determine position styling
  const getPositionStyle = () => {
    return position === "bottom-right" 
      ? { position: 'fixed' as const, bottom: '2rem', right: '2rem', zIndex: 50 }
      : { position: 'fixed' as const, bottom: '3rem', left: '50%', transform: 'translateX(-50%)', zIndex: 50 };
  };

  return (
    <div 
      className="hidden md:block cursor-pointer rounded-xl animate-pulse-glow"
      style={getPositionStyle()}
    >
      <div className="bg-gradient-to-r from-primary/95 to-primary-glow/95 backdrop-blur-sm rounded-full shadow-xl border border-primary/30 p-2 flex items-center gap-3 min-w-[200px] select-none">
        {/* Drag handle */}
        <div 
          className="p-1 hover:bg-white/20 rounded transition-colors" 
          role="button"
          aria-label="Voice widget"
          tabIndex={0}
        >
          <Move className="h-3 w-3 text-white/80" />
        </div>
        
        <Button
          onClick={startPublicVoiceSearch}
          disabled={isLoading}
          className={`relative h-12 w-12 rounded-full p-0 transition-all duration-300 shadow-lg ${
            isLoading 
              ? 'bg-orange-500 text-white cursor-not-allowed animate-pulse' 
              : 'bg-white hover:bg-white/90 text-primary shadow-white/20'
          }`}
          aria-label={isLoading ? "Connecting..." : "Start voice assistant"}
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