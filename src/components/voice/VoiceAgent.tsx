import { useEffect, useCallback, useState, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface VoiceAgentProps {
  onEnd?: () => void;
  jobContext?: string;
}

export const VoiceAgent = ({ onEnd, jobContext }: VoiceAgentProps) => {
  const { toast } = useToast();
  const [isInitializing, setIsInitializing] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<HTMLElement | null>(null);

  // Load ElevenLabs widget script
  useEffect(() => {
    const existingScript = document.querySelector('script[src*="convai-widget-embed"]');
    if (existingScript) {
      setScriptLoaded(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/@elevenlabs/convai-widget-embed';
    script.async = true;
    
    script.onload = () => {
      console.log('ElevenLabs widget script loaded');
      setScriptLoaded(true);
    };
    
    script.onerror = () => {
      console.error('Failed to load ElevenLabs widget script');
      toast({
        title: "Script Load Error",
        description: "Failed to load voice widget. Please refresh the page.",
        variant: "destructive",
      });
    };

    document.head.appendChild(script);

    return () => {
      // Don't remove script on unmount to avoid reloading
    };
  }, [toast]);

  const startConversation = useCallback(async () => {
    if (!scriptLoaded) {
      toast({
        title: "Loading...",
        description: "Voice widget is still loading. Please wait.",
      });
      return;
    }

    try {
      setIsInitializing(true);

      // Request microphone permission first
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop()); // Stop immediately, just checking permission

      // Get signed URL from backend
      const { data, error } = await supabase.functions.invoke('elevenlabs-signed-url', {
        body: {}
      });

      if (error) throw error;

      if (!data?.signed_url) {
        throw new Error('No signed URL received');
      }

      setConversationId(data.conversation_id);

      // Create the widget element
      if (containerRef.current) {
        const widget = document.createElement('elevenlabs-convai') as HTMLElement;
        widget.setAttribute('signed-url', data.signed_url);
        widget.setAttribute('variant', 'expanded');
        
        // Add event listeners
        widget.addEventListener('connected', () => {
          console.log('Voice agent connected');
          setIsConnected(true);
          setIsInitializing(false);
          toast({
            title: "Connected",
            description: "Voice agent is ready. Start speaking!",
          });
        });

        widget.addEventListener('disconnected', () => {
          console.log('Voice agent disconnected');
          setIsConnected(false);
          setIsSpeaking(false);
        });

        widget.addEventListener('error', (e: any) => {
          console.error('Voice agent error:', e);
          setIsInitializing(false);
          setIsSpeaking(false);
          toast({
            title: "Connection Error",
            description: "There was an issue with the voice connection.",
            variant: "destructive",
          });
        });

        // Listen for speaking events
        widget.addEventListener('audio-start', () => {
          console.log('AI started speaking');
          setIsSpeaking(true);
        });

        widget.addEventListener('audio-end', () => {
          console.log('AI stopped speaking');
          setIsSpeaking(false);
        });

        // Alternative event names that might be used
        widget.addEventListener('speaking', () => {
          console.log('AI is speaking');
          setIsSpeaking(true);
        });

        widget.addEventListener('speaking-stopped', () => {
          console.log('AI stopped speaking');
          setIsSpeaking(false);
        });

        containerRef.current.appendChild(widget);
        widgetRef.current = widget;
      }

      // Set connected after a short delay if no error occurs
      setTimeout(() => {
        if (!widgetRef.current) return;
        setIsConnected(true);
        setIsInitializing(false);
      }, 2000);

    } catch (error: any) {
      console.error('Failed to start conversation:', error);
      setIsInitializing(false);

      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        toast({
          title: "Microphone Access Required",
          description: "Please allow microphone access to use voice features.",
          variant: "destructive",
        });
      } else if (error.code === 'RATE_LIMIT_EXCEEDED') {
        toast({
          title: "Rate Limit Exceeded",
          description: "You've reached the maximum number of voice sessions. Please try again later.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Connection Failed",
          description: error.message || "Unable to start voice agent. Please try again.",
          variant: "destructive",
        });
      }
    }
  }, [scriptLoaded, toast]);

  const endConversation = useCallback(async () => {
    try {
      // Remove the widget
      if (widgetRef.current && containerRef.current) {
        containerRef.current.removeChild(widgetRef.current);
        widgetRef.current = null;
      }

      setIsConnected(false);
      
      // Update conversation end time in database
      if (conversationId) {
        await supabase
          .from('voice_conversations')
          .update({ ended_at: new Date().toISOString() })
          .eq('conversation_id', conversationId);
      }

      toast({
        title: "Session Ended",
        description: "Voice session has been ended.",
      });

      onEnd?.();
    } catch (error) {
      console.error('Failed to end conversation:', error);
    }
  }, [conversationId, onEnd, toast]);

  useEffect(() => {
    return () => {
      // Cleanup widget on unmount
      if (widgetRef.current && containerRef.current) {
        try {
          containerRef.current.removeChild(widgetRef.current);
        } catch (e) {
          // Widget may already be removed
        }
      }
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center gap-6 p-8">
      {/* Widget Container */}
      <div ref={containerRef} className="w-full" />

      {!isConnected && (
        <>
          {/* Voice Indicator */}
          <div className="relative">
            <div
              className={`w-32 h-32 rounded-full flex items-center justify-center transition-all duration-300 ${
                isConnected
                  ? 'bg-primary/20'
                  : 'bg-muted'
              }`}
            >
              {isInitializing ? (
                <Loader2 className="w-12 h-12 text-primary animate-spin" />
              ) : isConnected ? (
                <Mic className="w-12 h-12 text-primary" />
              ) : (
                <MicOff className="w-12 h-12 text-muted-foreground" />
              )}
            </div>
          </div>

          {/* Status Text */}
          <div className="text-center">
            <h3 className="text-xl font-semibold mb-2">
              {isInitializing
                ? 'Connecting...'
                : isConnected
                ? 'Ready to talk'
                : 'Voice Agent'}
            </h3>
            <p className="text-sm text-muted-foreground">
              {isInitializing
                ? 'Setting up voice connection'
                : isConnected
                ? 'Speak naturally, I\'m here to help'
                : 'Click the button below to start'}
            </p>
          </div>

          {/* Control Buttons */}
          <div className="flex gap-4">
            <Button
              size="lg"
              onClick={startConversation}
              disabled={isInitializing || !scriptLoaded}
            >
              {isInitializing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 mr-2" />
                  Start Voice Chat
                </>
              )}
            </Button>
          </div>

          {/* Tips */}
          {!isInitializing && (
            <div className="text-xs text-muted-foreground text-center max-w-md">
              <p>💡 Tip: Make sure your microphone is enabled and you're in a quiet environment for the best experience.</p>
            </div>
          )}
        </>
      )}

      {isConnected && (
        <>
          {/* AI Speaking Indicator */}
          <div className="relative">
            <div
              className={`w-32 h-32 rounded-full flex items-center justify-center transition-all duration-300 ${
                isSpeaking
                  ? 'bg-primary animate-pulse scale-110'
                  : 'bg-primary/20'
              }`}
            >
              <Mic className={`w-12 h-12 ${isSpeaking ? 'text-primary-foreground' : 'text-primary'}`} />
            </div>
            {isSpeaking && (
              <>
                <div className="absolute inset-0 rounded-full bg-primary/30 animate-ping" />
                <div className="absolute inset-0 rounded-full bg-primary/20 animate-pulse" style={{ animationDelay: '150ms' }} />
              </>
            )}
          </div>

          {/* Status Text */}
          <div className="text-center">
            <h3 className="text-xl font-semibold mb-2">
              {isSpeaking ? 'AI is speaking...' : 'Listening...'}
            </h3>
            <p className="text-sm text-muted-foreground">
              {isSpeaking ? 'The AI assistant is responding' : 'Speak naturally, I\'m here to help'}
            </p>
          </div>

          <div className="flex gap-4">
            <Button
              size="lg"
              variant="destructive"
              onClick={endConversation}
            >
              <MicOff className="w-4 h-4 mr-2" />
              End Session
            </Button>
          </div>
        </>
      )}
    </div>
  );
};
