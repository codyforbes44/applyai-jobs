import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Mic, MicOff, Loader2, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { createComponentLogger } from '@/utils/logger';

const logger = createComponentLogger('VoiceInterviewAgent');

interface InterviewResult {
  jobId: string;
  completed: boolean;
  [key: string]: unknown;
}

interface VoiceInterviewAgentProps {
  jobId?: string; // Now optional for exploratory mode
  jobTitle?: string;
  companyName?: string;
  onComplete?: (result: InterviewResult) => void;
  mode?: 'exploratory' | 'specific'; // Add mode for different flows
}

export const VoiceInterviewAgent: React.FC<VoiceInterviewAgentProps> = ({
  jobId,
  jobTitle = 'Position',
  companyName,
  onComplete,
  mode = 'specific'
}) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [interviewComplete, setInterviewComplete] = useState(false);
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const { toast } = useToast();

  const startInterview = async () => {
    try {
      setIsConnecting(true);
      
      // Request microphone permission first
      await navigator.mediaDevices.getUserMedia({ audio: true });
      
      logger.info('Starting voice interview', { jobId, mode });
      
      // Get signed URL with job context from edge function
      const { data, error } = await supabase.functions.invoke('voice-interview-agent', {
        body: { jobId }
      });

      if (error) throw error;

      if (data?.signed_url) {
        logger.info('Job context loaded', data.job_context);
        
        // Store signed URL and open in iframe lightbox
        setSignedUrl(data.signed_url);
        setIsConnected(true);
        
        const jobInfo = data.job_context 
          ? ` for ${data.job_context.title} at ${data.job_context.company}`
          : '';
        
        toast({
          title: "🎙️ Voice Interview Started",
          description: `AI interviewer connected${jobInfo}. Questions loaded and ready.`,
        });

        // Poll for completion (can be improved with webhooks)
        setTimeout(() => {
          setInterviewComplete(true);
          if (onComplete) {
            onComplete({ jobId: jobId || 'exploratory', completed: true });
          }
        }, 30000);
      } else {
        throw new Error('No signed URL received');
      }
    } catch (error) {
      logger.error('Error starting interview', { error, jobId, mode });
      
      // Enhanced error messages
      let errorTitle = "Connection Error";
      let errorDescription = "Failed to start voice interview. Please try again.";
      
      if (error instanceof Error) {
        if (error.message.includes('Permission denied') || error.message.includes('NotAllowedError')) {
          errorTitle = "Microphone Access Required";
          errorDescription = "Please allow microphone access to start the voice interview.";
        } else if (error.message.includes('Job not found')) {
          errorTitle = "Job Unavailable";
          errorDescription = "This job is no longer available for interviews.";
        } else if (error.message.includes('rate limit') || error.message.includes('429')) {
          errorTitle = "Daily Limit Reached";
          errorDescription = "You've reached your daily interview limit. Please try again tomorrow.";
        } else if (error.message.includes('ELEVENLABS')) {
          errorTitle = "Service Configuration Error";
          errorDescription = "Voice service is temporarily unavailable. Please contact support.";
        }
      }
      
      toast({
        title: errorTitle,
        description: errorDescription,
        variant: "destructive"
      });
    } finally {
      setIsConnecting(false);
    }
  };

  const endInterview = () => {
    setIsConnected(false);
    setSignedUrl(null);
    setInterviewComplete(true);
    
    toast({
      title: "Interview Ended",
      description: "Voice interview session has been completed.",
    });

    if (onComplete) {
      onComplete({ jobId, completed: true });
    }
  };

  // Full-screen lightbox for active interview
  if (isConnected && signedUrl) {
    return (
      <div className="fixed inset-0 z-50 bg-background">
        <div className="h-full flex flex-col">
          {/* Header with close button */}
          <div className="flex items-center justify-between p-4 border-b bg-background/95 backdrop-blur">
            <div className="flex items-center gap-2">
              <Badge variant="default" className="animate-pulse">
                <Mic className="h-3 w-3 mr-1" />
                Live
              </Badge>
              <span className="text-sm font-medium">
                {mode === 'exploratory' ? 'Voice Job Search' : `${jobTitle} Interview`}
              </span>
            </div>
            <Button 
              onClick={endInterview}
              variant="destructive"
              size="sm"
            >
              <MicOff className="h-4 w-4 mr-2" />
              End Session
            </Button>
          </div>
          
          {/* ElevenLabs Widget Container */}
          <div className="flex-1 w-full flex items-center justify-center p-8">
            <div 
              ref={(el) => {
                if (el && signedUrl && !el.querySelector('elevenlabs-convai')) {
                  // Function to initialize widget after custom element is defined
                  const initializeWidget = async () => {
                    try {
                      // Wait for custom element to be defined
                      await customElements.whenDefined('elevenlabs-convai');
                      logger.info('Custom element elevenlabs-convai is defined');
                      
                      const widget = document.createElement('elevenlabs-convai');
                      widget.setAttribute('signed-url', signedUrl);
                      widget.setAttribute('variant', 'expanded');
                      el.appendChild(widget);
                      logger.info('ElevenLabs widget initialized successfully');
                    } catch (error) {
                      logger.error('Failed to initialize widget', error);
                      toast({
                        title: "Widget Error",
                        description: "Failed to initialize voice interface. Please try again.",
                        variant: "destructive"
                      });
                    }
                  };

                  // Check if script is already loaded
                  const existingScript = document.querySelector('script[src*="convai-widget-embed"]');
                  
                  if (existingScript) {
                    // Script exists, wait for element definition and initialize
                    initializeWidget();
                  } else {
                    // Load script first
                    const script = document.createElement('script');
                    script.src = 'https://unpkg.com/@elevenlabs/convai-widget-embed';
                    script.async = true;
                    script.type = 'text/javascript';
                    
                    script.onload = () => {
                      logger.info('ElevenLabs script loaded successfully');
                      // Wait a bit for script to register the custom element
                      setTimeout(() => {
                        initializeWidget();
                      }, 100);
                    };
                    
                    script.onerror = () => {
                      logger.error('Failed to load ElevenLabs script');
                      toast({
                        title: "Widget Load Error",
                        description: "Failed to load voice interface. Please check your connection and try again.",
                        variant: "destructive"
                      });
                    };
                    
                    document.body.appendChild(script);
                  }
                }
              }}
              className="w-full max-w-4xl h-full"
            />
          </div>
        </div>
      </div>
    );
  }

  if (interviewComplete) {
    const completionMessage = mode === 'exploratory'
      ? "Thank you for chatting with our AI job agent!"
      : `Thank you for completing the voice interview for ${jobTitle}`;
    
    return (
      <Card className="border-success/50 bg-success/5">
        <CardContent className="p-6 text-center">
          <CheckCircle className="h-12 w-12 mx-auto mb-4 text-success" />
          <h3 className="text-lg font-semibold mb-2">Session Complete!</h3>
          <p className="text-sm text-muted-foreground mb-4">
            {completionMessage}
          </p>
          <Button onClick={() => setInterviewComplete(false)} variant="outline">
            Start New Session
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{mode === 'exploratory' ? 'Voice Job Search' : 'Voice Interview'}</span>
          {isConnected && (
            <Badge variant="default" className="animate-pulse">
              <Mic className="h-3 w-3 mr-1" />
              Active
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {mode === 'specific' && (
          <div className="space-y-2 bg-primary/5 rounded-lg p-3">
            <p className="text-sm font-medium">Position: {jobTitle}</p>
            {companyName && (
              <p className="text-sm text-muted-foreground">Company: {companyName}</p>
            )}
            <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
              <span>• 6 structured questions</span>
              <span>• 20-30 min interview</span>
            </div>
          </div>
        )}
        
        {mode === 'exploratory' && (
          <div className="bg-primary/5 rounded-lg p-3">
            <p className="text-sm font-medium mb-1">💬 Conversational Job Search</p>
            <p className="text-xs text-muted-foreground">
              Talk naturally with our AI agent about your career goals, preferences, and explore opportunities
            </p>
          </div>
        )}

        {!isConnected ? (
          <Button
            onClick={startInterview}
            disabled={isConnecting}
            size="lg"
            className="w-full bg-gradient-to-r from-primary to-primary-hover"
          >
            {isConnecting ? (
              <>
                <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                Connecting to AI Agent...
              </>
            ) : (
              <>
                <Mic className="h-5 w-5 mr-2" />
                {mode === 'exploratory' ? 'Start Voice Conversation' : 'Start Voice Interview'}
              </>
            )}
          </Button>
        ) : (
          <Button
            onClick={endInterview}
            variant="destructive"
            size="lg"
            className="w-full"
          >
            <MicOff className="h-5 w-5 mr-2" />
            End Session
          </Button>
        )}

        <div className="bg-muted/50 rounded-lg p-3 text-xs space-y-2">
          <p className="font-medium">{mode === 'exploratory' ? 'Conversation Tips:' : 'Interview Tips:'}</p>
          <ul className="list-disc list-inside space-y-1 text-muted-foreground">
            <li>Speak clearly and naturally</li>
            {mode === 'exploratory' ? (
              <>
                <li>Share what you're looking for</li>
                <li>Ask about specific roles or companies</li>
              </>
            ) : (
              <>
                <li>Questions are tailored to the role from our database</li>
                <li>Take your time with each answer</li>
                <li>The AI interviewer will guide you through each step</li>
              </>
            )}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};
