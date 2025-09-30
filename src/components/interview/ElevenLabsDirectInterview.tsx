import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Mic, MicOff, Volume2, VolumeX, Loader2, MessageSquare } from 'lucide-react';
import { ElevenLabsWebSocketManager } from '@/utils/elevenLabsAudio';
import { useElevenLabsTranscription } from '@/hooks/useElevenLabsTranscription';

interface ElevenLabsDirectInterviewProps {
  jobId: string;
  onComplete?: (result: any) => void;
  onTranscriptUpdate?: (entries: any[]) => void;
}

export const ElevenLabsDirectInterview: React.FC<ElevenLabsDirectInterviewProps> = ({
  jobId,
  onComplete,
  onTranscriptUpdate
}) => {
  const { toast } = useToast();
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [jobDetails, setJobDetails] = useState<{ title: string; company?: string }>({ title: 'Position' });
  const [conversationId, setConversationId] = useState<string>('');
  
  const wsManagerRef = useRef<ElevenLabsWebSocketManager | null>(null);
  
  // Enhanced transcription hook
  const {
    transcriptEntries,
    isTranscribing,
    handleElevenLabsMessage: handleTranscriptMessage,
    clearTranscripts,
    getAnalytics
  } = useElevenLabsTranscription({
    isActive: isConnected,
    onTranscriptUpdate,
    sessionId: `interview-${jobId}`,
    enableSentimentAnalysis: true,
    enableSpeakerRecognition: true
  });

  // Handle messages from ElevenLabs
  const handleElevenLabsMessage = useCallback((message: any) => {
    console.log('🔄 Processing ElevenLabs message:', message.type || 'unknown');
    
    // Handle conversation metadata
    if (message.type === 'conversation_initiation_metadata') {
      console.log('✅ Conversation initiated with ID:', message.conversation_id);
      setConversationId(message.conversation_id || 'unknown');
      return;
    }
    
    // Handle connection establishment
    if (message.type === 'connection_established') {
      console.log('✅ Connection established with job details:', message.job_title);
      if (message.job_title) {
        setJobDetails({
          title: message.job_title,
          company: message.company_name
        });
      }
      return;
    }
    
    // Handle conversation end
    if (message.type === 'conversation_ended') {
      console.log('🏁 Conversation ended by agent');
      endInterview();
      return;
    }
    
    // Forward to transcription handler
    handleTranscriptMessage(message);
  }, [handleTranscriptMessage]);

  const startInterview = async () => {
    try {
      setIsConnecting(true);
      console.log('🚀 Starting ElevenLabs Direct Interview for job:', jobId);

      // Initialize WebSocket manager
      wsManagerRef.current = new ElevenLabsWebSocketManager(
        handleElevenLabsMessage,
        (connected) => {
          setIsConnected(connected);
          setIsConnecting(false);
          if (connected) {
            toast({
              title: "Voice Interview Started",
              description: `Connected for ${jobDetails.title} position`,
            });
          }
        },
        (error) => {
          console.error('❌ ElevenLabs connection error:', error);
          setIsConnecting(false);
          toast({
            title: "Connection Error",
            description: error,
            variant: "destructive",
          });
        }
      );

      // Connect to ElevenLabs using the interview agent
      await wsManagerRef.current.connect(jobId);

    } catch (error) {
      console.error('❌ Error starting interview:', error);
      setIsConnecting(false);
      
      let errorTitle = 'Error';
      let errorMessage = 'Failed to start voice interview';
      
      if (error instanceof Error) {
        if (error.message.includes('Permission denied') || 
            error.message.includes('NotAllowedError') ||
            error.name === 'NotAllowedError') {
          errorTitle = 'Microphone Permission Required';
          errorMessage = 'Please allow microphone access to start the voice interview. Check your browser settings and try again.';
        } else if (error.message.includes('NotFoundError')) {
          errorTitle = 'No Microphone Found';
          errorMessage = 'No microphone was detected. Please connect a microphone and try again.';
        } else if (error.message.includes('NotSupportedError')) {
          errorTitle = 'Browser Not Supported';
          errorMessage = 'Your browser does not support voice interviews. Please try using Chrome, Firefox, or Safari.';
        } else {
          errorMessage = error.message;
        }
      }
      
      toast({
        title: errorTitle,
        description: errorMessage,
        variant: "destructive",
        duration: 6000,
      });
    }
  };

  // Update speaking state based on WebSocket manager
  useEffect(() => {
    if (wsManagerRef.current) {
      const checkSpeaking = () => {
        setIsSpeaking(wsManagerRef.current?.isSpeaking || false);
      };
      
      const interval = setInterval(checkSpeaking, 100);
      return () => clearInterval(interval);
    }
  }, [isConnected]);


  const sendTextMessage = useCallback((text: string) => {
    if (wsManagerRef.current?.isConnected) {
      console.log('📤 Sending text message to ElevenLabs:', text);
      wsManagerRef.current.sendMessage({
        type: 'user_message',
        text: text
      });
    }
  }, []);

  const endInterview = () => {
    console.log('🏁 Ending interview session');
    
    // Disconnect WebSocket manager
    wsManagerRef.current?.disconnect();
    wsManagerRef.current = null;
    
    setIsConnected(false);
    setIsConnecting(false);
    setIsSpeaking(false);
    
    toast({
      title: "Interview Ended",
      description: "Voice interview session has been completed",
    });
    
    // Get final analytics
    const analytics = getAnalytics();
    
    // Call completion handler with transcript data and analytics
    onComplete?.({
      transcriptEntries,
      jobId,
      conversationId,
      analytics,
      duration: Math.floor((Date.now() - (transcriptEntries[0]?.timestamp?.getTime() || Date.now())) / 1000)
    });
  };

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      wsManagerRef.current?.disconnect();
      wsManagerRef.current = null;
    };
  }, []);

  const getStatusBadge = () => {
    if (isConnecting) return <Badge variant="outline">Connecting...</Badge>;
    if (isConnected) return <Badge variant="default" className="bg-success">● Connected</Badge>;
    return <Badge variant="secondary">Disconnected</Badge>;
  };

  return (
    <div className="space-y-6">
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Voice Interview - {jobDetails.title}
              </CardTitle>
              <CardDescription>
                {jobDetails.company && `${jobDetails.company} • `}AI-powered conversational interview
              </CardDescription>
            </div>
            {getStatusBadge()}
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {!isConnected && !isConnecting && (
            <div className="text-center space-y-4">
              <div className="bg-primary/10 border border-primary/20 rounded-lg p-6">
                <h3 className="font-semibold mb-2">Ready to Begin</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Start your AI-powered voice interview. The agent will ask questions specific to the {jobDetails.title} position.
                </p>
                
                {/* Permission info for mobile users */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                  <div className="flex items-start gap-2">
                    <Mic className="h-4 w-4 mt-0.5 text-blue-600" />
                    <div className="text-xs text-blue-700">
                      <p className="font-medium mb-1">Microphone Access Required</p>
                      <p>When prompted, please allow microphone access to start the interview.</p>
                    </div>
                  </div>
                </div>
                
                <Button onClick={startInterview} className="px-6">
                  <Mic className="h-4 w-4 mr-2" />
                  Start Voice Interview
                </Button>
              </div>
            </div>
          )}

          {isConnecting && (
            <div className="text-center space-y-4">
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-6">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-3 text-orange-600" />
                <h3 className="font-semibold mb-2">Connecting...</h3>
                <p className="text-sm text-muted-foreground">
                  Setting up your voice interview session
                </p>
              </div>
            </div>
          )}

          {isConnected && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${isSpeaking ? 'bg-green-500 animate-pulse' : 'bg-blue-500'}`} />
                  <span className="text-sm font-medium">
                    {isSpeaking ? 'AI is speaking...' : 'Listening for your response'}
                  </span>
                  <Volume2 className={`h-4 w-4 ${isSpeaking ? 'text-green-600' : 'text-gray-400'}`} />
                </div>
                <Button variant="outline" onClick={endInterview}>
                  <MicOff className="h-4 w-4 mr-2" />
                  End Interview
                </Button>
              </div>

              {/* Transcript entries are handled by the enhanced hook */}
              {transcriptEntries.length > 0 && (
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm font-medium mb-2">Recent Messages:</p>
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {transcriptEntries.slice(-3).map((entry) => (
                      <div key={entry.id} className="text-xs">
                        <span className="font-medium">{entry.speaker === 'user' ? 'You' : 'AI'}:</span> {entry.text}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-medium mb-2">Interview Tips:</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Speak clearly and at a normal pace</li>
                  <li>• Wait for the AI to finish speaking before responding</li>
                  <li>• Be specific about your experience and skills</li>
                </ul>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ElevenLabsDirectInterview;