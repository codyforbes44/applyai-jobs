import { useEffect, useCallback, useState } from 'react';
import { useConversation } from '@11labs/react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useDeviceType } from '@/hooks/use-mobile';
import { Mic, MicOff, Loader2, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { VoiceAgentAvatar, VoiceAgentStatus } from './VoiceAgentAvatar';
import TranscriptDisplay from './TranscriptDisplay';

interface TranscriptMessage {
  id: string;
  role: 'user' | 'agent';
  text: string;
  timestamp: Date;
}

interface VoiceAgentProps {
  onEnd?: () => void;
  onTranscriptUpdate?: (messages: TranscriptMessage[]) => void;
  onConversationId?: (conversationId: string) => void;
  jobContext?: string;
  preferWebRTC?: boolean;
  /** Show built-in transcript display (default: true) */
  showTranscript?: boolean;
  /** Height for transcript area (default: "180px") */
  transcriptHeight?: string;
}

type ConnectionType = 'websocket' | 'webrtc';

export const VoiceAgent = ({ 
  onEnd, 
  onTranscriptUpdate,
  onConversationId,
  jobContext, 
  preferWebRTC = true,
  showTranscript = true,
  transcriptHeight = '180px'
}: VoiceAgentProps) => {
  const { toast } = useToast();
  const deviceType = useDeviceType();
  const [isInitializing, setIsInitializing] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [connectionType, setConnectionType] = useState<ConnectionType | null>(null);
  const [transcriptMessages, setTranscriptMessages] = useState<TranscriptMessage[]>([]);

  // Initialize native ElevenLabs conversation hook with transcript handling
  const conversation = useConversation({
    onConnect: () => {
      console.log(`Voice agent connected via ${connectionType}`);
      console.log('🔊 Audio should now be playing. Check your system volume!');
      setIsInitializing(false);
      
      // Get the real conversation ID from the SDK
      const realConvId = conversation.getId?.();
      if (realConvId && realConvId !== conversationId) {
        console.log('Got real conversation ID from SDK:', realConvId);
        setConversationId(realConvId);
        onConversationId?.(realConvId);
        
        // Update database record with real conversation ID
        updateConversationIdInDatabase(realConvId);
      }
      
      toast({
        title: "Connected",
        description: `Voice agent is ready${connectionType === 'webrtc' ? ' (low latency)' : ''}. Start speaking!`,
      });
    },
    onDisconnect: () => {
      console.log('Voice agent disconnected');
      setConnectionType(null);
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
      console.log('ElevenLabs SDK message:', message);
      
      // Handle different message types for transcript forwarding
      const messageType = (message as { type?: string })?.type;
      const messageData = message as { 
        type?: string;
        user_transcription_event?: { user_transcript?: string };
        agent_response_event?: { agent_response?: string };
        text?: string;
        role?: string;
      };
      
      let text: string | undefined;
      let role: 'user' | 'agent' = 'agent';
      
      if (messageType === 'user_transcript' && messageData.user_transcription_event?.user_transcript) {
        text = messageData.user_transcription_event.user_transcript;
        role = 'user';
      } else if (messageType === 'agent_response' && messageData.agent_response_event?.agent_response) {
        text = messageData.agent_response_event.agent_response;
        role = 'agent';
      } else if (messageData.text) {
        text = messageData.text;
        role = messageData.role === 'user' ? 'user' : 'agent';
      }
      
      if (text && text.trim()) {
        const newMessage: TranscriptMessage = {
          id: `sdk-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          role,
          text: text.trim(),
          timestamp: new Date()
        };
        
        setTranscriptMessages(prev => {
          const updated = [...prev, newMessage];
          onTranscriptUpdate?.(updated);
          return updated;
        });
      }
    }
  });
  
  // Helper to update conversation ID in database
  const updateConversationIdInDatabase = async (realConvId: string) => {
    try {
      // First try to update any pending records for this session
      const { error } = await supabase
        .from('voice_conversations')
        .update({ conversation_id: realConvId })
        .eq('conversation_id', 'pending')
        .order('created_at', { ascending: false })
        .limit(1);
      
      if (error) {
        console.warn('Could not update pending record, creating new one:', error);
        // Create a new record with the real ID
        const { data: { user } } = await supabase.auth.getUser();
        await supabase.from('voice_conversations').insert({
          conversation_id: realConvId,
          agent_id: import.meta.env.VITE_ELEVENLABS_AGENT_ID,
          started_at: new Date().toISOString(),
          user_id: user?.id || null
        });
      }
    } catch (err) {
      console.error('Error updating conversation ID:', err);
    }
  };

  const isConnected = conversation.status === 'connected';
  const isSpeaking = conversation.isSpeaking || false;

  // Derive status for the avatar component
  const getAvatarStatus = (): VoiceAgentStatus => {
    if (isInitializing) return 'connecting';
    if (!isConnected) return 'idle';
    if (isSpeaking) return 'speaking';
    return 'listening';
  };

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

      // Try WebRTC first if preferred (lower latency)
      if (preferWebRTC) {
        try {
          console.log('Attempting WebRTC connection...');
          const { data: tokenData, error: tokenError } = await supabase.functions.invoke('elevenlabs-conversation-token', {
            body: {}
          });

          if (!tokenError && tokenData?.token) {
            const convId = tokenData.conversation_id;
            setConversationId(convId);
            if (convId) onConversationId?.(convId);
            setConnectionType('webrtc');
            
            // Start conversation with WebRTC token
            await conversation.startSession({ 
              conversationToken: tokenData.token,
              connectionType: 'webrtc'
            });
            return; // Success with WebRTC
          }
          console.log('WebRTC token failed, falling back to WebSocket signed URL');
        } catch (webrtcError) {
          console.warn('WebRTC connection failed, falling back to WebSocket:', webrtcError);
        }
      }

      // Fallback to signed URL (WebSocket)
      const { data, error } = await supabase.functions.invoke('elevenlabs-signed-url', {
        body: {}
      });

      if (error) throw error;

      if (!data?.signed_url) {
        throw new Error('No signed URL received');
      }

      const convId = data.conversation_id;
      setConversationId(convId);
      if (convId) onConversationId?.(convId);
      setConnectionType('websocket');

      // Start conversation with signed URL
      await conversation.startSession({ 
        signedUrl: data.signed_url 
      });

    } catch (error: unknown) {
      console.error('Failed to start conversation:', error);
      setIsInitializing(false);
      setConnectionType(null);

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
  }, [conversation, toast, preferWebRTC, onConversationId]);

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

      setConnectionType(null);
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
  const avatarSize = deviceType === 'mobile' ? 'md' : 'lg';
  const buttonIconSize = deviceType === 'mobile' ? 'w-5 h-5' : 'w-4 h-4';
  const padding = deviceType === 'mobile' ? 'p-4 pb-safe' : deviceType === 'tabletPortrait' ? 'p-6' : 'p-8';
  const gap = deviceType === 'mobile' ? 'gap-4' : 'gap-6';

  return (
    <div className={`flex flex-col items-center justify-center ${gap} ${padding} w-full`}>
      {/* Voice Agent Avatar */}
      <VoiceAgentAvatar 
        status={getAvatarStatus()} 
        size={avatarSize}
        showLabel={true}
      />

      {/* Connection type indicator when connected */}
      {isConnected && connectionType && (
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          {connectionType === 'webrtc' && <Zap className="w-3 h-3 text-green-500" />}
          <span>{connectionType === 'webrtc' ? 'Low latency mode' : 'Standard mode'}</span>
        </div>
      )}

      {/* Control Buttons */}
      <div className="flex gap-3 w-full max-w-sm px-4">
        {!isConnected ? (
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
        ) : (
          <Button
            size="lg"
            variant="destructive"
            onClick={endConversation}
            className="flex-1 min-h-[44px] touch-manipulation"
          >
            <MicOff className={`${buttonIconSize} mr-2`} />
            <span className={deviceType === 'mobile' ? 'text-sm' : ''}>End Session</span>
          </Button>
        )}
      </div>

      {/* Real-time Transcript Display */}
      {showTranscript && (isConnected || transcriptMessages.length > 0) && (
        <div className="w-full max-w-md px-4">
          <p className="text-xs font-medium text-muted-foreground mb-2">Live Transcript</p>
          <TranscriptDisplay
            messages={transcriptMessages}
            maxHeight={transcriptHeight}
            isLoading={isInitializing}
            showSpeakerLabels={true}
            emptyMessage="Start speaking to see the transcript..."
          />
        </div>
      )}

      {/* Tips - only show when not connected */}
      {!isConnected && !isInitializing && transcriptMessages.length === 0 && (
        <div className={`${deviceType === 'mobile' ? 'text-[10px]' : 'text-xs'} text-muted-foreground text-center max-w-md px-4`}>
          <p>💡 Tip: Make sure your microphone and speakers are enabled for the best experience.</p>
        </div>
      )}
    </div>
  );
};
