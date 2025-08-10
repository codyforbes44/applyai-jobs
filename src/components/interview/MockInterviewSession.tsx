import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import PracticeRecording from './PracticeRecording';
import { 
  Clock, 
  CheckCircle, 
  ArrowRight, 
  ArrowLeft, 
  Trophy,
  Star,
  BarChart3,
  Target
} from 'lucide-react';

interface MockInterviewSessionProps {
  moduleType: string;
  questions: string[];
  onComplete?: (score: number) => void;
}

interface QuestionResult {
  question: string;
  completed: boolean;
  score?: number;
}

export default function MockInterviewSession({ 
  moduleType, 
  questions, 
  onComplete 
}: MockInterviewSessionProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [sessionCompleted, setSessionCompleted] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [endTime, setEndTime] = useState<Date | null>(null);
  const [questionResults, setQuestionResults] = useState<QuestionResult[]>([]);
  const [sessionStats, setSessionStats] = useState<any>(null);

  useEffect(() => {
    // Initialize question results
    setQuestionResults(questions.map(q => ({ question: q, completed: false })));
  }, [questions]);

  const startSession = () => {
    setSessionStarted(true);
    setStartTime(new Date());
    toast({
      title: "Mock Interview Started",
      description: "Good luck! Take your time and speak naturally.",
    });
  };

  const handleQuestionComplete = () => {
    const updatedResults = [...questionResults];
    updatedResults[currentQuestionIndex].completed = true;
    setQuestionResults(updatedResults);

    if (currentQuestionIndex < questions.length - 1) {
      toast({
        title: "Question Complete",
        description: "Moving to the next question...",
      });
      setTimeout(() => setCurrentQuestionIndex(prev => prev + 1), 1500);
    } else {
      completeSession();
    }
  };

  const completeSession = async () => {
    setEndTime(new Date());
    setSessionCompleted(true);
    
    try {
      // Calculate session statistics
      const completedQuestions = questionResults.filter(r => r.completed).length;
      const totalDuration = startTime ? Math.round((new Date().getTime() - startTime.getTime()) / 1000 / 60) : 0;
      
      const stats = {
        totalQuestions: questions.length,
        completedQuestions,
        duration: totalDuration,
        moduleType,
        completionRate: Math.round((completedQuestions / questions.length) * 100),
      };

      setSessionStats(stats);

      // Save session to database
      if (user) {
        const { error } = await supabase
          .from('interview_preparation')
          .upsert({
            user_id: user.id,
            preparation_type: `mock_${moduleType}`,
            content: {
              session_stats: stats,
              questions: questionResults.map(q => ({
                question: q.question,
                completed: q.completed,
                score: q.score || null
              })),
              session_date: new Date().toISOString(),
            } as any,
            progress: stats.completionRate,
            completed_at: stats.completionRate === 100 ? new Date().toISOString() : null,
          });

        if (error) {
          console.error('Error saving session:', error);
        }
      }

      toast({
        title: "Session Complete!",
        description: `You completed ${completedQuestions}/${questions.length} questions.`,
      });

      onComplete?.(stats.completionRate);

    } catch (error) {
      console.error('Error completing session:', error);
      toast({
        title: "Error",
        description: "Failed to save session results.",
        variant: "destructive",
      });
    }
  };

  const goToQuestion = (index: number) => {
    if (index >= 0 && index < questions.length) {
      setCurrentQuestionIndex(index);
    }
  };

  const getSessionDuration = () => {
    if (!startTime) return 0;
    const endTimeToUse = endTime || new Date();
    return Math.round((endTimeToUse.getTime() - startTime.getTime()) / 1000 / 60);
  };

  if (!sessionStarted) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Mock Interview Session
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center space-y-4">
            <div className="p-6 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg">
              <h3 className="text-xl font-semibold mb-2">Ready for your mock interview?</h3>
              <p className="text-muted-foreground">
                This session includes {questions.length} {moduleType} questions.
                Take your time and practice as if this were a real interview.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-accent/50 rounded-lg">
                <Clock className="h-8 w-8 mx-auto mb-2 text-primary" />
                <div className="font-semibold">~{questions.length * 3} minutes</div>
                <div className="text-sm text-muted-foreground">Estimated time</div>
              </div>
              <div className="text-center p-4 bg-accent/50 rounded-lg">
                <BarChart3 className="h-8 w-8 mx-auto mb-2 text-primary" />
                <div className="font-semibold">AI Analysis</div>
                <div className="text-sm text-muted-foreground">Detailed feedback</div>
              </div>
              <div className="text-center p-4 bg-accent/50 rounded-lg">
                <Trophy className="h-8 w-8 mx-auto mb-2 text-primary" />
                <div className="font-semibold">Progress Tracking</div>
                <div className="text-sm text-muted-foreground">Monitor improvement</div>
              </div>
            </div>
          </div>

          <Button onClick={startSession} size="lg" className="w-full">
            Start Mock Interview
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (sessionCompleted && sessionStats) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Session Complete!
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center">
            <div className="text-4xl font-bold text-primary mb-2">
              {sessionStats.completionRate}%
            </div>
            <p className="text-muted-foreground">Completion Rate</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-accent/50 rounded-lg">
              <div className="font-semibold text-lg">{sessionStats.completedQuestions}</div>
              <div className="text-xs text-muted-foreground">Questions Answered</div>
            </div>
            <div className="text-center p-3 bg-accent/50 rounded-lg">
              <div className="font-semibold text-lg">{sessionStats.totalQuestions}</div>
              <div className="text-xs text-muted-foreground">Total Questions</div>
            </div>
            <div className="text-center p-3 bg-accent/50 rounded-lg">
              <div className="font-semibold text-lg">{sessionStats.duration}</div>
              <div className="text-xs text-muted-foreground">Minutes</div>
            </div>
            <div className="text-center p-3 bg-accent/50 rounded-lg">
              <Badge 
                variant={sessionStats.completionRate === 100 ? "default" : "secondary"}
                className="text-lg px-3 py-1"
              >
                {sessionStats.completionRate === 100 ? "Complete" : "Partial"}
              </Badge>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold">Questions Overview:</h4>
            {questionResults.map((result, index) => (
              <div 
                key={index} 
                className="flex items-center gap-3 p-3 bg-accent/30 rounded-lg"
              >
                <div className="flex-shrink-0">
                  {result.completed ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <div className="h-5 w-5 rounded-full border-2 border-muted-foreground/30" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium">Question {index + 1}</div>
                  <div className="text-xs text-muted-foreground truncate">
                    {result.question}
                  </div>
                </div>
                <Badge variant={result.completed ? "default" : "secondary"}>
                  {result.completed ? "Completed" : "Skipped"}
                </Badge>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
              <Star className="h-4 w-4" />
              <span>Keep practicing to improve your interview skills!</span>
            </div>
            <Button onClick={() => window.location.reload()} className="w-full">
              Start Another Session
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Session Progress */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">
              Question {currentQuestionIndex + 1} of {questions.length}
            </span>
            <span className="text-sm text-muted-foreground">
              {getSessionDuration()} min elapsed
            </span>
          </div>
          <Progress 
            value={((currentQuestionIndex + 1) / questions.length) * 100} 
            className="h-2" 
          />
        </CardContent>
      </Card>

      {/* Question Navigation */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-center justify-between">
            <Button
              onClick={() => goToQuestion(currentQuestionIndex - 1)}
              disabled={currentQuestionIndex === 0}
              variant="outline"
              size="sm"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>
            
            <div className="flex items-center gap-2">
              {questions.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToQuestion(index)}
                  className={`w-8 h-8 rounded-full text-xs font-medium transition-all ${
                    index === currentQuestionIndex
                      ? 'bg-primary text-primary-foreground'
                      : questionResults[index]?.completed
                      ? 'bg-green-600 text-white'
                      : 'bg-accent text-accent-foreground hover:bg-accent/80'
                  }`}
                >
                  {index + 1}
                </button>
              ))}
            </div>

            <Button
              onClick={() => goToQuestion(currentQuestionIndex + 1)}
              disabled={currentQuestionIndex === questions.length - 1}
              variant="outline"
              size="sm"
            >
              Next
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Current Question */}
      <PracticeRecording
        question={questions[currentQuestionIndex]}
        questionIndex={currentQuestionIndex}
        moduleType={moduleType}
        onComplete={handleQuestionComplete}
      />
    </div>
  );
}