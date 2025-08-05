import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface InterviewProgressProps {
  questions: any[];
  currentQuestion: number;
  phase: 'setup' | 'interview' | 'questions' | 'complete';
}

export const InterviewProgress = ({ questions, currentQuestion, phase }: InterviewProgressProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Progress</CardTitle>
      </CardHeader>
      <CardContent>
         <div className="space-y-3">
           {questions.map((q, index) => (
             <div key={q.id || index} className="flex items-center gap-3">
               <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                 index < currentQuestion ? 'bg-success text-success-foreground' :
                 index === currentQuestion ? 'bg-primary text-primary-foreground' :
                 'bg-muted text-muted-foreground'
               }`}>
                 {index < currentQuestion ? '✓' : index + 1}
               </div>
               <span className={`text-sm ${
                 index <= currentQuestion ? 'text-foreground' : 'text-muted-foreground'
               }`}>
                 {q.question_type || `Question ${index + 1}`}
               </span>
             </div>
           ))}
          <div className="flex items-center gap-3">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
              phase === 'questions' || phase === 'complete' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
            }`}>
              Q&A
            </div>
            <span className={`text-sm ${
              phase === 'questions' || phase === 'complete' ? 'text-foreground' : 'text-muted-foreground'
            }`}>
              Your Questions
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};