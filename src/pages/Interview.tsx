import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { Clock } from "lucide-react";
import Layout from "@/components/Layout";
import { useInterview } from "@/hooks/useInterview";
import { InterviewSetup } from "@/components/interview/InterviewSetup";
import { InterviewSession } from "@/components/interview/InterviewSession";
import { InterviewProgress } from "@/components/interview/InterviewProgress";
import { InterviewTips } from "@/components/interview/InterviewTips";
import { TechnicalStatus } from "@/components/interview/TechnicalStatus";

const Interview = () => {
  const navigate = useNavigate();
  const {
    currentQuestion,
    isRecording,
    videoEnabled,
    audioEnabled,
    timeRemaining,
    phase,
    questions,
    loading,
    aiSettings,
    jobId,
    setVideoEnabled,
    setAudioEnabled,
    startInterview,
    nextQuestion,
    completeInterview,
    formatTime
  } = useInterview();

  const jobTitles: { [key: string]: string } = {
    "1": "Senior Software Engineer",
    "2": "Product Manager"
  };

  const handleCompleteInterview = async () => {
    const result = await completeInterview();
    
    setTimeout(() => {
      navigate('/interview-complete', { 
        state: { 
          jobId, 
          completedAt: new Date().toISOString(),
          score: result.score,
          feedback: result.feedback
        }
      });
    }, result.success ? 3000 : 2000);
  };

  if (loading) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="shadow-xl">
            <CardContent className="p-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <h2 className="text-xl font-semibold mb-2">Loading Interview...</h2>
              <p className="text-muted-foreground">Preparing your personalized questions</p>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  if (questions.length === 0) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="shadow-xl">
            <CardContent className="p-12 text-center">
              <h2 className="text-xl font-semibold mb-2">Interview Unavailable</h2>
              <p className="text-muted-foreground">Unable to load interview questions. Please contact support.</p>
              <Button className="mt-4" onClick={() => navigate('/jobs')}>
                Back to Jobs
              </Button>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  if (phase === 'setup') {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <InterviewSetup
            jobTitle={jobTitles[jobId || "1"]}
            aiSettings={aiSettings}
            questions={questions}
            videoEnabled={videoEnabled}
            audioEnabled={audioEnabled}
            setVideoEnabled={setVideoEnabled}
            setAudioEnabled={setAudioEnabled}
            onStartInterview={startInterview}
          />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header with Progress */}
        <div className="mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-4 gap-3 lg:gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold">AI Interview in Progress</h1>
              <p className="text-muted-foreground text-sm sm:text-base">{jobTitles[jobId || "1"]}</p>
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
          
          {phase === 'interview' && (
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

        <div className="grid lg:grid-cols-3 gap-4 lg:gap-6">
          {/* Main Interview Area */}
          <div className="lg:col-span-2">
            <InterviewSession
              phase={phase}
              currentQuestion={currentQuestion}
              questions={questions}
              videoEnabled={videoEnabled}
              audioEnabled={audioEnabled}
              setVideoEnabled={setVideoEnabled}
              setAudioEnabled={setAudioEnabled}
              formatTime={formatTime}
              onNextQuestion={nextQuestion}
              onCompleteInterview={handleCompleteInterview}
            />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <InterviewProgress
              questions={questions}
              currentQuestion={currentQuestion}
              phase={phase}
            />
            <InterviewTips />
            <TechnicalStatus />
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Interview;