import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle } from "lucide-react";
import { VideoArea } from "./VideoArea";

interface InterviewSetupProps {
  jobTitle: string;
  aiSettings: any;
  questions: any[];
  videoEnabled: boolean;
  audioEnabled: boolean;
  setVideoEnabled: (enabled: boolean) => void;
  setAudioEnabled: (enabled: boolean) => void;
  onStartInterview: (voiceMode?: boolean) => void;
}

export const InterviewSetup = ({
  jobTitle,
  aiSettings,
  questions,
  videoEnabled,
  audioEnabled,
  setVideoEnabled,
  setAudioEnabled,
  onStartInterview
}: InterviewSetupProps) => {
  return (
    <Card className="shadow-xl">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">AI Interview Setup</CardTitle>
        <CardDescription>
          {jobTitle} • Let's make sure everything is working properly
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Camera/Mic Test */}
        <VideoArea
          videoEnabled={videoEnabled}
          audioEnabled={audioEnabled}
          setVideoEnabled={setVideoEnabled}
          setAudioEnabled={setAudioEnabled}
        />

        {/* Setup Checklist */}
        <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <h3 className="font-semibold mb-3">Technical Requirements</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-success" />
                <span>Camera working</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-success" />
                <span>Microphone working</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-success" />
                <span>Stable internet connection</span>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="font-semibold mb-3">Environment Check</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-success" />
                <span>Quiet space secured</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-success" />
                <span>Good lighting</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-success" />
                <span>Phone on silent</span>
              </div>
            </div>
          </div>
        </div>

         {/* Interview Overview */}
         <div className="bg-accent/30 rounded-lg p-4">
           <h3 className="font-semibold mb-2">Interview Overview</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 text-sm">
             <div>
               <p className="font-medium">Duration</p>
               <p className="text-muted-foreground">{aiSettings?.interviewDuration || 40} minutes</p>
             </div>
             <div>
               <p className="font-medium">Questions</p>
               <p className="text-muted-foreground">{questions.length} structured questions</p>
             </div>
             <div>
               <p className="font-medium">Format</p>
               <p className="text-muted-foreground">
                 {aiSettings?.voiceEnabled ? 'Voice + Video responses' : 'Video responses + Q&A'}
               </p>
             </div>
           </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button 
            size="lg" 
            variant="gradient"
            onClick={() => onStartInterview(true)}
            className="px-8"
          >
            Start Voice Interview
          </Button>
          <Button 
            size="lg" 
            variant="outline"
            onClick={() => onStartInterview(false)}
            className="px-8"
          >
            Start Standard Interview
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};