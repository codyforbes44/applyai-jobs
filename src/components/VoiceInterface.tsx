import React, { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { RealtimeChat } from '@/utils/RealtimeAudio';
import { Phone, PhoneOff } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { createComponentLogger } from '@/utils/logger';
import { ResponsiveContainer, ResponsiveButton, ResponsiveStack } from '@/components/ui/responsive-components';

const logger = createComponentLogger('VoiceInterface');

interface VoiceInterfaceProps {
  onClose: () => void;
}

interface VoiceEvent {
  type: string;
  delta?: string;
  transcript?: string;
  [key: string]: unknown;
}

const VoiceInterface: React.FC<VoiceInterfaceProps> = ({ onClose }) => {
  const { toast } = useToast();
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState<string[]>([]);
  const chatRef = useRef<RealtimeChat | null>(null);

  const handleMessage = (event: VoiceEvent) => {
    logger.debug('Received message', { eventType: event.type });
    
    // Handle different event types
    if (event.type === 'response.audio.delta') {
      setIsSpeaking(true);
    } else if (event.type === 'response.audio.done') {
      setIsSpeaking(false);
    } else if (event.type === 'response.text.delta') {
      // Handle AI response text
      setTranscript(prev => {
        const newTranscript = [...prev];
        if (newTranscript.length > 0 && newTranscript[newTranscript.length - 1].startsWith('AI: ')) {
          newTranscript[newTranscript.length - 1] += event.delta;
        } else {
          newTranscript.push('AI: ' + event.delta);
        }
        return newTranscript;
      });
    } else if (event.type === 'conversation.item.input_audio_transcription.completed') {
      // Handle user speech transcription
      setTranscript(prev => [...prev, 'You: ' + event.transcript]);
    }
  };

  const startConversation = async () => {
    try {
      setIsConnecting(true);
      chatRef.current = new RealtimeChat(handleMessage);
      await chatRef.current.init();
      setIsConnected(true);
      
      toast({
        title: "Connected",
        description: "Voice interface is ready. You can start speaking!",
      });
    } catch (error) {
      logger.error('Error starting conversation', { error });
      toast({
        title: "Connection Error",
        description: error instanceof Error ? error.message : 'Failed to start voice conversation',
        variant: "destructive",
      });
    } finally {
      setIsConnecting(false);
    }
  };

  const endConversation = () => {
    chatRef.current?.disconnect();
    setIsConnected(false);
    setIsSpeaking(false);
    setTranscript([]);
    onClose();
  };

  useEffect(() => {
    return () => {
      chatRef.current?.disconnect();
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 pb-safe">
      <ResponsiveContainer maxWidth="md" className="w-full">
        <Card className="w-full bg-gradient-to-br from-primary/10 to-primary-glow/10 border-primary/20">
          <CardContent className="p-4 sm:p-6 space-y-4 sm:space-y-6">
            <div className="text-center">
              <h2 className="text-lg sm:text-xl font-semibold text-foreground mb-2">AI Voice Assistant</h2>
              <p className="text-sm text-muted-foreground">
                {!isConnected 
                  ? "Start a voice conversation with our AI assistant" 
                  : isSpeaking 
                    ? "AI is speaking..." 
                    : "Listening... speak now"
                }
              </p>
            </div>

            {/* Connection Status */}
            <div className="flex justify-center">
              <div className={`w-5 h-5 sm:w-4 sm:h-4 rounded-full ${
                isConnected 
                  ? isSpeaking 
                    ? 'bg-orange-500 animate-pulse' 
                    : 'bg-green-500' 
                  : 'bg-muted-foreground/40'
              }`} />
            </div>

            {/* Transcript */}
            {transcript.length > 0 && (
              <div className="max-h-32 sm:max-h-40 overflow-y-auto space-y-2 p-3 bg-background/50 rounded-lg">
                {transcript.slice(-5).map((line, index) => (
                  <div key={index} className={`text-sm ${
                    line.startsWith('You: ') ? 'text-primary' : 'text-success'
                  }`}>
                    {line}
                  </div>
                ))}
              </div>
            )}

            {/* Controls */}
            <ResponsiveStack direction={{ mobile: 'col', desktop: 'row' }} justify="center" gap="sm">
              {!isConnected ? (
                <ResponsiveButton 
                  onClick={startConversation}
                  disabled={isConnecting}
                  className="bg-primary hover:bg-primary/90 text-white"
                  size="lg"
                  fullWidth
                >
                  {isConnecting ? (
                    <>
                      <div className="w-4 h-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2" />
                      Connecting...
                    </>
                  ) : (
                    <>
                      <Phone className="w-4 h-4 mr-2" />
                      Start Voice Chat
                    </>
                  )}
                </ResponsiveButton>
              ) : (
                <ResponsiveButton 
                  onClick={endConversation}
                  variant="destructive"
                  size="lg"
                  fullWidth
                >
                  <PhoneOff className="w-4 h-4 mr-2" />
                  End Call
                </ResponsiveButton>
              )}
              
              <ResponsiveButton 
                onClick={onClose}
                variant="outline"
                size="lg"
                fullWidth
              >
                Close
              </ResponsiveButton>
            </ResponsiveStack>

            {/* Instructions */}
            <div className="text-xs text-muted-foreground text-center space-y-1">
              <p>• Allow microphone access when prompted</p>
              <p>• Speak clearly and wait for responses</p>
              <p>• Ask about job opportunities, career advice, or interview tips</p>
            </div>
          </CardContent>
        </Card>
      </ResponsiveContainer>
    </div>
  );
};

export default VoiceInterface;