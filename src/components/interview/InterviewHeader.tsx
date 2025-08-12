import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Clock } from "lucide-react";

interface InterviewHeaderProps {
  isMobile: boolean;
  jobTitle: string;
  isRecording: boolean;
  timeRemaining: number;
  formatTime: (time: number) => string;
  currentQuestion?: number;
  questions?: any[];
  phase?: string;
}

export const InterviewHeader = ({
  isMobile,
  jobTitle,
  isRecording,
  timeRemaining,
  formatTime,
  currentQuestion,
  questions,
  phase
}: InterviewHeaderProps) => {
  if (isMobile) {
    return (
      <div className="sticky top-0 bg-background/95 backdrop-blur-sm border-b px-4 py-3 z-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-sm font-semibold">{jobTitle}</h1>
            <p className="text-xs text-muted-foreground">AI Interview</p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant={isRecording ? "destructive" : "secondary"} className="text-xs px-2 py-1">
              {isRecording ? "● REC" : "Paused"}
            </Badge>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span className="font-mono">{formatTime(timeRemaining)}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-4 gap-3 lg:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">AI Interview in Progress</h1>
          <p className="text-muted-foreground text-sm sm:text-base">{jobTitle}</p>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
          <Badge variant={isRecording ? "destructive" : "secondary"} className="px-3 py-1 w-fit">
            {isRecording ? "● Recording" : "Paused"}
          </Badge>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span className="font-mono text-sm sm:text-base">{formatTime(timeRemaining)}</span>
          </div>
        </div>
      </div>
      
      {phase === 'interview' && currentQuestion !== undefined && questions && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">
              Question {currentQuestion + 1} of {questions.length}
            </span>
            <span className="text-sm text-muted-foreground">
              {questions[currentQuestion].type}
            </span>
          </div>
          <Progress value={((currentQuestion + 1) / questions.length) * 100} className="h-2" />
        </div>
      )}
    </div>
  );
};