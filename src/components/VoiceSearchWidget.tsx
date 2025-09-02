import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Phone, Mic, Square, Move } from "lucide-react";
import { useConversation } from "@11labs/react";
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

  const conversation = useConversation({
    onConnect: () => {
      logger.info("Connected to ElevenLabs");
      setIsConnected(true);
      setIsLoading(false);
      toast({
        title: "Voice Connected",
        description: "You can now speak to start your job search",
      });
    },
    onDisconnect: (reason) => {
      logger.info("Disconnected from ElevenLabs", { reason });
      setIsConnected(false);
      setIsLoading(false);
      
      // Handle specific disconnection reasons
      if (reason && typeof reason === 'object') {
        const reasonString = (reason as any).reason || '';
        if (reasonString.includes('network') || reasonString.includes('timeout')) {
          toast({
            title: "Connection Lost",
            description: "Network connection was lost. Please try again.",
            variant: "destructive",
          });
        } else if (reasonString.includes('quota') || reasonString.includes('limit')) {
          toast({
            title: "Usage Limit Reached",
            description: "Voice service usage limit reached. Please try again later.",
            variant: "destructive",
          });
        }
      }
    },
    onError: (error) => {
      logger.error("ElevenLabs error", { error });
      setIsConnected(false);
      setIsLoading(false);
      toast({
        title: "Connection Error", 
        description: "Failed to connect to voice assistant",
        variant: "destructive",
      });
    },
    onMessage: (message) => {
      logger.debug("Received message", { message });
    }
  });

  const startVoiceSearch = async () => {
    // Prevent multiple simultaneous connection attempts
    if (isLoading || isConnected) {
      logger.debug("Connection already in progress or active");
      return;
    }

    try {
      setIsLoading(true);
      track('voice_widget_start');
      
      logger.info("Starting general job search session");
      
      // Check microphone permission status first
      try {
        const permissionStatus = await navigator.permissions.query({ name: 'microphone' as PermissionName });
        console.log('Microphone permission status:', permissionStatus.state);
        
        if (permissionStatus.state === 'denied') {
          throw new Error('Microphone access has been denied. Please enable microphone access in your browser settings and refresh the page.');
        }
      } catch (permError) {
        console.log('Permission API not supported, proceeding with getUserMedia');
      }
      
      // Request microphone permission
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Stop the stream immediately since we only needed it for permission check
      stream.getTracks().forEach(track => track.stop());
      
      // Ensure any existing session is ended before starting a new one
      try {
        await conversation.endSession();
        logger.debug("Ended any existing session");
      } catch (e) {
        // Ignore errors from ending non-existent sessions
        logger.debug("No existing session to end");
      }
      
      // Small delay to ensure cleanup is complete
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Get a signed URL for the job search agent
      const { data: urlData, error: urlError } = await supabase.functions.invoke('job-search-agent', {
        body: {}
      });

      if (urlError || !urlData?.signed_url) {
        throw new Error('Failed to get signed URL for voice search');
      }

      // Start conversation with signed URL by extracting agent ID
      const url = new URL(urlData.signed_url);
      const agentId = url.searchParams.get('agent_id') || "agent_3001k1v7zbqdf80txwzf51e209rm";
      
      await conversation.startSession({
        agentId: agentId
      });
      
      logger.info("General job search session started successfully");
      
    } catch (error: any) {
      logger.error("Error starting voice search", { error });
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
      logger.debug("No active session to stop");
      return;
    }

    try {
      logger.info("Stopping voice search session");
      track('voice_widget_stop');
      setIsLoading(true);
      
      await conversation.endSession();
      
      // Force state reset
      setIsConnected(false);
      setIsLoading(false);
      
      logger.info("Session stopped successfully");
      
    } catch (error) {
      logger.error("Error stopping voice search", { error });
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
        <div 
          className="p-1 hover:bg-accent/50 rounded cursor-grab active:cursor-grabbing transition-colors" 
          role="button"
          aria-label="Drag to move voice widget"
          tabIndex={0}
        >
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
