import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Clock, MessageSquare, Mic, Loader2 } from "lucide-react";
import { MobileVideoArea } from "./MobileVideoArea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useIsMobile } from "@/hooks/use-mobile";

interface MobileInterviewSetupProps {
  jobTitle: string;
  aiSettings: any;
  questions: any[];
  videoEnabled: boolean;
  audioEnabled: boolean;
  setVideoEnabled: (enabled: boolean) => void;
  setAudioEnabled: (enabled: boolean) => void;
  onStartInterview: () => void;
}

export const MobileInterviewSetup = ({
  jobTitle,
  aiSettings,
  questions,
  videoEnabled,
  audioEnabled,
  setVideoEnabled,
  setAudioEnabled,
  onStartInterview
}: MobileInterviewSetupProps) => {
  const { toast } = useToast();
  const [isStarting, setIsStarting] = useState(false);
  const isMobile = useIsMobile();

  const handleStartInterview = async () => {
    try {
      setIsStarting(true);
      
      // Request microphone permission
      await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Get the job ID from the URL or context (you may need to pass this as a prop)
      const urlParams = new URLSearchParams(window.location.search);
      const jobId = urlParams.get('jobId');
      
      if (!jobId) {
        throw new Error('Job ID not found');
      }
      
      // Get signed URL for voice interview agent
      const { data, error } = await supabase.functions.invoke('voice-interview-agent', {
        body: { jobId }
      });

      if (error) throw error;

      if (data?.signed_url) {
        // For mobile, open in same window for better experience
        if (isMobile) {
          window.location.href = data.signed_url;
        } else {
          window.open(data.signed_url, 'AI Interview', 'width=600,height=800,popup');
        }
        
        toast({
          title: "🎙️ Voice Interview Started",
          description: "Start talking to begin your interview",
        });
      } else {
        throw new Error('Unable to connect to voice agent');
      }
    } catch (error) {
      let errorMessage = "Failed to start voice interview. Please try again.";
      
      if (error instanceof Error) {
        if (error.message.includes('Permission denied')) {
          errorMessage = "Microphone access is required for voice interviews";
        } else if (error.message.includes('rate limit')) {
          errorMessage = "Daily session limit reached. Please try again tomorrow.";
        } else {
          errorMessage = error.message;
        }
      }
      
      toast({
        title: "Connection Error",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <div className="px-4 py-6 space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-xl font-bold mb-2">AI Interview Setup</h1>
        <p className="text-sm text-muted-foreground">{jobTitle}</p>
      </div>

      {/* Camera/Mic Test */}
      <Card>
        <CardContent className="p-4">
          <MobileVideoArea
            videoEnabled={videoEnabled}
            audioEnabled={audioEnabled}
            setVideoEnabled={setVideoEnabled}
            setAudioEnabled={setAudioEnabled}
          />
        </CardContent>
      </Card>

      {/* Quick Checklist */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Ready to Start?</CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-3">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-3 w-3 text-success flex-shrink-0" />
              <span>Camera working</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-3 w-3 text-success flex-shrink-0" />
              <span>Microphone working</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-3 w-3 text-success flex-shrink-0" />
              <span>Quiet space</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-3 w-3 text-success flex-shrink-0" />
              <span>Phone on silent</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Interview Info */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center mb-1 mx-auto">
                <Clock className="h-4 w-4 text-primary" />
              </div>
              <div className="text-xs font-medium">{aiSettings?.interviewDuration || 40} min</div>
            </div>
            <div>
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center mb-1 mx-auto">
                <MessageSquare className="h-4 w-4 text-primary" />
              </div>
              <div className="text-xs font-medium">{questions.length} questions</div>
            </div>
            <div>
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center mb-1 mx-auto">
                <Mic className="h-4 w-4 text-primary" />
              </div>
              <div className="text-xs font-medium">Voice + Video</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Tips */}
      <Card className="bg-accent/30">
        <CardContent className="p-4">
          <h3 className="font-semibold text-sm mb-2">Quick Tips</h3>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>• Speak clearly and at a normal pace</li>
            <li>• Look at the camera when answering</li>
            <li>• Take your time to think before responding</li>
          </ul>
        </CardContent>
      </Card>

      {/* Start Button */}
      <div className="space-y-3">
        <Button 
          size="lg" 
          onClick={handleStartInterview}
          disabled={isStarting}
          className="w-full h-12 text-base font-medium bg-gradient-to-r from-primary to-secondary"
        >
          {isStarting ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Connecting...
            </>
          ) : (
            <>
              <Mic className="mr-2 h-5 w-5" />
              Start AI Interview
            </>
          )}
        </Button>
        <p className="text-xs text-center text-muted-foreground">
          Voice interview will start in your browser
        </p>
      </div>
    </div>
  );
};