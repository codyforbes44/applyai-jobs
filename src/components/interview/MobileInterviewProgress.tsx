import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, AlertCircle } from "lucide-react";

interface MobileInterviewProgressProps {
  questions: any[];
  currentQuestion: number;
  phase: string;
}

export const MobileInterviewProgress = ({ questions, currentQuestion, phase }: MobileInterviewProgressProps) => {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <Clock className="h-4 w-4" />
          Progress
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-3">
          {/* Current Status */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Status:</span>
            <Badge variant={phase === 'interview' ? 'default' : 'secondary'} className="text-xs">
              {phase === 'interview' ? 'In Progress' : 'Setup'}
            </Badge>
          </div>

          {/* Questions Grid */}
          <div>
            <div className="text-xs text-muted-foreground mb-2">Questions ({currentQuestion + 1}/{questions.length})</div>
            <div className="grid grid-cols-5 gap-1">
              {questions.map((_, index) => (
                <div
                  key={index}
                  className={`aspect-square rounded text-xs flex items-center justify-center text-white font-medium ${
                    index < currentQuestion
                      ? 'bg-green-500'
                      : index === currentQuestion
                      ? 'bg-primary'
                      : 'bg-muted/50 text-muted-foreground'
                  }`}
                >
                  {index < currentQuestion ? (
                    <CheckCircle className="h-3 w-3" />
                  ) : index === currentQuestion ? (
                    <AlertCircle className="h-3 w-3" />
                  ) : (
                    index + 1
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};