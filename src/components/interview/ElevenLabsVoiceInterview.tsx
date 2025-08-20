import React, { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useConversation } from '@11labs/react';
import { Mic, MicOff, Volume2, VolumeX, Loader2, MessageSquare } from 'lucide-react';
import { LiveTranscription, TranscriptEntry } from './LiveTranscription';
import { useElevenLabsTranscription } from '@/hooks/useElevenLabsTranscription';

interface ElevenLabsVoiceInterviewProps {
  jobId: string;
  onComplete: (result: any) => void;
  questions: any[];
}

export const ElevenLabsVoiceInterview: React.FC<ElevenLabsVoiceInterviewProps> = ({
  jobId,
  onComplete,
  questions
}) => {
  const { toast } = useToast();
  const [isConnecting, setIsConnecting] = useState(false);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [interviewData, setInterviewData] = useState<any>(null);
  const [jobContext, setJobContext] = useState<string>('');
  const [conversationConfig, setConversationConfig] = useState<any>(null);
  const [currentUserTranscript, setCurrentUserTranscript] = useState<string>('');
  const [currentAITranscript, setCurrentAITranscript] = useState<string>('');

  // Initialize transcription hook
  const {
    transcriptEntries,
    isTranscribing,
    handleElevenLabsMessage,
    clearTranscripts,
    addTranscriptEntry
  } = useElevenLabsTranscription({
    isActive: sessionStarted,
    onTranscriptUpdate: (entries) => {
      console.log('Transcription updated:', entries.length, 'entries');
    }
  });

  // Remove test transcript addition - only show real conversations
  // Test transcripts removed to ensure authenticity

  const conversation = useConversation({
    onConnect: () => {
      console.log('Interview: Connected to ElevenLabs');
      setIsConnecting(false);
      setSessionStarted(true);
      toast({
        title: "Voice Interview Started",
        description: "You can now speak with the AI interviewer. Live transcription is active.",
      });
    },
    onDisconnect: () => {
      console.log('Interview: Disconnected from ElevenLabs');
      setSessionStarted(false);
      setIsConnecting(false);
      setCurrentUserTranscript('');
      setCurrentAITranscript('');
    },
    onMessage: (message) => {
      console.log('Interview: ElevenLabs message received:', {
        type: message.type,
        source: message.source,
        hasMessage: !!message.message,
        messagePreview: message.message ? message.message.substring(0, 50) : null
      });
      
      // Handle transcription via our custom hook
      handleElevenLabsMessage(message);
      
      // Handle real-time preview updates for live display
      if (message.type === 'agent_response' || (message.source === 'ai' && message.message)) {
        setCurrentAITranscript(message.message || '');
        // Clear preview after message is complete
        setTimeout(() => setCurrentAITranscript(''), 3000);
      } 
      
      else if (message.type === 'user_transcript' || (message.source === 'user' && message.message)) {
        setCurrentUserTranscript(message.message || message.transcript || '');
        // Clear preview after message is complete
        setTimeout(() => setCurrentUserTranscript(''), 3000);
      }
      
      // Handle partial transcripts for live updates
      else if (message.type === 'agent_response_partial') {
        setCurrentAITranscript(message.message || '');
      }
      
      else if (message.type === 'user_transcript_partial') {
        setCurrentUserTranscript(message.transcript || message.message || '');
      }
      
      // Handle interview completion data if needed
      if (message.type === 'conversation_ended' || message.conversation_ended) {
        console.log('Interview conversation ended');
        // Could trigger interview completion here
      }
    },
    onError: (error) => {
      console.error('Interview: ElevenLabs error:', error);
      setIsConnecting(false);
      setSessionStarted(false);
      
      let errorMessage = 'Failed to connect to voice interview';
      if (error.includes('quota') || error.includes('limit')) {
        errorMessage = 'Voice service is currently at capacity. Please try again in a few minutes.';
      } else if (error.includes('busy') || error.includes('503')) {
        errorMessage = 'Voice service is busy. Retrying connection...';
        // Don't auto-retry to prevent loops - let user manually retry
        return;
      }
      
      toast({
        title: "Connection Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
    clientTools: {
      completeInterview: (parameters: { result: any }) => {
        console.log('Interview completed with result:', parameters.result);
        setInterviewData(parameters.result);
        onComplete(parameters.result);
        return "Interview completed successfully";
      }
    },
    ...(conversationConfig || {
      overrides: {
        agent: {
          prompt: {
            prompt: `You are an AI interviewer conducting a professional job interview. 
            
Interview Details:
- Position: The job they're applying for
- Questions: ${questions.map(q => q.question_text).join('\n- ')}
- Duration: Keep the interview conversational and thorough
- Your goal is to evaluate the candidate's responses and provide constructive feedback

Guidelines:
1. Start with a warm welcome and brief introduction
2. Ask the prepared questions one by one, allowing natural conversation
3. Follow up with clarifying questions when appropriate
4. Take notes on their responses for evaluation
5. When the interview feels complete, call the completeInterview tool with a detailed assessment

Be professional, encouraging, and thorough in your evaluation. Make the candidate feel comfortable while maintaining interview standards.`
          },
          firstMessage: `Hello! Welcome to your AI interview. I'm excited to get to know you better and learn about your background and experience. 

I'll be asking you a series of questions about your skills, experience, and approach to work. Feel free to speak naturally - this is a conversation, not an interrogation.

Are you ready to begin? If so, let's start with: Can you tell me a bit about yourself and what brings you to this opportunity?`,
          language: "en",
        },
      },
    })
  });

  const startVoiceInterview = useCallback(async () => {
    if (isConnecting || sessionStarted) {
      console.log('Interview: Connection already in progress or active');
      return;
    }
    
    try {
      setIsConnecting(true);
      console.log('Interview: Starting voice interview session');
      
      // Request microphone permission
      await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Ensure any existing session is ended before starting a new one
      try {
        await conversation.endSession();
        console.log('Interview: Ended any existing session');
      } catch (e) {
        console.log('Interview: No existing session to end');
      }
      
      // Small delay to ensure cleanup is complete
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Get the ElevenLabs agent URL from our Supabase function
      const { data, error } = await supabase.functions.invoke('elevenlabs-interview', {
        body: { jobId }
      });

      if (error) {
        throw new Error(error.message || 'Failed to get interview session');
      }

      if (!data.signed_url) {
        throw new Error('No signed URL received from interview service');
      }

      console.log('Interview: Starting ElevenLabs session with URL:', data.signed_url);
      console.log('Interview: Agent ID:', data.agent_id);
      console.log('Interview: Job Context:', data.job_context);
      
      // Store job context and prepare configuration
      setJobContext(data.job_context || '');
      
      // Prepare conversation configuration with job context
      if (data.job_context) {
        setConversationConfig({
          overrides: {
            agent: {
              prompt: {
                prompt: data.job_context
              },
              language: "en",
            },
          },
        });
      }
      
      // Start the conversation with agent ID and job context
      await conversation.startSession({
        agentId: 'agent_3001k1v7zbqdf80txwzf51e209rm',
        overrides: {
          agent: {
            prompt: {
              prompt: data.job_context || `You are an AI interviewer for AI Apply. Welcome candidates and conduct professional interviews.`
            },
            language: "en",
          },
        }
      });

      console.log('Interview: Session started successfully');

    } catch (error) {
      console.error('Interview: Error starting voice interview:', error);
      setIsConnecting(false);
      setSessionStarted(false);
      
      let errorMessage = 'Failed to start voice interview';
      if (error instanceof Error) {
        if (error.message.includes('microphone') || error.message.includes('audio')) {
          errorMessage = 'Microphone access is required for the voice interview. Please allow microphone access and try again.';
        } else if (error.message.includes('429') || error.message.includes('rate limit')) {
          errorMessage = 'Service is busy. Please wait a moment and try again.';
        } else {
          errorMessage = error.message;
        }
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  }, [conversation, jobId, toast, isConnecting, sessionStarted]);

  const endVoiceInterview = useCallback(async () => {
    if (!sessionStarted) {
      console.log('Interview: No active session to end');
      return;
    }

    try {
      console.log('Interview: Ending voice interview session');
      setIsConnecting(true);
      
      await conversation.endSession();
      
      // Force state reset
      setSessionStarted(false);
      setIsConnecting(false);
      setCurrentUserTranscript('');
      setCurrentAITranscript('');
      
      console.log('Interview: Session ended successfully');
      
      toast({
        title: "Interview Ended",
        description: "Voice interview session has been ended",
      });
      
    } catch (error) {
      console.error('Interview: Error ending conversation:', error);
      // Force state reset even if there's an error
      setSessionStarted(false);
      setIsConnecting(false);
      setCurrentUserTranscript('');
      setCurrentAITranscript('');
    }
  }, [conversation, toast, sessionStarted]);

  // Remove auto-start to prevent rate limiting
  // User will manually start the interview

  const getConnectionStatus = () => {
    if (isConnecting) return 'connecting';
    if (sessionStarted) return 'connected';
    return 'disconnected';
  };

  const getStatusBadge = () => {
    const status = getConnectionStatus();
    switch (status) {
      case 'connecting':
        return <Badge variant="outline">Connecting...</Badge>;
      case 'connected':
        return <Badge variant="default" className="bg-success">● Connected</Badge>;
      default:
        return <Badge variant="secondary">Disconnected</Badge>;
    }
  };

  const handleTranscriptUpdate = (entries: TranscriptEntry[]) => {
    // This is called by the LiveTranscription component when transcript data changes
    console.log('Interview: Transcript updated with', entries.length, 'entries');
  };

  return (
    <div className="space-y-6">
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Voice Interview
              </CardTitle>
              <CardDescription>
                Speak naturally with our AI interviewer
              </CardDescription>
            </div>
            {getStatusBadge()}
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {!sessionStarted && !isConnecting && (
            <div className="text-center space-y-4">
              <div className="bg-primary/10 border border-primary/20 rounded-lg p-6">
                <h3 className="font-semibold mb-2">Voice Interview Ready</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Connect with our AI interviewer for a natural conversation-style interview.
                  Your microphone will be used to communicate with the AI. Live transcription will capture the entire conversation.
                </p>
                <Button onClick={startVoiceInterview} size="lg" className="gap-2">
                  <Mic className="h-4 w-4" />
                  Start Voice Interview
                </Button>
              </div>
            </div>
          )}

          {isConnecting && (
            <div className="text-center space-y-4">
              <div className="bg-accent/30 rounded-lg p-6">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
                <h3 className="font-semibold mb-2">Connecting to AI Interviewer</h3>
                <p className="text-sm text-muted-foreground">
                  Please wait while we establish a connection and initialize transcription...
                </p>
              </div>
            </div>
          )}

          {sessionStarted && (
            <div className="space-y-6">
              {/* Voice Status Header */}
              <div className="bg-success/10 border border-success/20 rounded-lg p-4">
                <div className="flex items-center justify-center gap-4 mb-3">
                  {conversation.isSpeaking ? (
                    <Volume2 className="h-6 w-6 text-success animate-pulse" />
                  ) : (
                    <Mic className="h-6 w-6 text-primary" />
                  )}
                  <div className="text-center">
                    <h3 className="font-semibold text-lg">
                      {conversation.isSpeaking ? 'AI is speaking...' : 'Listening...'}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {conversation.isSpeaking 
                        ? 'Please listen to the interviewer'
                        : 'Speak naturally to respond'
                      }
                    </p>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex justify-center gap-2 mt-4">
                  <Button variant="outline" size="sm" onClick={endVoiceInterview}>
                    <MicOff className="h-4 w-4 mr-2" />
                    End Interview
                  </Button>
                </div>
              </div>

              {/* Live Conversational Display */}
              <div className="bg-gradient-to-br from-background to-accent/5 rounded-lg border shadow-sm">
                <div className="p-4 border-b">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold flex items-center gap-2">
                      <MessageSquare className="h-5 w-5" />
                      Live Conversation
                    </h3>
                    <Badge variant="default" className="bg-success animate-pulse">
                      ● Recording
                    </Badge>
                  </div>
                </div>
                
                <div className="p-4">
                  {/* Current Live Speech Preview - More Prominent */}
                  {(currentAITranscript || currentUserTranscript) && (
                    <div className="mb-4 p-4 bg-primary/5 border border-primary/20 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                        <span className="text-sm font-semibold text-primary">
                          {currentAITranscript ? '🤖 AI Interviewer:' : '🎤 You:'}
                        </span>
                        <span className="text-xs text-muted-foreground">Speaking now</span>
                      </div>
                      <p className="text-base font-medium leading-relaxed">
                        {currentAITranscript || currentUserTranscript}
                      </p>
                    </div>
                  )}

                  {/* Recent Conversation History */}
                  {transcriptEntries.length > 0 && (
                    <div className="space-y-3">
                      <div className="text-sm font-medium text-muted-foreground mb-2">Recent conversation:</div>
                      <div className="max-h-48 overflow-y-auto space-y-2">
                        {transcriptEntries.slice(-4).map((entry, index) => (
                          <div key={entry.id} className={`p-3 rounded-lg text-sm ${
                            entry.speaker === 'ai' 
                              ? 'bg-blue-50 border-l-4 border-blue-300' 
                              : 'bg-green-50 border-l-4 border-green-300'
                          }`}>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium">
                                {entry.speaker === 'ai' ? '🤖 AI Interviewer' : '🎤 You'}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {entry.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="leading-relaxed">{entry.text}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {transcriptEntries.length === 0 && !currentAITranscript && !currentUserTranscript && (
                    <div className="text-center py-8 text-muted-foreground">
                      <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-30" />
                      <p className="font-medium mb-2">🎤 Only authentic voice conversation will appear here</p>
                      <p className="text-sm">System messages and non-speech content are filtered out</p>
                      <div className="mt-3 p-2 bg-success/10 rounded text-sm">
                        <p className="text-success font-medium">📡 Recording Active - Capturing real speech only...</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Full Transcript Section */}
              <div className="bg-gradient-to-br from-background to-accent/5 rounded-lg border shadow-sm">
                <LiveTranscription 
                  isActive={sessionStarted && isTranscribing}
                  onTranscriptUpdate={handleTranscriptUpdate}
                  transcriptEntries={transcriptEntries}
                  className="border-0 shadow-none bg-transparent"
                />
              </div>

              <div className="text-xs text-muted-foreground text-center bg-muted/30 rounded p-3">
                💡 The AI interviewer will guide you through the interview process. 
                Speak clearly and naturally as you would in a regular interview.
                All conversations are being transcribed in real-time above.
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};