import { useEffect, useCallback, useState } from 'react';
import { useConversation } from '@11labs/react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useDeviceType } from '@/hooks/use-mobile';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface VoiceAgentProps {
  onEnd?: () => void;
  jobContext?: string;
}

export const VoiceAgent = ({ onEnd, jobContext }: VoiceAgentProps) => {
  const { toast } = useToast();
  const deviceType = useDeviceType();
  const [isInitializing, setIsInitializing] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);

  // Initialize native ElevenLabs conversation hook
  const conversation = useConversation({
    onConnect: () => {
      console.log('Voice agent connected');
      console.log('🔊 Audio should now be playing. Check your system volume!');
      setIsInitializing(false);
      toast({
        title: "Connected",
        description: "Voice agent is ready. Start speaking!",
      });
    },
    onDisconnect: () => {
      console.log('Voice agent disconnected');
    },
    onError: (error) => {
      console.error('Voice agent error:', error);
      setIsInitializing(false);
      
      const errorMsg = String(error || 'Connection failed');
      const isWebSocketError = errorMsg.toLowerCase().includes('websocket') || 
                               errorMsg.toLowerCase().includes('temporarily down');
      
      toast({
        title: isWebSocketError ? "WebSocket Connection Error" : "Connection Error",
        description: isWebSocketError ? 
          "Unable to establish voice connection. Please refresh the page and try again." :
          errorMsg,
        variant: "destructive",
      });
    },
    onMessage: (message) => {
      console.log('Received message:', message);
    }
  });

  const isConnected = conversation.status === 'connected';
  const isSpeaking = conversation.isSpeaking || false;

  const startConversation = useCallback(async () => {
    try {
      setIsInitializing(true);

      // Request microphone permission first
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());

      // CRITICAL FIX: Resume AudioContext to enable audio playback
      // This fixes browser autoplay restrictions
      if (typeof AudioContext !== 'undefined') {
        const audioContext = new AudioContext();
        if (audioContext.state === 'suspended') {
          await audioContext.resume();
          console.log('AudioContext resumed for audio playback');
        }
        // Don't close it - let the library manage it
      }

      // Get signed URL from backend
      const { data, error } = await supabase.functions.invoke('elevenlabs-signed-url', {
        body: {}
      });

      if (error) throw error;

      if (!data?.signed_url) {
        throw new Error('No signed URL received');
      }

      setConversationId(data.conversation_id);

      // Start conversation with native hook
      await conversation.startSession({ 
        signedUrl: data.signed_url 
      });

    } catch (error: unknown) {
      console.error('Failed to start conversation:', error);
      setIsInitializing(false);

      // Type guard for error with name property
      if (error instanceof DOMException && 
          (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError')) {
        toast({
          title: "Microphone Access Required",
          description: "Please allow microphone access to use voice features.",
          variant: "destructive",
        });
      } else if (
        error && 
        typeof error === 'object' && 
        'code' in error && 
        error.code === 'RATE_LIMIT_EXCEEDED'
      ) {
        toast({
          title: "Rate Limit Exceeded",
          description: "You've reached the maximum number of voice sessions. Please try again later.",
          variant: "destructive",
        });
      } else {
        const errorMessage = error instanceof Error ? error.message : "Unable to start voice agent. Please try again.";
        toast({
          title: "Connection Failed",
          description: errorMessage,
          variant: "destructive",
        });
      }
    }
  }, [conversation, toast]);

  const endConversation = useCallback(async () => {
    try {
      // End conversation with native hook
      await conversation.endSession();
      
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
  }, [conversation, conversationId, onEnd, toast]);

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      conversation.endSession().catch(() => {});
    };
  }, [conversation]);

  // Responsive sizes based on device type
  const indicatorSize = deviceType === 'mobile' ? 'w-24 h-24' : deviceType === 'tabletPortrait' ? 'w-28 h-28' : 'w-32 h-32';
  const iconSize = deviceType === 'mobile' ? 'w-10 h-10' : deviceType === 'tabletPortrait' ? 'w-11 h-11' : 'w-12 h-12';
  const buttonIconSize = deviceType === 'mobile' ? 'w-5 h-5' : 'w-4 h-4';
  const padding = deviceType === 'mobile' ? 'p-4 pb-safe' : deviceType === 'tabletPortrait' ? 'p-6' : 'p-8';
  const gap = deviceType === 'mobile' ? 'gap-4' : 'gap-6';
  const titleSize = deviceType === 'mobile' ? 'text-lg' : 'text-xl';
  const descSize = deviceType === 'mobile' ? 'text-xs' : 'text-sm';

  return (
    <div className={`flex flex-col items-center justify-center ${gap} ${padding} min-h-[400px] sm:min-h-[500px]`}>
      {!isConnected && (
        <>
          {/* Voice Indicator */}
          <div className="relative">
            <div
              className={`${indicatorSize} rounded-full flex items-center justify-center transition-all duration-300 ${
                isConnected
                  ? 'bg-primary/20'
                  : 'bg-muted'
              }`}
            >
              {isInitializing ? (
                <Loader2 className={`${iconSize} text-primary animate-spin`} />
              ) : isConnected ? (
                <Mic className={`${iconSize} text-primary`} />
              ) : (
                <MicOff className={`${iconSize} text-muted-foreground`} />
              )}
            </div>
          </div>

          {/* Status Text */}
          <div className="text-center px-4">
            <h3 className={`${titleSize} font-semibold mb-2`}>
              {isInitializing
                ? 'Connecting...'
                : isConnected
                ? 'Ready to talk'
                : 'Voice Agent'}
            </h3>
            <p className={`${descSize} text-muted-foreground`}>
              {isInitializing
                ? 'Setting up voice connection'
                : isConnected
                ? 'Speak naturally, I\'m here to help'
                : 'Tap the button below to start'}
            </p>
          </div>

          {/* Control Buttons */}
          <div className="flex gap-3 w-full max-w-sm px-4">
            <Button
              size="lg"
              onClick={startConversation}
              disabled={isInitializing}
              className="flex-1 min-h-[44px] touch-manipulation"
            >
              {isInitializing ? (
                <>
                  <Loader2 className={`${buttonIconSize} mr-2 animate-spin`} />
                  <span className={deviceType === 'mobile' ? 'text-sm' : ''}>Connecting...</span>
                </>
              ) : (
                <>
                  <Mic className={`${buttonIconSize} mr-2`} />
                  <span className={deviceType === 'mobile' ? 'text-sm' : ''}>Start Voice Chat</span>
                </>
              )}
            </Button>
          </div>

          {/* Tips */}
          {!isInitializing && (
            <div className={`${deviceType === 'mobile' ? 'text-[10px]' : 'text-xs'} text-muted-foreground text-center max-w-md px-4`}>
              <p>💡 Tip: Make sure your microphone and speakers are enabled for the best experience.</p>
            </div>
          )}
        </>
      )}

      {isConnected && (
        <>
          {/* AI Speaking Indicator */}
          <div className="relative">
            <div
              className={`${indicatorSize} rounded-full flex items-center justify-center transition-all duration-300 ${
                isSpeaking
                  ? 'bg-primary animate-pulse scale-110'
                  : 'bg-primary/20'
              }`}
            >
              <Mic className={`${iconSize} ${isSpeaking ? 'text-primary-foreground' : 'text-primary'}`} />
            </div>
            {isSpeaking && (
              <>
                <div className="absolute inset-0 rounded-full bg-primary/30 animate-ping" />
                <div className="absolute inset-0 rounded-full bg-primary/20 animate-pulse" style={{ animationDelay: '150ms' }} />
              </>
            )}
          </div>

          {/* Status Text */}
          <div className="text-center px-4">
            <h3 className={`${titleSize} font-semibold mb-2`}>
              {isSpeaking ? 'AI is speaking...' : 'Listening...'}
            </h3>
            <p className={`${descSize} text-muted-foreground`}>
              {isSpeaking ? 'The AI assistant is responding' : 'Speak naturally, I\'m here to help'}
            </p>
          </div>

          <div className="flex gap-3 w-full max-w-sm px-4">
            <Button
              size="lg"
              variant="destructive"
              onClick={endConversation}
              className="flex-1 min-h-[44px] touch-manipulation"
            >
              <MicOff className={`${buttonIconSize} mr-2`} />
              <span className={deviceType === 'mobile' ? 'text-sm' : ''}>End Session</span>
            </Button>
          </div>
        </>
      )}
    </div>
  );
};
