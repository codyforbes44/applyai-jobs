import React, { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useConversation } from '@11labs/react';
import { Mic, MicOff, Volume2, VolumeX, Loader2, MessageSquare } from 'lucide-react';
import { LiveTranscription } from './LiveTranscription';
import { InterviewCompletionScreen } from './InterviewCompletionScreen';
import { useElevenLabsTranscription } from '@/hooks/useElevenLabsTranscription';
import { TranscriptEntry } from '@/types/transcription';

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
  const [interviewCompleted, setInterviewCompleted] = useState(false);
  const [interviewData, setInterviewData] = useState<any>(null);
  const [jobContext, setJobContext] = useState<string>('');
  const [jobDetails, setJobDetails] = useState<{ title: string; company?: string }>({ title: 'Position' });
  const [conversationConfig, setConversationConfig] = useState<any>(null);
  const [currentUserTranscript, setCurrentUserTranscript] = useState<string>('');
  const [currentAITranscript, setCurrentAITranscript] = useState<string>('');

  // Initialize transcription hook - activate as soon as we start connecting
  const {
    transcriptEntries,
    isTranscribing,
    handleElevenLabsMessage,
    clearTranscripts,
    addTranscriptEntry
  } = useElevenLabsTranscription({
    isActive: isConnecting || sessionStarted, // Active during connection AND session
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
        setInterviewCompleted(true);
        return "Interview completed successfully";
      },
      getJobContext: () => {
        const payload = {
          jobTitle: jobDetails.title,
          companyName: jobDetails.company || null,
          hasContext: !!jobContext,
          contextLength: jobContext?.length || 0,
          jobContext,
          questions: questions?.map(q => q.question_text) || []
        };
        console.log('Interview: getJobContext tool invoked, sending:', payload);
        return payload;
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
    console.log('Interview: startVoiceInterview called', { isConnecting, sessionStarted, jobId });
    
    if (isConnecting || sessionStarted) {
      console.log('Interview: Connection already in progress or active');
      return;
    }
    
    try {
      setIsConnecting(true);
      console.log('Interview: Starting voice interview session for job:', jobId);
      
      // Request microphone permission with better error handling
      try {
        console.log('Interview: Requesting microphone access...');
        const stream = await navigator.mediaDevices.getUserMedia({ 
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true
          } 
        });
        console.log('Interview: Microphone access granted successfully');
        // Stop the stream immediately since we only needed it for permission check
        stream.getTracks().forEach(track => track.stop());
      } catch (micError: any) {
        console.error('Interview: Microphone access failed:', micError);
        let micErrorMessage = 'Microphone access is required for the voice interview.';
        
        if (micError.name === 'NotAllowedError') {
          micErrorMessage = 'Microphone access was denied. Please click "Allow" when prompted, or enable microphone access in your browser settings.';
        } else if (micError.name === 'NotFoundError') {
          micErrorMessage = 'No microphone found. Please connect a microphone and try again.';
        } else if (micError.name === 'NotReadableError') {
          micErrorMessage = 'Microphone is being used by another application. Please close other applications and try again.';
        }
        
        throw new Error(micErrorMessage);
      }
      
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
      
      // Store job context and job details
      setJobContext(data.job_context || '');
      if (data.job_title) {
        setJobDetails({
          title: data.job_title,
          company: data.company_name
        });
      }
      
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
      const conversationId = await conversation.startSession({
        signedUrl: data.signed_url,
        overrides: {
          agent: {
            prompt: {
              prompt: data.job_context || `You are an AI interviewer for AI Apply. Welcome candidates and conduct professional interviews.`
            },
            firstMessage: `Hello! Welcome to your AI interview${data.job_title ? ` for the ${data.job_title}` : ''}${data.company_name ? ` at ${data.company_name}` : ''}. When you're ready, please introduce yourself and what interests you about this opportunity.`,
            language: "en",
          },
        }
      });

      console.log('Interview: Session started successfully. Conversation ID:', conversationId);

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

  // Save conversation transcript to user's knowledge base
  const saveTranscriptToKnowledgeBase = useCallback(async () => {
    if (transcriptEntries.length === 0) {
      console.log('No transcript entries to save');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.log('No authenticated user to save transcript for');
        return;
      }

      // Create formatted transcript content
      const transcriptText = transcriptEntries
        .filter(entry => !entry.isPartial)
        .map(entry => {
          const time = entry.timestamp.toLocaleTimeString();
          const speaker = entry.speaker === 'ai' ? 'AI Interviewer' : 'Candidate';
          return `[${time}] ${speaker}: ${entry.text}`;
        })
        .join('\n\n');

      const interviewDate = new Date().toLocaleDateString();
      const title = `Voice Interview Transcript - ${interviewDate}`;
      
      const { error } = await supabase
        .from('user_knowledge_base_items')
        .insert({
          user_id: user.id,
          title,
          content: transcriptText,
          item_type: 'conversation_transcript',
          source_data: {
            jobId,
            totalEntries: transcriptEntries.length,
            interviewDate,
            transcriptEntries: transcriptEntries
              .filter(e => !e.isPartial)
              .map(entry => ({
                id: entry.id,
                timestamp: entry.timestamp.toISOString(),
                speaker: entry.speaker,
                text: entry.text,
                isPartial: entry.isPartial || false
              }))
          },
          tags: ['interview', 'voice-transcript', 'ai-interview']
        });

      if (error) {
        console.error('Error saving transcript to knowledge base:', error);
        toast({
          title: "Save Failed",
          description: "Failed to save transcript to your knowledge base",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Transcript Saved",
          description: "Interview transcript has been saved to your knowledge base",
        });
      }
    } catch (error) {
      console.error('Error saving transcript:', error);
    }
  }, [transcriptEntries, jobId, toast]);

  const endVoiceInterview = useCallback(async () => {
    if (!sessionStarted) {
      console.log('Interview: No active session to end');
      return;
    }

    try {
      console.log('Interview: Ending voice interview session');
      setIsConnecting(true);
      
      // Save transcript to knowledge base before ending
      await saveTranscriptToKnowledgeBase();
      
      await conversation.endSession();
      
      // Force state reset
      setSessionStarted(false);
      setIsConnecting(false);
      setCurrentUserTranscript('');
      setCurrentAITranscript('');
      
      console.log('Interview: Session ended successfully');
      
      // Show completion screen instead of just ending
      setInterviewCompleted(true);
      
      toast({
        title: "Interview Ended",
        description: "Voice interview session has been ended and transcript saved",
      });
      
    } catch (error) {
      console.error('Interview: Error ending conversation:', error);
      // Force state reset even if there's an error
      setSessionStarted(false);
      setIsConnecting(false);
      setCurrentUserTranscript('');
      setCurrentAITranscript('');
      // Still show completion screen
      setInterviewCompleted(true);
    }
  }, [conversation, toast, sessionStarted, saveTranscriptToKnowledgeBase]);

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

  const handleCompletionClose = () => {
    setInterviewCompleted(false);
    onComplete(interviewData);
  };

  // Show completion screen if interview is completed
  if (interviewCompleted) {
    return (
      <InterviewCompletionScreen
        jobTitle={jobDetails.title}
        companyName={jobDetails.company}
        transcriptEntries={transcriptEntries}
        interviewResult={interviewData}
        onClose={handleCompletionClose}
      />
    );
  }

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
                <Button 
                  onClick={() => {
                    console.log('Interview: Button clicked - startVoiceInterview');
                    startVoiceInterview();
                  }} 
                  size="lg" 
                  className="gap-2"
                >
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
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column: Voice Status & Controls */}
              <div className="space-y-4">
                {/* Voice Status Header */}
                <div className="bg-success/10 border border-success/20 rounded-lg p-4">
                  <div className="flex items-center justify-center gap-4 mb-3">
                    {conversation.isSpeaking ? (
                      <Volume2 className="h-6 w-6 text-success animate-pulse" />
                    ) : (
                      <Mic className="h-6 w-6 text-primary" />
                    )}
                    <div className="text-center">
                      <h3 className="font-semibold">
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

                  {/* Current Live Speech Preview */}
                  {(currentAITranscript || currentUserTranscript) && (
                    <div className="mt-3 p-3 bg-background/80 rounded-lg border border-dashed">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                        <span className="text-xs font-medium text-muted-foreground">
                          {currentAITranscript ? 'AI Interviewer speaking:' : 'You are saying:'}
                        </span>
                      </div>
                      <p className="text-sm font-medium">
                        {currentAITranscript || currentUserTranscript}
                      </p>
                    </div>
                  )}

                  {/* Controls */}
                  <div className="flex justify-center gap-2 mt-4">
                    <Button variant="outline" size="sm" onClick={saveTranscriptToKnowledgeBase}>
                      Save Transcript
                    </Button>
                    <Button variant="outline" size="sm" onClick={endVoiceInterview}>
                      <MicOff className="h-4 w-4 mr-2" />
                      End Interview
                    </Button>
                  </div>
                </div>

                <div className="text-xs text-muted-foreground text-center bg-muted/30 rounded p-2">
                  💡 The AI interviewer will guide you through the interview process.
                  Speak clearly and naturally as you would in a regular interview.
                  Your conversation is being saved to your knowledge base automatically.
                </div>
              </div>

              {/* Right Column: Live Conversation History - Always Visible & Persistent */}
              <div className="lg:sticky lg:top-4">
                <div className="bg-gradient-to-br from-background to-accent/5 rounded-lg border shadow-sm h-[600px] flex flex-col">
                  <LiveTranscription 
                    isActive={sessionStarted || isConnecting} // Keep active during connection and session
                    onTranscriptUpdate={handleTranscriptUpdate}
                    transcriptEntries={transcriptEntries}
                    className="border-0 shadow-none bg-transparent flex-1"
                  />
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};