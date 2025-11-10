import { useConversation } from '@11labs/react';
import { useEffect, useCallback, useState } from 'react';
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
  const [conversationId, setConversationId] = useState<string | null>(null);

  const conversation = useConversation({
    onConnect: () => {
      console.log('Voice agent connected');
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
      toast({
        title: "Connection Error",
        description: "There was an issue with the voice connection.",
        variant: "destructive",
      });
    },
    onMessage: (message) => {
      console.log('Voice agent message:', message);
    },
    overrides: {
      agent: {
        prompt: {
          prompt: `You are a helpful AI recruiting assistant for Apply AI. ${jobContext || 'Help users find jobs and answer questions about the platform.'}

Be conversational, friendly, and professional. Keep responses concise and natural.`,
        },
        firstMessage: "Hello! I'm your AI recruiting assistant. How can I help you find your perfect job today?",
        language: "en",
      },
      tts: {
        voiceId: "EXAVITQu4vr4xnSDxMaL", // Sarah
      },
    },
    clientTools: {
      searchJobs: async (parameters: { query: string; location?: string }) => {
        console.log('Searching jobs:', parameters);
        // This would integrate with your job search API
        return JSON.stringify({
          message: "I'm searching for jobs matching your criteria. You can visit the jobs page to see all available positions.",
          action: "redirect_to_jobs"
        });
      },
      getJobDetails: async (parameters: { jobId: string }) => {
        console.log('Getting job details:', parameters);
        return JSON.stringify({
          message: "Let me get those details for you.",
        });
      },
    },
  });

  const startConversation = useCallback(async () => {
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

      // Start the conversation
      await conversation.startSession({ 
        signedUrl: data.signed_url 
      });

      setIsInitializing(false);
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
  }, [conversation, toast]);

  const endConversation = useCallback(async () => {
    try {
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
      if (conversation.status === 'connected') {
        conversation.endSession();
      }
    };
  }, [conversation]);

  const isConnected = conversation.status === 'connected';
  const isSpeaking = conversation.isSpeaking;

  return (
    <div className="flex flex-col items-center justify-center gap-6 p-8">
      {/* Voice Indicator */}
      <div className="relative">
        <div
          className={`w-32 h-32 rounded-full flex items-center justify-center transition-all duration-300 ${
            isSpeaking
              ? 'bg-primary animate-pulse scale-110'
              : isConnected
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
        {isSpeaking && (
          <div className="absolute inset-0 rounded-full bg-primary/30 animate-ping" />
        )}
      </div>

      {/* Status Text */}
      <div className="text-center">
        <h3 className="text-xl font-semibold mb-2">
          {isInitializing
            ? 'Connecting...'
            : isConnected
            ? isSpeaking
              ? 'Listening...'
              : 'Ready to talk'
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
        {!isConnected ? (
          <Button
            size="lg"
            onClick={startConversation}
            disabled={isInitializing}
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
        ) : (
          <Button
            size="lg"
            variant="destructive"
            onClick={endConversation}
          >
            <MicOff className="w-4 h-4 mr-2" />
            End Session
          </Button>
        )}
      </div>

      {/* Tips */}
      {!isConnected && !isInitializing && (
        <div className="text-xs text-muted-foreground text-center max-w-md">
          <p>💡 Tip: Make sure your microphone is enabled and you're in a quiet environment for the best experience.</p>
        </div>
      )}
    </div>
  );
};
