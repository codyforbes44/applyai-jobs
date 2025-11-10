import { useEffect, useRef } from 'react';

interface VoiceAgentWidgetProps {
  onEnd?: () => void;
}

export const VoiceAgentWidget = ({ onEnd }: VoiceAgentWidgetProps) => {
  const widgetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load the ElevenLabs widget script
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/@elevenlabs/convai-widget-embed';
    script.async = true;
    document.body.appendChild(script);

    return () => {
      // Cleanup script on unmount
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  useEffect(() => {
    // Listen for widget end event
    const handleCallEnd = (event: any) => {
      console.log('Voice call ended:', event);
      onEnd?.();
    };

    const widget = widgetRef.current?.querySelector('elevenlabs-convai');
    if (widget) {
      widget.addEventListener('elevenlabs-convai:end', handleCallEnd);
      return () => {
        widget.removeEventListener('elevenlabs-convai:end', handleCallEnd);
      };
    }
  }, [onEnd]);

  return (
    <div 
      ref={widgetRef} 
      className="flex items-center justify-center min-h-[400px] sm:min-h-[500px] w-full"
    >
      <elevenlabs-convai
        agent-id={import.meta.env.VITE_ELEVENLABS_AGENT_ID}
      />
    </div>
  );
};
