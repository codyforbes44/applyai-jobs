import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, RotateCcw, MessageSquare } from "lucide-react";
import { VideoArea } from "./VideoArea";
// Voice interview functionality removed - will be reimplemented

interface InterviewSessionProps {
  phase: 'interview' | 'questions' | 'complete';
  currentQuestion: number;
  questions: any[];
  videoEnabled: boolean;
  audioEnabled: boolean;
  setVideoEnabled: (enabled: boolean) => void;
  setAudioEnabled: (enabled: boolean) => void;
  formatTime: (seconds: number) => string;
  onNextQuestion: () => void;
  onCompleteInterview: () => void;
  jobId?: string;
  useVoiceMode?: boolean;
}

export const InterviewSession = ({
  phase,
  currentQuestion,
  questions,
  videoEnabled,
  audioEnabled,
  setVideoEnabled,
  setAudioEnabled,
  formatTime,
  onNextQuestion,
  onCompleteInterview,
  jobId,
  useVoiceMode = false
}: InterviewSessionProps) => {
  if (phase === 'interview') {
    // Voice interview functionality will be reimplemented
    if (useVoiceMode && jobId) {
      return (
        <Card className="shadow-lg">
          <CardContent className="p-6 text-center">
            <p className="text-muted-foreground mb-4">
              Voice interview functionality will be reimplemented soon.
            </p>
            <Button onClick={onCompleteInterview}>
              Back to Application
            </Button>
          </CardContent>
        </Card>
      );
    }

    // Standard interview mode
    return (
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-lg">
            Question {currentQuestion + 1}
          </CardTitle>
          <CardDescription>
            Take your time and answer thoroughly. You have {formatTime(questions[currentQuestion]?.timeLimit || 300)} for this question.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
           <div className="bg-primary/10 border border-primary/20 rounded-lg p-6">
             <p className="text-lg leading-relaxed">
               {questions[currentQuestion]?.question_text || 'Loading question...'}
             </p>
           </div>

          <VideoArea
            videoEnabled={videoEnabled}
            audioEnabled={audioEnabled}
            setVideoEnabled={setVideoEnabled}
            setAudioEnabled={setAudioEnabled}
            showRecordingIndicator={true}
          />

          <div className="flex justify-between">
            <Button variant="outline" disabled={currentQuestion === 0}>
              Previous Question
            </Button>
            <Button onClick={onNextQuestion} variant="default">
              {currentQuestion === questions.length - 1 ? "Move to Q&A" : "Next Question"}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (phase === 'questions') {
    return (
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Your Questions</CardTitle>
          <CardDescription>
            Now it's your turn! Ask any questions you have about the role, company, or team.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="bg-accent/30 rounded-lg p-6 text-center">
            <MessageSquare className="h-12 w-12 mx-auto mb-4 text-primary" />
            <h3 className="font-semibold mb-2">Ask Your Questions</h3>
            <p className="text-muted-foreground mb-4">
              This is your opportunity to learn more about the role and company. 
              Ask anything that would help you make an informed decision.
            </p>
            <p className="text-sm text-muted-foreground">
              You have up to 10 minutes for questions. When you're done, click "Complete Interview" below.
            </p>
          </div>

          <div className="text-center">
            <Button onClick={onCompleteInterview} variant="gradient" size="lg">
              Complete Interview
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (phase === 'complete') {
    return (
      <Card className="shadow-lg">
        <CardContent className="text-center py-12">
          <CheckCircle className="h-16 w-16 text-success mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Interview Completed!</h2>
          <p className="text-muted-foreground mb-4">
            After your interview is complete, your responses will be shared with the employer, and the specific experiences you have shared about your previous employment and applied skills will be assessed.
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <RotateCcw className="h-4 w-4 animate-spin" />
            Processing your interview...
          </div>
        </CardContent>
      </Card>
    );
  }

  return null;
};