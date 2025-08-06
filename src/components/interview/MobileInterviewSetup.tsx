import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Clock, MessageSquare, Mic } from "lucide-react";
import { MobileVideoArea } from "./MobileVideoArea";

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
          onClick={onStartInterview}
          className="w-full h-12 text-base font-medium bg-gradient-to-r from-primary to-secondary"
        >
          Start AI Interview
        </Button>
        <p className="text-xs text-center text-muted-foreground">
          You'll receive a call at +14782427759 when the interview starts
        </p>
      </div>
    </div>
  );
};