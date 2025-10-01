import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Mic, MicOff, Loader2, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface VoiceInterviewAgentProps {
  jobId: string;
  jobTitle?: string;
  companyName?: string;
  onComplete?: (result: any) => void;
}

export const VoiceInterviewAgent: React.FC<VoiceInterviewAgentProps> = ({
  jobId,
  jobTitle = 'Position',
  companyName,
  onComplete
}) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [interviewComplete, setInterviewComplete] = useState(false);
  const { toast } = useToast();

  const startInterview = async () => {
    try {
      setIsConnecting(true);
      console.log('🎤 Starting voice interview for job:', jobId);
      
      // Get signed URL with job context from edge function
      const { data, error } = await supabase.functions.invoke('voice-interview-agent', {
        body: { 
          jobId,
          action: 'start'
        }
      });

      if (error) throw error;

      if (data?.signed_url) {
        // Open ElevenLabs conversation with job context
        window.open(data.signed_url, '_blank', 'width=800,height=600');
        setIsConnected(true);
        
        toast({
          title: "Interview Started",
          description: `Voice interview for ${jobTitle} is now active`,
        });

        // Poll for completion (optional - can be improved with webhooks)
        setTimeout(() => {
          setInterviewComplete(true);
          if (onComplete) {
            onComplete({ jobId, completed: true });
          }
        }, 30000); // Example: Mark as complete after 30s
      }
    } catch (error) {
      console.error('❌ Error starting interview:', error);
      toast({
        title: "Connection Error",
        description: "Failed to start voice interview. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsConnecting(false);
    }
  };

  const endInterview = () => {
    setIsConnected(false);
    setInterviewComplete(true);
    
    toast({
      title: "Interview Ended",
      description: "Voice interview session has been completed.",
    });

    if (onComplete) {
      onComplete({ jobId, completed: true });
    }
  };

  if (interviewComplete) {
    return (
      <Card className="border-success/50 bg-success/5">
        <CardContent className="p-6 text-center">
          <CheckCircle className="h-12 w-12 mx-auto mb-4 text-success" />
          <h3 className="text-lg font-semibold mb-2">Interview Complete!</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Thank you for completing the voice interview for {jobTitle}
          </p>
          <Button onClick={() => setInterviewComplete(false)} variant="outline">
            Start New Interview
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Voice Interview</span>
          {isConnected && (
            <Badge variant="default" className="animate-pulse">
              <Mic className="h-3 w-3 mr-1" />
              Active
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm font-medium mb-1">Position: {jobTitle}</p>
          {companyName && (
            <p className="text-sm text-muted-foreground">Company: {companyName}</p>
          )}
        </div>

        {!isConnected ? (
          <Button
            onClick={startInterview}
            disabled={isConnecting}
            size="lg"
            className="w-full"
          >
            {isConnecting ? (
              <>
                <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                Connecting to AI Interviewer...
              </>
            ) : (
              <>
                <Mic className="h-5 w-5 mr-2" />
                Start Voice Interview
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
            End Interview
          </Button>
        )}

        <div className="bg-muted/50 rounded-lg p-3 text-xs space-y-2">
          <p className="font-medium">Interview Tips:</p>
          <ul className="list-disc list-inside space-y-1 text-muted-foreground">
            <li>Speak clearly and naturally</li>
            <li>Answer questions thoroughly</li>
            <li>Be yourself and authentic</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};
