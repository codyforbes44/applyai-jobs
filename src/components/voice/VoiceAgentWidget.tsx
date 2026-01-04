import { useEffect, useRef, useState } from 'react';
import { useVoiceTranscript } from '@/hooks/useVoiceTranscript';
import { supabase } from '@/integrations/supabase/client';
import { useAnonymousUserContext } from '@/components/AnonymousUserProvider';
import TranscriptDisplay from './TranscriptDisplay';
import type { 
  ElevenLabsConversationEvent, 
  ElevenLabsMessageEvent, 
  ElevenLabsEndEvent 
} from '@/types/elevenlabs';

export interface TranscriptMessage {
  id: string;
  role: 'user' | 'agent';
  text: string;
  timestamp: Date;
  isPartial?: boolean;
}

interface JobContext {
  jobId: string;
  jobTitle: string;
  company: string;
  description: string;
  requirements: string[];
  benefits: string[];
}

interface VoiceAgentWidgetProps {
  onEnd?: () => void;
  onTranscriptUpdate?: (messages: TranscriptMessage[]) => void;
  onConversationId?: (conversationId: string) => void;
  agentId?: string;
  jobContext?: JobContext;
  /** Show built-in transcript display (default: true) */
  showTranscript?: boolean;
  /** Height for transcript area (default: "200px") */
  transcriptHeight?: string;
}

export const VoiceAgentWidget = ({ 
  onEnd, 
  onTranscriptUpdate, 
  onConversationId,
  agentId: customAgentId,
  jobContext,
  showTranscript = true,
  transcriptHeight = '200px'
}: VoiceAgentWidgetProps) => {
  // CRITICAL: Check agent ID FIRST, before any hooks are called
  // This prevents React Rules of Hooks violations
  const agentId = customAgentId || import.meta.env.VITE_ELEVENLABS_AGENT_ID;
  const isConfigured = agentId && agentId !== 'your_agent_id_here';

  // Early return BEFORE hooks if not configured
  // This ensures hooks are never called conditionally
  if (!isConfigured) {
    return (
      <div className="flex items-center justify-center min-h-[200px] w-full">
        <div className="text-center p-6 bg-muted rounded-lg border border-border">
          <p className="text-muted-foreground text-sm">
            Voice agent is currently unavailable.
          </p>
        </div>
      </div>
    );
  }

  // All hooks below will always be called in the same order when isConfigured is true
  return <VoiceAgentWidgetInner 
    agentId={agentId}
    onEnd={onEnd}
    onTranscriptUpdate={onTranscriptUpdate}
    onConversationId={onConversationId}
    jobContext={jobContext}
    showTranscript={showTranscript}
    transcriptHeight={transcriptHeight}
  />;
};

// Inner component that contains all hooks - only rendered when agentId is valid
const VoiceAgentWidgetInner = ({ 
  agentId,
  onEnd, 
  onTranscriptUpdate, 
  onConversationId,
  jobContext,
  showTranscript,
  transcriptHeight
}: {
  agentId: string;
  onEnd?: () => void;
  onTranscriptUpdate?: (messages: TranscriptMessage[]) => void;
  onConversationId?: (conversationId: string) => void;
  jobContext?: JobContext;
  showTranscript: boolean;
  transcriptHeight: string;
}) => {
  const widgetRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef<TranscriptMessage[]>([]);
  const [messages, setMessages] = useState<TranscriptMessage[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [callEnded, setCallEnded] = useState(false);
  const [isConnecting, setIsConnecting] = useState(true);
  const { anonymousUser } = useAnonymousUserContext();

  // Fetch transcript from database when call ends
  const { transcript: dbTranscript, loading: transcriptLoading } = useVoiceTranscript({
    conversationId,
    anonymousUserId: anonymousUser?.id || null,
    enabled: callEnded && !!conversationId,
    pollingInterval: 2000,
    maxPollingAttempts: 15
  });

  useEffect(() => {
    // Check if script is already loaded to prevent duplicate registration
    const existingScript = document.querySelector('script[src="https://unpkg.com/@elevenlabs/convai-widget-embed"]');
    
    if (!existingScript) {
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/@elevenlabs/convai-widget-embed';
      script.async = true;
      script.id = 'elevenlabs-widget-script';
      document.body.appendChild(script);
    }

    // Don't remove the script on unmount - it's a shared global resource
  }, []);

  // Update transcript when database version is fetched
  useEffect(() => {
    if (dbTranscript.length > 0 && callEnded) {
      console.log('Loaded transcript from database:', dbTranscript.length, 'messages');
      messagesRef.current = dbTranscript;
      onTranscriptUpdate?.(dbTranscript);
    }
  }, [dbTranscript, callEnded, onTranscriptUpdate]);

  useEffect(() => {
    const widget = widgetRef.current?.querySelector('elevenlabs-convai');
    if (!widget) return;

    // Listen for conversation start to capture conversation_id
    const handleConversationStart = async (event: ElevenLabsConversationEvent) => {
      const detail = event.detail || {};
      const convId = detail.conversationId || detail.conversation_id;
      
      // Mark as connected when conversation starts
      setIsConnecting(false);
      
      if (convId) {
        console.log('Conversation started with ID:', convId);
        setConversationId(convId);
        onConversationId?.(convId);

        // Create initial voice_conversations record
        try {
          const { data: { user } } = await supabase.auth.getUser();
          
          const { error } = await supabase
            .from('voice_conversations')
            .insert({
              conversation_id: convId,
              agent_id: agentId,
              started_at: new Date().toISOString(),
              user_id: user?.id || null,
              anonymous_user_id: user ? null : (anonymousUser?.id || null)
            });

          if (error) {
            console.error('Failed to create voice conversation record:', error);
          } else {
            console.log('Voice conversation record created successfully');
          }
        } catch (err) {
          console.error('Error creating voice conversation record:', err);
        }
      }
    };

    // Listen for transcription events
    const handleMessage = (event: ElevenLabsMessageEvent) => {
      console.log('ElevenLabs message event:', event);
      const detail = event.detail || {};
      const text = detail.text || detail.message;
      const role = detail.role || detail.source || 'agent';
      
      if (text && typeof text === 'string' && text.trim()) {
        const newMessage: TranscriptMessage = {
          id: `${Date.now()}-${Math.random()}`,
          role: role === 'user' ? 'user' : 'agent',
          text: text.trim(),
          timestamp: new Date()
        };
        
        messagesRef.current = [...messagesRef.current, newMessage];
        setMessages([...messagesRef.current]);
        onTranscriptUpdate?.(messagesRef.current);
      }
    };

    // Listen for end event
    const handleCallEnd = (event: ElevenLabsEndEvent) => {
      console.log('Voice call ended:', event);
      setCallEnded(true);
      onEnd?.();
    };

    // Try multiple event types that ElevenLabs might emit
    widget.addEventListener('elevenlabs-convai:start', handleConversationStart);
    widget.addEventListener('elevenlabs-convai:message', handleMessage);
    widget.addEventListener('elevenlabs-convai:agent-response', handleMessage);
    widget.addEventListener('elevenlabs-convai:user-transcript', handleMessage);
    widget.addEventListener('elevenlabs-convai:end', handleCallEnd);

    return () => {
      widget.removeEventListener('elevenlabs-convai:start', handleConversationStart);
      widget.removeEventListener('elevenlabs-convai:message', handleMessage);
      widget.removeEventListener('elevenlabs-convai:agent-response', handleMessage);
      widget.removeEventListener('elevenlabs-convai:user-transcript', handleMessage);
      widget.removeEventListener('elevenlabs-convai:end', handleCallEnd);
    };
  }, [onEnd, onTranscriptUpdate, onConversationId, agentId, anonymousUser]);

  // Format job context for dynamic variables
  const dynamicVariables = jobContext ? JSON.stringify({
    job_title: jobContext.jobTitle,
    company_name: jobContext.company,
    job_description: jobContext.description,
    job_requirements: jobContext.requirements.join('; '),
    job_benefits: jobContext.benefits.join('; '),
    job_id: jobContext.jobId
  }) : undefined;

  return (
    <div 
      ref={widgetRef} 
      className="flex flex-col items-center w-full gap-4"
    >
      <div className="flex flex-col items-center justify-center min-h-[300px] sm:min-h-[350px] w-full">
        <elevenlabs-convai 
          agent-id={agentId}
          {...(dynamicVariables && { 'dynamic-variables': dynamicVariables })}
        />
      </div>
      
      {showTranscript && (
        <div className="w-full">
          <p className="text-xs font-medium text-muted-foreground mb-2">Live Transcript</p>
          <TranscriptDisplay
            messages={messages}
            maxHeight={transcriptHeight}
            isLoading={isConnecting}
            showSpeakerLabels={true}
            emptyMessage="Start speaking to see the transcript..."
          />
        </div>
      )}
      
      {callEnded && transcriptLoading && (
        <div className="text-sm text-muted-foreground animate-pulse">
          Loading complete transcript...
        </div>
      )}
    </div>
  );
};