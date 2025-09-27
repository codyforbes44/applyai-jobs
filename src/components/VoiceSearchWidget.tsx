import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Phone, Mic, Square, Move } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { track } from "@/utils/analytics";
import { supabase } from "@/integrations/supabase/client";
import { createComponentLogger } from "@/utils/logger";

const logger = createComponentLogger('VoiceSearchWidget');

export const VoiceSearchWidget = ({ position = "bottom-center" }: { position?: "bottom-center" | "bottom-right" }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [customPosition, setCustomPosition] = useState<{ x: number; y: number } | null>(null);
  const { toast } = useToast();
  const widgetRef = useRef<HTMLDivElement>(null);

  // Load saved position from localStorage on mount
  useEffect(() => {
    try {
      if (typeof window === 'undefined') return;
      const savedPosition = window.localStorage.getItem('voiceWidgetPosition');
      if (savedPosition) setCustomPosition(JSON.parse(savedPosition));
    } catch {}
  }, []);

  // Save position to localStorage when it changes
  useEffect(() => {
    try {
      if (typeof window === 'undefined' || !customPosition) return;
      window.localStorage.setItem('voiceWidgetPosition', JSON.stringify(customPosition));
    } catch {}
  }, [customPosition]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!widgetRef.current) return;
    setIsDragging(true);
    const rect = widgetRef.current.getBoundingClientRect();
    setDragOffset({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    track('voice_widget_drag_start');
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    
    const newX = e.clientX - dragOffset.x;
    const newY = e.clientY - dragOffset.y;
    
    // Keep widget within viewport bounds
    const maxX = window.innerWidth - 200; // widget width
    const maxY = window.innerHeight - 80; // widget height
    
    setCustomPosition({
      x: Math.max(0, Math.min(newX, maxX)),
      y: Math.max(0, Math.min(newY, maxY))
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    track('voice_widget_drag_end', { pos: customPosition });
  };
  
  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragOffset]);

  const resetPosition = () => {
    setCustomPosition(null);
    try { if (typeof window !== 'undefined') window.localStorage.removeItem('voiceWidgetPosition'); } catch {}
  };

  const startVoiceSearch = async () => {
    try {
      setIsLoading(true);
      console.log('🎯 Starting general voice search...');
      
      // Call ElevenLabs job search agent function
      const { data, error } = await supabase.functions.invoke('job-search-agent', {
        body: { mode: 'job-search' }
      });

      if (error) throw error;

      if (data?.signed_url) {
        // Open ElevenLabs conversation in new window/tab
        const conversationWindow = window.open(data.signed_url, '_blank', 'width=800,height=600');
        
        toast({
          title: "Voice Assistant Ready",
          description: "AI voice assistant opened in new window for job search help.",
        });
        
        track('voice_search_started', { type: 'general' });
        setIsConnected(true);
      } else {
        throw new Error('Failed to get voice assistant URL');
      }
    } catch (error) {
      console.error('❌ Voice search error:', error);
      toast({
        title: "Voice Search Error",
        description: error instanceof Error ? error.message : "Failed to start voice search",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const stopVoiceSearch = async () => {
    setIsConnected(false);
    setIsLoading(false);
  };

  // Determine position styling
  const getPositionStyle = () => {
    if (customPosition) {
      return {
        position: 'fixed' as const,
        left: `${customPosition.x}px`,
        top: `${customPosition.y}px`,
        transform: 'none',
        zIndex: 50
      };
    }
    
    return position === "bottom-right" 
      ? { position: 'fixed' as const, bottom: '2rem', right: '2rem', zIndex: 50 }
      : { position: 'fixed' as const, bottom: '3rem', left: '50%', transform: 'translateX(-50%)', zIndex: 50 };
  };

  return (
    <div 
      ref={widgetRef}
      className={`hidden md:block ${isDragging ? 'cursor-grabbing ring-2 ring-primary/30' : 'cursor-grab'} rounded-xl`}
      style={getPositionStyle()}
      onMouseDown={handleMouseDown}
    >
      <div className="bg-gradient-to-r from-primary/95 to-primary-glow/95 backdrop-blur-sm rounded-full shadow-xl border border-primary/30 p-2 flex items-center gap-3 min-w-[200px] select-none animate-pulse-glow">
        {/* Drag handle */}
        <div 
          className="p-1 hover:bg-white/20 rounded cursor-grab active:cursor-grabbing transition-colors" 
          role="button"
          aria-label="Drag to move voice widget"
          tabIndex={0}
        >
          <Move className="h-3 w-3 text-white/80" />
        </div>
        
        <Button
          onClick={startVoiceSearch}
          disabled={isLoading}
          onMouseDown={(e) => e.stopPropagation()}
          className={`relative h-12 w-12 rounded-full p-0 transition-all duration-300 shadow-lg ${
            isConnected 
              ? 'bg-green-500 hover:bg-green-600 text-white animate-pulse' 
              : isLoading 
                ? 'bg-orange-500 text-white cursor-not-allowed animate-pulse' 
                : 'bg-white hover:bg-white/90 text-primary shadow-white/20'
          }`}
          aria-label={isConnected ? "Voice assistant active" : isLoading ? "Connecting..." : "Start voice assistant"}
        >
          {isLoading ? (
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : isConnected ? (
            <Mic className="h-5 w-5 animate-pulse" />
          ) : (
            <Mic className="h-5 w-5" />
          )}
        </Button>
        
        <div className="flex-1 text-sm pr-3">
          <div className={`font-semibold ${isConnected ? 'text-green-200' : isLoading ? 'text-orange-200' : 'text-white'}`}>
            {isConnected ? 'Assistant Active' : isLoading ? 'Connecting...' : 'Voice Assistant'}
          </div>
          <div className="text-xs text-white/80">
            {isConnected ? 'Click to open assistant' : isLoading ? 'Please wait...' : 'Click to start job search'}
          </div>
          {customPosition && (
            <button 
              onClick={resetPosition}
              onMouseDown={(e) => e.stopPropagation()}
              className="text-xs text-white/60 hover:text-white transition-colors"
            >
              Reset position
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
