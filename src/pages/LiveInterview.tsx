import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useConversation } from "@11labs/react";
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
interface Message {
  type: 'user' | 'assistant';
  content: string;
  timestamp: number;
  isTranscribing?: boolean;
}
const LiveInterview = () => {
  const {
    jobId
  } = useParams();
  const navigate = useNavigate();
  const {
    toast
  } = useToast();
  const {
    settings: aiSettings,
    loading: settingsLoading
  } = useAiSettings();
  const { anonymousUser } = useAnonymousUserContext();
  const [messages, setMessages] = useState<Message[]>([]);
  const [interviewStatus, setInterviewStatus] = useState<'preparing' | 'active' | 'completed'>('preparing');
  const [progress, setProgress] = useState(0);
  const [jobData, setJobData] = useState<any>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [interviewSessionId, setInterviewSessionId] = useState<string | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(600); // 10 minutes default
  const [useOpenAIFallback, setUseOpenAIFallback] = useState(false);

  const conversation = useConversation({
    onConnect: () => {
      console.log('📞 Connected to ElevenLabs');
      setInterviewStatus('active');

      // Add a test message to show transcript functionality
      setTimeout(() => {
        console.log('📝 Adding test transcript message');
        setMessages(prev => [...prev, {
          type: 'assistant',
          content: 'Hello! Welcome to your interview. I can see you\'ve connected successfully. Please introduce yourself to begin.',
          timestamp: Date.now(),
          isTranscribing: false
        }]);
      }, 2000);
      toast({
        title: "Interview Started",
        description: "Your AI interview is now live. Speak clearly and naturally."
      });
    },
    onDisconnect: () => {
      console.log('📞 Disconnected from ElevenLabs');
      if (interviewStatus === 'active') {
        setInterviewStatus('completed');
        setTimeout(() => {
          navigate('/interview-complete', {
            state: {
              jobId,
              conversationId
            }
          });
        }, 2000);
      }
    },
    onMessage: message => {
      console.log('📝 TRANSCRIPT DEBUG - Received message:', JSON.stringify(message, null, 2));
      console.log('📝 TRANSCRIPT DEBUG - Message type:', typeof message);
      console.log('📝 TRANSCRIPT DEBUG - Message keys:', Object.keys(message));

      // Type-safe message handling with casting
      const messageObj = message as any;

      // Handle user messages - try multiple possible formats
      if (messageObj.source === 'user' || messageObj.type === 'user' || messageObj.role === 'user') {
        const content = messageObj.message || messageObj.text || messageObj.content || messageObj.transcript || '';
        console.log('📝 TRANSCRIPT DEBUG - User message content:', content);
        if (content) {
          setMessages(prev => {
            console.log('📝 TRANSCRIPT DEBUG - Adding user message to state');
            return [...prev, {
              type: 'user',
              content,
              timestamp: Date.now(),
              isTranscribing: false
            }];
          });

          // Record user voice interaction
          recordVoiceInteraction('candidate', 'message', content);
        }
      }

      // Handle AI responses - try multiple possible formats
      else if (messageObj.source === 'ai' || messageObj.type === 'ai' || messageObj.role === 'assistant' || messageObj.source === 'agent') {
        const content = messageObj.message || messageObj.text || messageObj.content || messageObj.transcript || '';
        console.log('📝 TRANSCRIPT DEBUG - AI message content:', content);
        if (content) {
          setMessages(prev => {
            console.log('📝 TRANSCRIPT DEBUG - Adding AI message to state');
            return [...prev, {
              type: 'assistant',
              content,
              timestamp: Date.now(),
              isTranscribing: false
            }];
          });

          // Record AI voice interaction
          recordVoiceInteraction('agent', 'message', content);
        }
      }

      // Handle any message that might contain text - fallback
      else if (messageObj.message || messageObj.text || messageObj.content) {
        const content = messageObj.message || messageObj.text || messageObj.content;
        console.log('📝 TRANSCRIPT DEBUG - Fallback message content:', content);

        // Try to determine speaker from context or default to user
        const isAI = messageObj.source === 'ai' || messageObj.type === 'ai' || messageObj.role === 'assistant';
        setMessages(prev => {
          console.log('📝 TRANSCRIPT DEBUG - Adding fallback message to state');
          return [...prev, {
            type: isAI ? 'assistant' : 'user',
            content,
            timestamp: Date.now(),
            isTranscribing: false
          }];
        });
        recordVoiceInteraction(isAI ? 'agent' : 'candidate', 'message', content);
      }

      // If no recognizable content, log for debugging
      else {
        console.log('📝 TRANSCRIPT DEBUG - No recognizable content in message');
      }
    },
    onError: error => {
      console.error('❌ Conversation error:', error);
      
      // Handle specific ElevenLabs errors
      const errorMessage = (typeof error === 'string' ? error : (error as any)?.message || String(error) || '');
      
      if (errorMessage.includes('429') || errorMessage.includes('system_busy') || errorMessage.includes('heavy traffic')) {
        toast({
          title: "Service Temporarily Busy",
          description: "ElevenLabs is experiencing high traffic. The interview will automatically retry shortly.",
          variant: "destructive"
        });
        
        // Auto-retry after delay for 429 errors
        setTimeout(() => {
          console.log('Auto-retrying interview after 429 error...');
          if (jobData && aiSettings) {
            initializeInterview();
          }
        }, 10000); // Wait 10 seconds before retry
        
      } else if (errorMessage.includes('quota') || errorMessage.includes('limit')) {
        toast({
          title: "Usage Limit Reached",
          description: "The interview service has reached its usage limit. Please contact support.",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Interview Error",
          description: "Connection error occurred. Please refresh the page and try again.",
          variant: "destructive"
        });
      }
    }
  });
  useEffect(() => {
    loadJobData();
  }, [jobId]);
  useEffect(() => {
    if (jobData && aiSettings && !settingsLoading) {
      initializeInterview();
    }
    return () => {
      conversation.endSession();
    };
  }, [jobData, aiSettings, settingsLoading]);
  const loadJobData = async () => {
    if (!jobId) return;
    try {
      const {
        data,
        error
      } = await supabase.from('jobs').select('*').eq('id', jobId).single();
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
          anonymousUserId: anonymousUser?.id  // Include anonymous user ID
        }
      });
    } catch (error) {
      console.error('Error recording voice interaction:', error);
      // Don't show error to user as this is background logging
    }
  };
  const initializeInterview = async () => {
    try {
      // Let the ElevenLabs SDK handle microphone permission during startSession
      console.log('Initializing interview without pre-requesting microphone; ElevenLabs will prompt as needed');

      // Create interview session in database first
      const {
        data: sessionData,
        error: sessionError
      } = await supabase.from('interview_sessions').insert({
        application_id: '00000000-0000-0000-0000-000000000000',
        // Placeholder - you might want to create a proper application flow
        status: 'in_progress',
        started_at: new Date().toISOString()
      }).select().single();
      if (sessionError) {
        console.error('Error creating interview session:', sessionError);
        // Continue anyway - this shouldn't block the interview
      } else {
        setInterviewSessionId(sessionData.id);
      }

      // Create job context for the agent
      const jobContext = `
        Job Title: ${jobData.title}
        Company: ${jobData.company}
        Location: ${jobData.location}
        Job Type: ${jobData.job_type}
        
        Job Description: ${jobData.description}
        
        Requirements: ${jobData.requirements.join(', ')}
        
        Benefits: ${jobData.benefits.join(', ')}
        
        Salary Range: ${jobData.salary_range || 'Not specified'}
      `;

      // Get signed URL with job context from our edge function with retry logic
      let urlData;
      let retryCount = 0;
      const maxRetries = 3;
      
      while (retryCount < maxRetries) {
        try {
          const { data, error: urlError } = await supabase.functions.invoke('elevenlabs-interview', {
            body: { jobId }
          });
          
          if (urlError) {
            throw new Error(urlError.message || 'Failed to get interview URL');
          }
          
          if (!data?.signed_url) {
            throw new Error('No signed URL received from server');
          }
          
          urlData = data;
          break; // Success, exit retry loop
          
        } catch (apiError: any) {
          retryCount++;
          console.error(`Interview URL fetch failed (attempt ${retryCount}/${maxRetries}):`, apiError);
          
          const errorMessage = apiError?.message || apiError?.toString() || '';
          
          // Check if it's a 429 or system busy error
          if (errorMessage.includes('429') || errorMessage.includes('system_busy') || errorMessage.includes('heavy traffic')) {
            if (retryCount < maxRetries) {
              const delay = Math.pow(2, retryCount) * 3000; // Exponential backoff: 3s, 6s, 12s
              toast({
                title: "Service Busy - Retrying",
                description: `ElevenLabs is busy. Retrying in ${delay/1000} seconds... (${retryCount}/${maxRetries})`,
              });
              await new Promise(resolve => setTimeout(resolve, delay));
              continue;
            }
          }
          
          // If we've exhausted retries or it's not a retryable error
          if (retryCount >= maxRetries) {
            if (errorMessage.includes('429') || errorMessage.includes('system_busy')) {
              throw new Error('ElevenLabs service is overloaded. Please try again later or upgrade your subscription for priority access.');
            } else {
              throw new Error('Failed to get interview URL after multiple attempts');
            }
          }
        }
      }
      console.log('Starting interview with context:', urlData.job_context);

      // Create enhanced dynamic prompt for the agent with comprehensive job context
      const dynamicPrompt = `You are an experienced AI interviewer conducting a professional interview for the position of "${jobData.title}" at ${jobData.company}.

${urlData.job_context}

Your role is to conduct a thorough assessment based on the job description and requirements above. Start by welcoming the candidate warmly, then systematically evaluate their qualifications against the specific job criteria. Make sure to:

1. Reference specific aspects of the job description when asking questions
2. Assess how the candidate's experience aligns with the listed requirements  
3. Ask follow-up questions that dive deeper into relevant skills and experience
4. Maintain a professional yet conversational tone throughout

Begin the interview now.`;
      console.log('📞 Starting conversation with agent ID and signed URL data');

      // Extract agent ID from the signed URL for the conversation
      const url = new URL(urlData.signed_url);
      const agentId = url.searchParams.get('agent_id') || "agent_3001k1v7zbqdf80txwzf51e209rm";
      console.log('📞 Using agent ID:', agentId);
      
      const id = await conversation.startSession({
        agentId: agentId,
        overrides: {
          agent: {
            prompt: {
              prompt: dynamicPrompt
            },
            firstMessage: `Hello! Welcome to your interview for the ${jobData.title} position at ${jobData.company}. I'm excited to learn more about your background and how your experience aligns with this specific role.

Based on the job description, we're looking for someone who can ${jobData.description.split('.')[0].toLowerCase()}. I'd love to start by having you briefly introduce yourself and tell me what specifically interests you about this ${jobData.title} position and how you see your experience fitting with our requirements.`
          }
        }
      });
      setConversationId(id);

      // Record conversation start
      recordVoiceInteraction('system', 'conversation_started', 'Interview session started', {
        jobId,
        jobTitle: jobData.title,
        company: jobData.company
      });
    } catch (error) {
      console.error('Error initializing interview:', error);
      toast({
        title: "Interview Connection Error",
        description: error instanceof Error ? error.message : "Failed to start the interview.",
        variant: "destructive"
      });
    }
  };
  const toggleMute = () => {
    // ElevenLabs handles muting internally
    toast({
      title: "Mute/Unmute",
      description: "Use your browser's microphone controls or the conversation interface"
    });
  };
  const endInterview = async () => {
    // Record conversation end
    recordVoiceInteraction('system', 'conversation_ended', 'Interview session ended');
    await conversation.endSession();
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
  return <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Enhanced Header */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Live AI Interview</h1>
              <p className="text-muted-foreground text-base sm:text-lg mt-1">Advanced conversational AI technology</p>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <Badge variant={conversation.status === "connected" ? "default" : "secondary"} className="px-4 py-2 text-sm">
                {conversation.status === "connected" ? "● Connected" : "Connecting..."}
              </Badge>
              
            </div>
          </div>
          {jobData && <div className="mb-6 p-6 bg-gradient-to-r from-primary/10 to-secondary/5 rounded-xl border border-primary/20">
              <h2 className="font-bold text-xl text-primary">{jobData.title}</h2>
              <p className="text-muted-foreground">{jobData.company} • {jobData.location}</p>
            </div>}
          <Progress value={progress} className="h-3 rounded-full" />
          <p className="text-sm text-muted-foreground mt-3 text-center">
            Interview Progress: {Math.round(progress)}% • Powered by Advanced AI
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Enhanced Interview Controls */}
          <Card className="shadow-xl bg-gradient-to-br from-background to-accent/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-xl">
                <Mic className="h-6 w-6 text-primary" />
                AI Interview Controls
              </CardTitle>
              <CardDescription className="text-base">
                Manage your live interview session with our advanced AI interviewer
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-4">
                <Button onClick={endInterview} variant="destructive" size="lg" className="flex-1 py-3" disabled={conversation.status !== 'connected'}>
                  <PhoneOff className="h-5 w-5 mr-2" />
                  End Interview
                </Button>
              </div>
              
              <div className="flex items-center justify-center p-8 bg-gradient-to-r from-accent/30 to-primary/10 rounded-xl">
                {conversation.status === 'connected' && conversation.isSpeaking && <div className="flex items-center gap-3">
                    <div className="w-4 h-4 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-base font-medium">AI Speaking...</span>
                  </div>}
                {conversation.status === 'connected' && !conversation.isSpeaking && <div className="flex items-center gap-3">
                    <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse"></div>
                    <span className="text-base font-medium">Listening for your response...</span>
                  </div>}
                {conversation.status !== 'connected' && <div className="flex items-center gap-3">
                    <div className="w-4 h-4 bg-gray-400 rounded-full animate-pulse"></div>
                    <span className="text-base text-muted-foreground">Connecting to AI interviewer...</span>
                  </div>}
              </div>
              
              <div className="text-center space-y-3">
                <p className="text-base font-medium">Status: {interviewStatus}</p>
                <p className="text-sm text-muted-foreground">
                  {interviewStatus === 'active' ? `Speak naturally and clearly. Interview duration: ${aiSettings?.interview_duration || 15} minutes.` : interviewStatus === 'preparing' ? "Setting up your AI interview session..." : "Interview completed. Generating comprehensive summary..."}
                </p>
              </div>
            </CardContent>
          </Card>

          {useOpenAIFallback && (
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  OpenAI Fallback Interview
                  <Badge variant="outline" className="text-xs">Fallback</Badge>
                </CardTitle>
                <CardDescription>
                  Microphone was blocked; start the OpenAI-powered interview below.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <OpenAIRealtimeInterview 
                  jobTitle={jobData?.title}
                  jobContext={jobData ? `Job Title: ${jobData.title}\nCompany: ${jobData.company}\nLocation: ${jobData.location}\nType: ${jobData.job_type}\nRequirements: ${(jobData.requirements || []).join(', ')}` : undefined}
                />
              </CardContent>
            </Card>
          )}

          {/* Enhanced Real-time Conversation Transcript */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Live Transcript
                <Badge variant="outline" className="text-xs">
                  Real-time
                </Badge>
              </CardTitle>
              <CardDescription>
                Live transcription of your interview conversation with AI
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {messages.length === 0 ? <div className="text-center text-muted-foreground py-8">
                    <Volume2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>Interview conversation will appear here</p>
                    <p className="text-sm mt-1">Speak to begin your interview</p>
                  </div> : <div className="space-y-3">
                    {messages.map((message, index) => <div key={index} className={`p-3 rounded-lg transition-all duration-200 ${message.type === 'user' ? 'bg-blue-50 border-l-4 border-blue-400' : 'bg-green-50 border-l-4 border-green-400'} ${message.isTranscribing ? 'border-2 border-primary/30 animate-pulse' : ''}`}>
                        <div className="flex items-center gap-2 mb-2">
                          <div className={`w-2 h-2 rounded-full ${message.type === 'user' ? 'bg-blue-500' : 'bg-green-500'}`}></div>
                          <span className={`text-xs font-medium ${message.type === 'user' ? 'text-blue-700' : 'text-green-700'}`}>
                            {message.type === 'user' ? 'You' : 'AI Interviewer'}
                          </span>
                          {message.isTranscribing && <Badge variant="outline" className="text-xs animate-pulse">
                              Transcribing...
                            </Badge>}
                          <span className="text-xs text-muted-foreground ml-auto">
                            {new Date(message.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit'
                      })}
                          </span>
                        </div>
                        <p className={`text-sm leading-relaxed ${message.isTranscribing ? 'italic text-muted-foreground' : ''} ${message.type === 'user' ? 'text-blue-800' : 'text-green-800'}`}>
                          {message.content}
                          {message.isTranscribing && <span className="animate-pulse ml-1">●</span>}
                        </p>
                      </div>)}
                    
                    {/* Auto-scroll to bottom */}
                    <div ref={el => {
                  if (el && messages.length > 0) {
                    el.scrollIntoView({
                      behavior: 'smooth'
                    });
                  }
                }} />
                  </div>}
              </div>
              
              {/* Live Status Indicator */}
              <div className="mt-4 pt-3 border-t">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${conversation.status === 'connected' ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
                    <span className="text-muted-foreground">
                      {conversation.status === 'connected' ? 'Live transcription active' : 'Connecting...'}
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
                  <li>• Use the mute button if you need a moment</li>
                  <li>• The AI responds in real-time</li>
                  <li>• Interview duration: {aiSettings?.interview_duration || 15} minutes</li>
                  <li>• You can end the interview at any time</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>;
};
export default LiveInterview;