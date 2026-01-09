import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { VideoArea } from '@/components/interview/VideoArea';
import { Mic, Video, SkipForward, CheckCircle, Pause, Play, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Question {
  id: number;
  question: string;
  duration: string;
  category: string;
}

interface EmployerInterviewSessionProps {
  jobId: string;
  jobTitle: string;
  questions: Question[];
  onComplete: (transcript: any) => void;
  onCancel: () => void;
}

export const EmployerInterviewSession = ({
  jobId,
  jobTitle,
  questions,
  onComplete,
  onCancel
}: EmployerInterviewSessionProps) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [responses, setResponses] = useState<Record<number, any>>({});
  const [recordingTime, setRecordingTime] = useState(0);
  const { toast } = useToast();

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const handleStartRecording = () => {
    if (!audioEnabled) {
      toast({
        title: "Microphone Required",
        description: "Please enable your microphone to record responses.",
        variant: "destructive"
      });
      return;
    }
    setIsRecording(true);
    setRecordingTime(0);
  };

  const handleStopRecording = () => {
    setIsRecording(false);
    
    // Save response
    const response = {
      questionId: currentQuestion.id,
      question: currentQuestion.question,
      duration: recordingTime,
      timestamp: new Date().toISOString(),
      videoEnabled,
      audioEnabled
    };
    
    setResponses(prev => ({
      ...prev,
      [currentQuestion.id]: response
    }));

    toast({
      title: "Response Recorded",
      description: `Question ${currentQuestionIndex + 1} of ${questions.length} complete.`
    });
  };

  const handleNextQuestion = () => {
    if (isRecording) {
      handleStopRecording();
    }

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setRecordingTime(0);
    } else {
      handleCompleteInterview();
    }
  };

  const handleSkipQuestion = () => {
    if (isRecording) {
      setIsRecording(false);
    }
    
    toast({
      title: "Question Skipped",
      description: "You can always come back to record this later."
    });

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setRecordingTime(0);
    }
  };

  const handleCompleteInterview = () => {
    const transcript = {
      jobId,
      jobTitle,
      questions: questions.map(q => ({
        ...q,
        response: responses[q.id] || null
      })),
      totalQuestions: questions.length,
      answeredQuestions: Object.keys(responses).length,
      completedAt: new Date().toISOString()
    };

    onComplete(transcript);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-0 space-y-6">
      {/* Progress Header */}
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">{jobTitle}</h2>
                <p className="text-sm text-muted-foreground">
                  Question {currentQuestionIndex + 1} of {questions.length}
                </p>
              </div>
              <Badge variant="secondary" className="text-lg px-4 py-2">
                {Math.round(progress)}% Complete
              </Badge>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* Question Card */}
      <Card className="border-2 border-primary/20">
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <Badge className="mb-2">{currentQuestion.category}</Badge>
              <CardTitle className="text-xl">{currentQuestion.question}</CardTitle>
            </div>
            <Badge variant="outline" className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {currentQuestion.duration}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Take your time to provide a detailed response. Share specific examples, expectations, and insights about this role.
          </p>
        </CardContent>
      </Card>

      {/* Video Area */}
      <Card>
        <CardContent className="p-6">
          <VideoArea
            videoEnabled={videoEnabled}
            audioEnabled={audioEnabled}
            setVideoEnabled={setVideoEnabled}
            setAudioEnabled={setAudioEnabled}
            showRecordingIndicator={isRecording}
          />
          
          {isRecording && (
            <div className="mt-4 text-center">
              <Badge variant="destructive" className="text-lg px-6 py-2 animate-pulse">
                <span className="inline-block w-2 h-2 bg-destructive-foreground rounded-full mr-2 animate-pulse" />
                Recording: {formatTime(recordingTime)}
              </Badge>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Controls */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
            <Button
              variant="outline"
              onClick={handleSkipQuestion}
              disabled={isRecording}
            >
              <SkipForward className="h-4 w-4 mr-2" />
              Skip Question
            </Button>

            <div className="flex gap-4">
              {!isRecording ? (
                <Button
                  size="lg"
                  onClick={handleStartRecording}
                  className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90"
                >
                  <Play className="h-5 w-5 mr-2" />
                  Start Recording
                </Button>
              ) : (
                <Button
                  size="lg"
                  variant="destructive"
                  onClick={handleStopRecording}
                >
                  <Pause className="h-5 w-5 mr-2" />
                  Stop Recording
                </Button>
              )}

              <Button
                size="lg"
                onClick={handleNextQuestion}
                disabled={!responses[currentQuestion.id] && currentQuestionIndex < questions.length - 1}
              >
                {currentQuestionIndex === questions.length - 1 ? (
                  <>
                    <CheckCircle className="h-5 w-5 mr-2" />
                    Complete Interview
                  </>
                ) : (
                  <>
                    Next Question
                    <SkipForward className="h-5 w-5 ml-2" />
                  </>
                )}
              </Button>
            </div>

            <Button variant="ghost" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Response Summary */}
      <Card className="bg-muted/50">
        <CardContent className="p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              Responses Recorded: {Object.keys(responses).length} / {questions.length}
            </span>
            <span className="text-muted-foreground">
              Total Time: {formatTime(Object.values(responses).reduce((sum, r) => sum + (r?.duration || 0), 0))}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
