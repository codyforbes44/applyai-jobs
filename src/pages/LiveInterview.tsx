import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Mic, MicOff, Phone, PhoneOff, Volume2, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Layout from "@/components/Layout";
import { useAiSettings } from "@/hooks/useAiSettings";
import { supabase } from "@/integrations/supabase/client";
import { useAnonymousUserContext } from "@/components/AnonymousUserProvider";
import OpenAIRealtimeInterview from "@/components/interview/OpenAIRealtimeInterview";
import ElevenLabsDirectInterview from "@/components/interview/ElevenLabsDirectInterview";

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
  const [timeRemaining, setTimeRemaining] = useState(600); // 10 minutes default
  const [useOpenAIFallback, setUseOpenAIFallback] = useState(false);

  // Removed old ElevenLabs conversation hook - using direct integration now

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
      // Don't show error to user as this is background logging
    }
  };

  const initializeInterview = async () => {
    try {
      console.log('Initializing interview with new direct ElevenLabs integration');

      // Create interview session in database first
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

      // Set interview status to preparing - actual connection will happen when user clicks start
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
    // Record conversation end
    recordVoiceInteraction('system', 'conversation_ended', 'Interview session ended');
    setInterviewStatus('completed');

    // Update interview session status
    if (interviewSessionId) {
      await supabase.from('interview_sessions').update({
        status: 'completed',
        completed_at: new Date().toISOString()
      }).eq('id', interviewSessionId);
    }
  };

  // Calculate progress based on interview duration from settings
  useEffect(() => {
    if (interviewStatus === 'active' && aiSettings?.interview_duration) {
      const totalSeconds = aiSettings.interview_duration * 60; // Convert minutes to seconds
      const interval = setInterval(() => {
        setProgress(prev => Math.min(prev + 100 / totalSeconds * 60, 100)); // Update every minute
      }, 60000); // Update every minute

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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Enhanced Header */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Live AI Interview</h1>
              <p className="text-muted-foreground text-base sm:text-lg mt-1">Advanced conversational AI technology</p>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <Badge variant={interviewStatus === "active" ? "default" : "secondary"} className="px-4 py-2 text-sm">
                {interviewStatus === "active" ? "● Active" : interviewStatus === "preparing" ? "Preparing..." : "Ready"}
              </Badge>
            </div>
          </div>
          {jobData && (
            <div className="mb-6 p-6 bg-gradient-to-r from-primary/10 to-secondary/5 rounded-xl border border-primary/20">
              <h2 className="font-bold text-xl text-primary">{jobData.title}</h2>
              <p className="text-muted-foreground">{jobData.company} • {jobData.location}</p>
            </div>
          )}
          <Progress value={progress} className="h-3 rounded-full" />
          <p className="text-sm text-muted-foreground mt-3 text-center">
            Interview Progress: {Math.round(progress)}% • Powered by Advanced AI
          </p>
        </div>

        {/* Voice Interview Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Interview Controls */}
          <div className="space-y-6">
            {interviewStatus === 'preparing' && (
              <div className="p-6 border-2 border-dashed border-muted-foreground/25 rounded-xl text-center">
                <Volume2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">Interview Ready</h3>
                <p className="text-muted-foreground text-sm mb-4">Your AI interviewer is prepared and waiting to begin the conversation.</p>
                
                {/* Use new ElevenLabs Direct or OpenAI based on preference */}
                {!useOpenAIFallback ? (
                  <ElevenLabsDirectInterview 
                    jobId={jobId || ''}
                    onComplete={(result) => {
                      console.log('Interview completed:', result);
                      setInterviewStatus('completed');
                      setTimeout(() => {
                        navigate('/interview-complete', {
                          state: { jobId, interviewResult: result }
                        });
                      }, 2000);
                    }}
                    onTranscriptUpdate={(entries) => {
                      // Convert transcript entries to messages format
                      const newMessages = entries.map(entry => ({
                        type: entry.speaker === 'ai' ? 'assistant' as const : 'user' as const,
                        content: entry.text,
                        timestamp: entry.timestamp.getTime(),
                        isTranscribing: false
                      }));
                      setMessages(newMessages);
                    }}
                  />
                ) : (
                  <div className="space-y-4">
                    <OpenAIRealtimeInterview 
                      jobTitle={jobData?.title}
                      jobContext={`Job: ${jobData?.title} at ${jobData?.company}. ${jobData?.description}`}
                    />
                    <Button 
                      variant="outline" 
                      onClick={() => setUseOpenAIFallback(false)}
                      className="text-sm"
                    >
                      Try ElevenLabs Instead
                    </Button>
                  </div>
                )}
                
                {!useOpenAIFallback && (
                  <div className="mt-4">
                    <Button 
                      variant="outline" 
                      onClick={() => setUseOpenAIFallback(true)}
                      className="text-sm"
                    >
                      Use OpenAI Alternative
                    </Button>
                  </div>
                )}
              </div>
            )}

            {interviewStatus === 'active' && (
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mic className="h-5 w-5 text-primary" />
                    Interview Active
                  </CardTitle>
                  <CardDescription>
                    Your interview is in progress
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button 
                    onClick={endInterview} 
                    variant="destructive" 
                    className="w-full"
                  >
                    <PhoneOff className="h-4 w-4 mr-2" />
                    End Interview
                  </Button>
                </CardContent>
              </Card>
            )}

            {interviewStatus === 'completed' && (
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-green-600">
                    <Clock className="h-5 w-5" />
                    Interview Complete
                  </CardTitle>
                  <CardDescription>
                    Your interview has been completed successfully
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Thank you for completing the interview. Your responses are being processed.
                  </p>
                  <Button 
                    onClick={() => navigate('/interview-complete', { state: { jobId } })}
                    className="w-full"
                  >
                    View Results
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Live Transcript */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Live Transcript
                <Badge variant="outline" className="text-xs">Real-time</Badge>
              </CardTitle>
              <CardDescription>
                Live transcription of your interview conversation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {messages.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">
                    <Volume2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>Interview conversation will appear here</p>
                    <p className="text-sm mt-1">Start the interview to see live transcription</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {messages.map((message, index) => (
                      <div 
                        key={index} 
                        className={`p-3 rounded-lg transition-all duration-200 ${
                          message.type === 'user' 
                            ? 'bg-blue-50 border-l-4 border-blue-400' 
                            : 'bg-green-50 border-l-4 border-green-400'
                        } ${message.isTranscribing ? 'border-2 border-primary/30 animate-pulse' : ''}`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <div className={`w-2 h-2 rounded-full ${message.type === 'user' ? 'bg-blue-500' : 'bg-green-500'}`}></div>
                          <span className={`text-xs font-medium ${message.type === 'user' ? 'text-blue-700' : 'text-green-700'}`}>
                            {message.type === 'user' ? 'You' : 'AI Interviewer'}
                          </span>
                          {message.isTranscribing && (
                            <Badge variant="outline" className="text-xs animate-pulse">
                              Transcribing...
                            </Badge>
                          )}
                          <span className="text-xs text-muted-foreground ml-auto">
                            {new Date(message.timestamp).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit'
                            })}
                          </span>
                        </div>
                        <p className={`text-sm leading-relaxed ${
                          message.isTranscribing ? 'italic text-muted-foreground' : ''
                        } ${message.type === 'user' ? 'text-blue-800' : 'text-green-800'}`}>
                          {message.content}
                          {message.isTranscribing && <span className="animate-pulse ml-1">●</span>}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              {/* Live Status Indicator */}
              <div className="mt-4 pt-3 border-t">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${
                      interviewStatus === 'active' ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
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
        </div>

        {/* Interview Tips */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Interview Tips</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div>
                <h4 className="font-medium mb-2">During the Interview:</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• Speak clearly and at a normal pace</li>
                  <li>• Take a moment to think before answering</li>
                  <li>• Be specific with examples</li>
                  <li>• Ask questions when appropriate</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium mb-2">Technical Notes:</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• The AI responds in real-time</li>
                  <li>• Interview duration: {aiSettings?.interview_duration || 15} minutes</li>
                  <li>• You can end the interview at any time</li>
                  <li>• Live transcription captures the entire conversation</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default LiveInterview;