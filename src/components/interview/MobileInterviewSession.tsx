import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ChevronRight, SkipForward, CheckCircle } from "lucide-react";
import { MobileVideoArea } from "./MobileVideoArea";

interface MobileInterviewSessionProps {
  phase: string;
  currentQuestion: number;
  questions: any[];
  videoEnabled: boolean;
  audioEnabled: boolean;
  setVideoEnabled: (enabled: boolean) => void;
  setAudioEnabled: (enabled: boolean) => void;
  formatTime: (seconds: number) => string;
  onNextQuestion: () => void;
  onCompleteInterview: () => void;
}

export const MobileInterviewSession = ({
  phase,
  currentQuestion,
  questions,
  videoEnabled,
  audioEnabled,
  setVideoEnabled,
  setAudioEnabled,
  formatTime,
  onNextQuestion,
  onCompleteInterview
}: MobileInterviewSessionProps) => {
  const isLastQuestion = currentQuestion === questions.length - 1;
  const currentQ = questions[currentQuestion];

  return (
    <div className="px-4 py-6 space-y-4">
      {/* Progress Header */}
      <div className="sticky top-0 bg-background/95 backdrop-blur-sm py-3 -mx-4 px-4 border-b">
        <div className="flex items-center justify-between mb-2">
          <Badge variant="secondary" className="text-xs">
            Question {currentQuestion + 1} of {questions.length}
          </Badge>
          <Badge variant="outline" className="text-xs">
            {currentQ?.type || 'General'}
          </Badge>
        </div>
        <Progress value={((currentQuestion + 1) / questions.length) * 100} className="h-1" />
      </div>

      {/* Video Area */}
      <Card>
        <CardContent className="p-3">
          <MobileVideoArea
            videoEnabled={videoEnabled}
            audioEnabled={audioEnabled}
            setVideoEnabled={setVideoEnabled}
            setAudioEnabled={setAudioEnabled}
            showRecordingIndicator={true}
          />
        </CardContent>
      </Card>

      {/* Question Card */}
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
              <span className="text-xs font-bold text-primary">{currentQuestion + 1}</span>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm mb-2">Interview Question</h3>
              <p className="text-sm leading-relaxed">{currentQ?.question}</p>
              {currentQ?.context && (
                <p className="text-xs text-muted-foreground mt-2 italic">
                  Context: {currentQ.context}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recording Indicator */}
      <Card className="bg-accent/30">
        <CardContent className="p-3">
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <span className="text-xs font-medium">Recording your response...</span>
          </div>
          <p className="text-xs text-center text-muted-foreground mt-1">
            Speak naturally and take your time
          </p>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="space-y-3 pt-4">
        {!isLastQuestion ? (
          <Button 
            onClick={onNextQuestion}
            size="lg"
            className="w-full h-12"
          >
            Next Question
            <ChevronRight className="h-4 w-4 ml-2" />
          </Button>
        ) : (
          <Button 
            onClick={onCompleteInterview}
            size="lg"
            className="w-full h-12 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
          >
            Complete Interview
            <CheckCircle className="h-4 w-4 ml-2" />
          </Button>
        )}
        
        {!isLastQuestion && (
          <Button 
            onClick={onNextQuestion}
            variant="outline"
            size="sm"
            className="w-full"
          >
            <SkipForward className="h-3 w-3 mr-1" />
            Skip This Question
          </Button>
        )}
      </div>

      {/* Tips */}
      <Card className="bg-accent/20">
        <CardContent className="p-3">
          <h4 className="font-semibold text-xs mb-2">💡 Quick Tip</h4>
          <p className="text-xs text-muted-foreground">
            Use the STAR method: Situation, Task, Action, Result for behavioral questions.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};