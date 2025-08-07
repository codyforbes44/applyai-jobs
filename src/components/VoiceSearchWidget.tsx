import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Phone, Mic, Square, Move } from "lucide-react";
import { useConversation } from "@11labs/react";
import { useToast } from "@/components/ui/use-toast";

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
    const savedPosition = localStorage.getItem('voiceWidgetPosition');
    if (savedPosition) {
      setCustomPosition(JSON.parse(savedPosition));
    }
  }, []);

  // Save position to localStorage when it changes
  useEffect(() => {
    if (customPosition) {
      localStorage.setItem('voiceWidgetPosition', JSON.stringify(customPosition));
    }
  }, [customPosition]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!widgetRef.current) return;
    
    setIsDragging(true);
    const rect = widgetRef.current.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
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
    localStorage.removeItem('voiceWidgetPosition');
  };

  const conversation = useConversation({
    onConnect: () => {
      console.log("Connected to ElevenLabs");
      setIsConnected(true);
      setIsLoading(false);
      toast({
        title: "Voice Connected",
        description: "You can now speak to start your job search",
      });
    },
    onDisconnect: () => {
      console.log("Disconnected from ElevenLabs");
      setIsConnected(false);
      setIsLoading(false);
    },
    onError: (error) => {
      console.error("ElevenLabs error:", error);
      setIsLoading(false);
      toast({
        title: "Connection Error", 
        description: "Failed to connect to voice assistant",
        variant: "destructive",
      });
    },
    onMessage: (message) => {
      console.log("Received message:", message);
    }
  });

  const startVoiceSearch = async () => {
    try {
      setIsLoading(true);
      
      // Request microphone permission first
      await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Start conversation with the agent
      await conversation.startSession({
        agentId: "agent_3001k1v7zbqdf80txwzf51e209rm"
      });
      
    } catch (error) {
      console.error("Error starting voice search:", error);
      setIsLoading(false);
      
      if (error.name === 'NotAllowedError') {
        toast({
          title: "Microphone Access Required",
          description: "Please allow microphone access to use voice search",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to start voice search. Please try again.",
          variant: "destructive",
        });
      }
    }
  };

  const stopVoiceSearch = async () => {
    try {
      await conversation.endSession();
    } catch (error) {
      console.error("Error stopping voice search:", error);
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
      className={`hidden md:block ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      style={getPositionStyle()}
      onMouseDown={handleMouseDown}
    >
      <div className="bg-background/95 backdrop-blur-sm rounded-full shadow-lg border border-border/50 p-2 flex items-center gap-3 min-w-[180px] select-none">
        {/* Drag handle */}
        <div className="p-1 hover:bg-accent/50 rounded cursor-grab active:cursor-grabbing transition-colors">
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
