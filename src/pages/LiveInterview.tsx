import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Mic, Volume2, Clock, PhoneOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Layout from "@/components/Layout";
import { useAiSettings } from "@/hooks/useAiSettings";
import { supabase } from "@/integrations/supabase/client";
import { useAnonymousUserContext } from "@/components/AnonymousUserProvider";
import OpenAIRealtimeInterview from "@/components/interview/OpenAIRealtimeInterview";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveStack, ResponsiveText } from "@/components/ui/responsive";
import { VoiceAgentWidget } from "@/components/voice/VoiceAgentWidget";
import type { TranscriptMessage } from "@/components/voice/TranscriptDisplay";

interface Message {
  type: 'user' | 'assistant';
  content: string;
  timestamp: number;
  isTranscribing?: boolean;
}

const LiveInterview = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { settings: aiSettings, loading: settingsLoading } = useAiSettings();
  const { anonymousUser } = useAnonymousUserContext();
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [interviewStatus, setInterviewStatus] = useState<'preparing' | 'active' | 'completed'>('preparing');
  const [progress, setProgress] = useState(0);
  const [jobData, setJobData] = useState<any>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [interviewSessionId, setInterviewSessionId] = useState<string | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(600);
  const [useOpenAIFallback, setUseOpenAIFallback] = useState(false);

  useEffect(() => {
    loadJobData();
  }, [jobId]);

  useEffect(() => {
    if (jobData && aiSettings && !settingsLoading) {
      initializeInterview();
    }
  }, [jobData, aiSettings, settingsLoading]);

  const loadJobData = async () => {
    if (!jobId) return;
    try {
      const { data, error } = await supabase.from('jobs').select('*').eq('id', jobId).single();
      if (error) throw error;
      setJobData(data);
    } catch (error) {
      console.error('Error loading job data:', error);
      toast({
        title: "Error",
        description: "Failed to load job information",
        variant: "destructive"
      });
    }
  };

  const recordVoiceInteraction = async (speaker: 'agent' | 'candidate' | 'system', interactionType: string, content?: string, metadata: any = {}) => {
    if (!conversationId || !interviewSessionId) return;
    try {
      await supabase.functions.invoke('record-voice-interaction', {
        body: {
          interviewSessionId,
          conversationId,
          agentId: "agent_3001k1v7zbqdf80txwzf51e209rm",
          interactionType,
          speaker,
          content,
          metadata,
          anonymousUserId: anonymousUser?.id
        }
      });
    } catch (error) {
      console.error('Error recording voice interaction:', error);
    }
  };

  const initializeInterview = async () => {
    try {
      console.log('Initializing interview with new direct ElevenLabs integration');

      const { data: sessionData, error: sessionError } = await supabase.from('interview_sessions').insert({
        application_id: '00000000-0000-0000-0000-000000000000',
        status: 'in_progress',
        started_at: new Date().toISOString()
      }).select().single();
      
      if (sessionError) {
        console.error('Error creating interview session:', sessionError);
      } else {
        setInterviewSessionId(sessionData.id);
      }

      setInterviewStatus('preparing');
      
      toast({
        title: "Interview Ready",
        description: "Your voice interview is ready to begin. Click 'Start Voice Interview' when you're ready.",
      });

    } catch (error) {
      console.error('Error initializing interview:', error);
      toast({
        title: "Interview Connection Error",
        description: error instanceof Error ? error.message : "Failed to prepare the interview.",
        variant: "destructive"
      });
    }
  };

  const endInterview = async () => {
    recordVoiceInteraction('system', 'conversation_ended', 'Interview session ended');
    setInterviewStatus('completed');

    if (interviewSessionId) {
      await supabase.from('interview_sessions').update({
        status: 'completed',
        completed_at: new Date().toISOString()
      }).eq('id', interviewSessionId);
    }
  };

  // Handler for when the voice interview ends
  const handleInterviewEnd = useCallback(() => {
    endInterview();
  }, [interviewSessionId]);

  // Handler for receiving conversation ID from ElevenLabs
  const handleConversationId = useCallback((convId: string) => {
    setConversationId(convId);
    setInterviewStatus('active');
    recordVoiceInteraction('system', 'conversation_started', 'Interview started');
  }, []);

  // Handler for transcript updates - sync with UI messages
  const handleTranscriptUpdate = useCallback((transcript: TranscriptMessage[]) => {
    const convertedMessages: Message[] = transcript.map(msg => ({
      type: msg.role === 'user' ? 'user' : 'assistant',
      content: msg.text,
      timestamp: msg.timestamp?.getTime() || Date.now(),
      isTranscribing: msg.isPartial
    }));
    setMessages(convertedMessages);
  }, []);

  useEffect(() => {
    if (interviewStatus === 'active' && aiSettings?.interview_duration) {
      const totalSeconds = aiSettings.interview_duration * 60;
      const interval = setInterval(() => {
        setProgress(prev => Math.min(prev + 100 / totalSeconds * 60, 100));
      }, 60000);

      return () => clearInterval(interval);
    }
  }, [interviewStatus, aiSettings?.interview_duration]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <Layout>
      <ResponsiveContainer maxWidth="lg" padding="lg" className="py-6 sm:py-8">
        {/* Enhanced Header */}
        <div className="mb-6 sm:mb-8">
          <ResponsiveStack
            direction={{ mobile: 'col', tabletLandscape: 'row' }}
            gap="md"
            align="start"
            justify="between"
            className="mb-4 sm:mb-6"
          >
            <div>
              <ResponsiveText
                as="h1"
                size={{ mobile: '2xl', tabletPortrait: '3xl', desktop: '4xl' }}
                weight="bold"
                className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"
              >
                Live AI Interview
              </ResponsiveText>
              <ResponsiveText
                size={{ mobile: 'sm', tabletPortrait: 'base', desktop: 'lg' }}
                className="text-muted-foreground mt-1"
              >
                Advanced conversational AI technology
              </ResponsiveText>
            </div>
            <Badge 
              variant={interviewStatus === "active" ? "default" : "secondary"} 
              className="px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm shrink-0"
            >
              {interviewStatus === "active" ? "● Active" : interviewStatus === "preparing" ? "Preparing..." : "Ready"}
            </Badge>
          </ResponsiveStack>

          {jobData && (
            <div className="mb-4 sm:mb-6 p-4 sm:p-6 bg-gradient-to-r from-primary/10 to-secondary/5 rounded-xl border border-primary/20">
              <ResponsiveText
                as="h2"
                size={{ mobile: 'lg', tabletPortrait: 'xl' }}
                weight="bold"
                className="text-primary"
              >
                {jobData.title}
              </ResponsiveText>
              <ResponsiveText
                size={{ mobile: 'sm', tabletPortrait: 'base' }}
                className="text-muted-foreground"
              >
                {jobData.company} • {jobData.location}
              </ResponsiveText>
            </div>
          )}
          
          <Progress value={progress} className="h-2 sm:h-3 rounded-full" />
          <ResponsiveText
            size={{ mobile: 'xs', tabletPortrait: 'sm' }}
            align={{ mobile: 'center' }}
            className="text-muted-foreground mt-2 sm:mt-3"
          >
            Interview Progress: {Math.round(progress)}% • Powered by Advanced AI
          </ResponsiveText>
        </div>

        {/* Voice Interview Section */}
        <ResponsiveGrid
          cols={{ mobile: 1, tabletLandscape: 2 }}
          gap="lg"
        >
          {/* Left Column - Interview Controls */}
          <div className="space-y-4 sm:space-y-6">
            {interviewStatus === 'preparing' && (
              <div className="p-4 sm:p-6 border-2 border-dashed border-muted-foreground/25 rounded-xl text-center">
                <Volume2 className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 sm:mb-4 text-muted-foreground" />
                <ResponsiveText
                  as="h3"
                  size={{ mobile: 'base', tabletPortrait: 'lg' }}
                  weight="semibold"
                  className="mb-2"
                >
                  Interview Ready
                </ResponsiveText>
                <ResponsiveText
                  size={{ mobile: 'xs', tabletPortrait: 'sm' }}
                  className="text-muted-foreground mb-4"
                >
                  Your AI interviewer is prepared and waiting to begin the conversation.
                </ResponsiveText>
                
                {!useOpenAIFallback ? (
                  <div className="space-y-3 sm:space-y-4">
                    <VoiceAgentWidget
                      agentId="agent_3001k1v7zbqdf80txwzf51e209rm"
                      jobContext={jobData ? {
                        jobId: jobData.id,
                        jobTitle: jobData.title,
                        company: jobData.company,
                        description: jobData.description || '',
                        requirements: jobData.requirements || [],
                        benefits: jobData.benefits || []
                      } : undefined}
                      onEnd={handleInterviewEnd}
                      onConversationId={handleConversationId}
                      onTranscriptUpdate={handleTranscriptUpdate}
                      showTranscript={false}
                    />
                    <Button 
                      variant="outline" 
                      onClick={() => setUseOpenAIFallback(true)}
                      className="text-xs sm:text-sm min-h-[44px]"
                    >
                      Use OpenAI Alternative
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3 sm:space-y-4">
                    <OpenAIRealtimeInterview 
                      jobTitle={jobData?.title}
                      jobContext={`Job: ${jobData?.title} at ${jobData?.company}. ${jobData?.description}`}
                    />
                    <Button 
                      variant="outline" 
                      onClick={() => setUseOpenAIFallback(false)}
                      className="text-xs sm:text-sm min-h-[44px]"
                    >
                      Try ElevenLabs Instead
                    </Button>
                  </div>
                )}
              </div>
            )}

            {interviewStatus === 'active' && (
              <Card className="shadow-lg">
                <CardHeader className="p-4 sm:p-6">
                  <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                    <Mic className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                    Interview Active
                  </CardTitle>
                  <CardDescription className="text-xs sm:text-sm">
                    Your interview is in progress
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
                  <Button 
                    onClick={endInterview} 
                    variant="destructive" 
                    className="w-full min-h-[48px]"
                  >
                    <PhoneOff className="h-4 w-4 mr-2" />
                    End Interview
                  </Button>
                </CardContent>
              </Card>
            )}

            {interviewStatus === 'completed' && (
              <Card className="shadow-lg">
                <CardHeader className="p-4 sm:p-6">
                  <CardTitle className="flex items-center gap-2 text-green-600 text-base sm:text-lg">
                    <Clock className="h-4 w-4 sm:h-5 sm:w-5" />
                    Interview Complete
                  </CardTitle>
                  <CardDescription className="text-xs sm:text-sm">
                    Your interview has been completed successfully
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
                  <ResponsiveText
                    size={{ mobile: 'xs', tabletPortrait: 'sm' }}
                    className="text-muted-foreground mb-4"
                  >
                    Thank you for completing the interview. Your responses are being processed.
                  </ResponsiveText>
                  <Button 
                    onClick={() => navigate('/interview-complete', { state: { jobId } })}
                    className="w-full min-h-[48px]"
                  >
                    View Results
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Live Transcript */}
          <Card className="shadow-lg">
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                Live Transcript
                <Badge variant="outline" className="text-[10px] sm:text-xs">Real-time</Badge>
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Live transcription of your interview conversation
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
              <div className="space-y-2 sm:space-y-3 max-h-64 sm:max-h-96 overflow-y-auto">
                {messages.length === 0 ? (
                  <div className="text-center text-muted-foreground py-6 sm:py-8">
                    <Volume2 className="h-6 w-6 sm:h-8 sm:w-8 mx-auto mb-2 opacity-50" />
                    <ResponsiveText size={{ mobile: 'sm', tabletPortrait: 'base' }}>
                      Interview conversation will appear here
                    </ResponsiveText>
                    <ResponsiveText size={{ mobile: 'xs', tabletPortrait: 'sm' }} className="mt-1">
                      Start the interview to see live transcription
                    </ResponsiveText>
                  </div>
                ) : (
                  <div className="space-y-2 sm:space-y-3">
                    {messages.map((message, index) => (
                      <div 
                        key={index} 
                        className={`p-2 sm:p-3 rounded-lg transition-all duration-200 ${
                          message.type === 'user' 
                            ? 'bg-blue-50 border-l-4 border-blue-400 dark:bg-blue-950/30' 
                            : 'bg-green-50 border-l-4 border-green-400 dark:bg-green-950/30'
                        } ${message.isTranscribing ? 'border-2 border-primary/30 animate-pulse' : ''}`}
                      >
                        <div className="flex items-center gap-2 mb-1 sm:mb-2">
                          <div className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${message.type === 'user' ? 'bg-blue-500' : 'bg-green-500'}`}></div>
                          <span className={`text-[10px] sm:text-xs font-medium ${message.type === 'user' ? 'text-blue-700 dark:text-blue-300' : 'text-green-700 dark:text-green-300'}`}>
                            {message.type === 'user' ? 'You' : 'AI Interviewer'}
                          </span>
                          {message.isTranscribing && (
                            <Badge variant="outline" className="text-[10px] animate-pulse">
                              Transcribing...
                            </Badge>
                          )}
                          <span className="text-[10px] sm:text-xs text-muted-foreground ml-auto">
                            {new Date(message.timestamp).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit'
                            })}
                          </span>
                        </div>
                        <p className={`text-xs sm:text-sm leading-relaxed ${
                          message.isTranscribing ? 'italic text-muted-foreground' : ''
                        } ${message.type === 'user' ? 'text-blue-800 dark:text-blue-200' : 'text-green-800 dark:text-green-200'}`}>
                          {message.content}
                          {message.isTranscribing && <span className="animate-pulse ml-1">●</span>}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              {/* Live Status Indicator */}
              <div className="mt-3 sm:mt-4 pt-2 sm:pt-3 border-t">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <div className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${
                      interviewStatus === 'active' ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground'
                    }`}></div>
                    <span className="text-muted-foreground">
                      {interviewStatus === 'active' ? 'Live transcription active' : 'Waiting for interview to start'}
                    </span>
                  </div>
                  <span className="text-muted-foreground">
                    {messages.length} messages
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </ResponsiveGrid>

        {/* Interview Tips */}
        <Card className="mt-4 sm:mt-6">
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="text-base sm:text-lg">Interview Tips</CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
            <ResponsiveGrid
              cols={{ mobile: 1, tabletPortrait: 2 }}
              gap="md"
            >
              <div>
                <ResponsiveText
                  as="h4"
                  size={{ mobile: 'sm', tabletPortrait: 'base' }}
                  weight="medium"
                  className="mb-2"
                >
                  During the Interview:
                </ResponsiveText>
                <ul className="space-y-1 text-muted-foreground text-xs sm:text-sm">
                  <li>• Speak clearly and at a normal pace</li>
                  <li>• Take a moment to think before answering</li>
                  <li>• Be specific with examples</li>
                  <li>• Ask questions when appropriate</li>
                </ul>
              </div>
              <div>
                <ResponsiveText
                  as="h4"
                  size={{ mobile: 'sm', tabletPortrait: 'base' }}
                  weight="medium"
                  className="mb-2"
                >
                  Technical Notes:
                </ResponsiveText>
                <ul className="space-y-1 text-muted-foreground text-xs sm:text-sm">
                  <li>• The AI responds in real-time</li>
                  <li>• Interview duration: {aiSettings?.interview_duration || 15} minutes</li>
                  <li>• You can end the interview at any time</li>
                  <li>• Live transcription captures the entire conversation</li>
                </ul>
              </div>
            </ResponsiveGrid>
          </CardContent>
        </Card>
      </ResponsiveContainer>
    </Layout>
  );
};

export default LiveInterview;
