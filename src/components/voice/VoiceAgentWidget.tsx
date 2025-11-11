import { useEffect, useRef } from 'react';

export interface TranscriptMessage {
  id: string;
  role: 'user' | 'agent';
  text: string;
  timestamp: Date;
}

interface VoiceAgentWidgetProps {
  onEnd?: () => void;
  onTranscriptUpdate?: (messages: TranscriptMessage[]) => void;
}

export const VoiceAgentWidget = ({ onEnd, onTranscriptUpdate }: VoiceAgentWidgetProps) => {
  const widgetRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef<TranscriptMessage[]>([]);
  const agentId = import.meta.env.VITE_ELEVENLABS_AGENT_ID;

  // Check if agent ID is configured
  if (!agentId || agentId === 'your_agent_id_here') {
    console.warn('Voice agent is not configured. Please set VITE_ELEVENLABS_AGENT_ID in .env and restart the dev server.');
    return (
      <div className="flex items-center justify-center min-h-[400px] sm:min-h-[500px] w-full">
        <div className="text-center p-8 bg-muted rounded-lg border border-border">
          <p className="text-muted-foreground">
            Voice agent is not configured. Please set VITE_ELEVENLABS_AGENT_ID in .env and restart.
          </p>
        </div>
      </div>
    );
  }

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

  useEffect(() => {
    const widget = widgetRef.current?.querySelector('elevenlabs-convai');
    if (!widget) return;

    // Listen for transcription events
    const handleMessage = (event: any) => {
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
        onTranscriptUpdate?.(messagesRef.current);
      }
    };

    // Listen for end event
    const handleCallEnd = (event: any) => {
      console.log('Voice call ended:', event);
      // Keep transcript visible - will be replaced by database version when webhook completes
      onEnd?.();
    };

    // Try multiple event types that ElevenLabs might emit
    widget.addEventListener('elevenlabs-convai:message', handleMessage);
    widget.addEventListener('elevenlabs-convai:agent-response', handleMessage);
    widget.addEventListener('elevenlabs-convai:user-transcript', handleMessage);
    widget.addEventListener('elevenlabs-convai:end', handleCallEnd);

    return () => {
      widget.removeEventListener('elevenlabs-convai:message', handleMessage);
      widget.removeEventListener('elevenlabs-convai:agent-response', handleMessage);
      widget.removeEventListener('elevenlabs-convai:user-transcript', handleMessage);
      widget.removeEventListener('elevenlabs-convai:end', handleCallEnd);
    };
  }, [onEnd, onTranscriptUpdate]);

  return (
    <div 
      ref={widgetRef} 
      className="flex items-center justify-center min-h-[400px] sm:min-h-[500px] w-full"
    >
      <elevenlabs-convai agent-id={agentId} />
    </div>
  );
};
