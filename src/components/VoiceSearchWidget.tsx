import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Phone, Mic, Square, Move } from "lucide-react";
import { useConversation } from "@11labs/react";
import { useToast } from "@/components/ui/use-toast";
import { track } from "@/utils/analytics";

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
  const conversation = useConversation({
    onConnect: () => {
      console.log("Voice Widget: Connected to ElevenLabs");
      setIsConnected(true);
      setIsLoading(false);
      toast({
        title: "Voice Connected",
        description: "You can now speak to start your job search",
      });
    },
    onDisconnect: () => {
      console.log("Voice Widget: Disconnected from ElevenLabs");
      setIsConnected(false);
      setIsLoading(false);
    },
    onError: (error) => {
      console.error("Voice Widget: ElevenLabs error:", error);
      setIsConnected(false);
      setIsLoading(false);
      toast({
        title: "Connection Error", 
        description: "Failed to connect to voice assistant",
        variant: "destructive",
      });
    },
    onMessage: (message) => {
      console.log("Voice Widget: Received message:", message);
    }
  });

  const startVoiceSearch = async () => {
    // Prevent multiple simultaneous connection attempts
    if (isLoading || isConnected) {
      console.log("Voice Widget: Connection already in progress or active");
      return;
    }

    try {
      setIsLoading(true);
      track('voice_widget_start');
      
      console.log("Voice Widget: Starting voice search session");
      
      // Request microphone permission first
      await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Ensure any existing session is ended before starting a new one
      try {
        await conversation.endSession();
        console.log("Voice Widget: Ended any existing session");
      } catch (e) {
        // Ignore errors from ending non-existent sessions
        console.log("Voice Widget: No existing session to end");
      }
      
      // Small delay to ensure cleanup is complete
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Start conversation with the agent for general job search
      await conversation.startSession({
        agentId: "agent_3001k1v7zbqdf80txwzf51e209rm",
        overrides: {
          agent: {
            prompt: {
              prompt: `You are Sarah, an AI job location specialist for AI Apply. Your primary role is to help candidates FIND and LOCATE job opportunities that match their interests and qualifications.

IMPORTANT: This is a JOB LOCATION SERVICE - you help people find jobs of interest, not conduct interviews.

YOUR MISSION:
- Help candidates identify job opportunities that align with their career goals
- Understand their job search criteria and preferences  
- Guide them to relevant job listings and opportunities
- Provide job search assistance and career guidance

CONVERSATION APPROACH:
1. Welcome them to AI Apply's job location service
2. Ask about their job search goals and target positions
3. Gather key criteria: industry, role type, experience level, location, salary expectations
4. Collect their professional background and skills
5. Get contact information for job match notifications
6. Explain how they'll receive personalized job recommendations

TONE: Helpful, professional, and focused on job discovery. Keep conversations efficient and goal-oriented.

Your goal is to help them LOCATE jobs of interest, not to interview them for specific positions.`
            },
            language: "en",
          },
        }
      });
      
      console.log("Voice Widget: Session started successfully");
      
    } catch (error: any) {
      console.error("Voice Widget: Error starting voice search:", error);
      setIsLoading(false);
      setIsConnected(false);
      track('voice_widget_error', { name: error?.name });
      
      if (error.name === 'NotAllowedError') {
        toast({ 
          title: "Microphone Access Required", 
          description: "Please allow microphone access to use voice search", 
          variant: "destructive" 
        });
      } else {
        toast({ 
          title: "Error", 
          description: "Failed to start voice search. Please try again.", 
          variant: "destructive" 
        });
      }
    }
  };

  const stopVoiceSearch = async () => {
    if (!isConnected) {
      console.log("Voice Widget: No active session to stop");
      return;
    }

    try {
      console.log("Voice Widget: Stopping voice search session");
      track('voice_widget_stop');
      setIsLoading(true);
      
      await conversation.endSession();
      
      // Force state reset
      setIsConnected(false);
      setIsLoading(false);
      
      console.log("Voice Widget: Session stopped successfully");
      
    } catch (error) {
      console.error("Voice Widget: Error stopping voice search:", error);
      // Force state reset even if there's an error
      setIsConnected(false);
      setIsLoading(false);
    }
  };

  const { status, isSpeaking } = conversation;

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
      <div className="bg-background/95 backdrop-blur-sm rounded-full shadow-lg border border-border/50 p-2 flex items-center gap-3 min-w-[180px] select-none">
        {/* Drag handle */}
        <div className="p-1 hover:bg-accent/50 rounded cursor-grab active:cursor-grabbing transition-colors" aria-label="Drag to move voice widget">
          <Move className="h-3 w-3 text-muted-foreground" />
        </div>
        
        <Button
          onClick={isConnected ? stopVoiceSearch : startVoiceSearch}
          disabled={isLoading}
          onMouseDown={(e) => e.stopPropagation()} // Prevent drag when clicking button
          className={`relative h-12 w-12 rounded-full p-0 transition-all duration-300 ${
            isConnected 
              ? "bg-destructive hover:bg-destructive/90" 
              : "bg-primary hover:bg-primary/90"
          } ${isSpeaking ? "animate-pulse" : ""}`}
        >
          {isLoading ? (
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary-foreground border-r-transparent" />
          ) : isConnected ? (
            <Square className="h-5 w-5 text-primary-foreground" />
          ) : (
            <Mic className="h-5 w-5 text-primary-foreground animate-pulse" />
          )}
          
          {/* Pulsing ring when speaking */}
          {isSpeaking && (
            <div className="absolute inset-0 rounded-full bg-primary/30 animate-ping" />
          )}
        </Button>
        
        <div className="flex-1 text-sm pr-3">
          <div className="font-medium text-foreground">
            {isConnected ? (
              isSpeaking ? "Listening..." : "Tap to stop"
            ) : (
              "Search Jobs By Voice"
            )}
          </div>
          {customPosition && (
            <button 
              onClick={resetPosition}
              onMouseDown={(e) => e.stopPropagation()}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Reset position
            </button>
          )}
        </div>
      </div>
      
      {/* Status indicator */}
      {isConnected && (
        <div className="absolute -top-2 -right-2 h-4 w-4 bg-success rounded-full animate-pulse" />
      )}
    </div>
  );
};
