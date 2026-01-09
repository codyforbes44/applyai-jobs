import { useIsMobile } from "@/hooks/use-mobile";
import { useInterview } from "@/hooks/useInterview";
import { InterviewSetup } from "./InterviewSetup";
import { InterviewSession } from "./InterviewSession";
import { InterviewProgress } from "./InterviewProgress";
import { InterviewTips } from "./InterviewTips";
import { TechnicalStatus } from "./TechnicalStatus";
import { MobileInterviewSetup } from "./MobileInterviewSetup";
import { MobileInterviewSession } from "./MobileInterviewSession";
import { MobileInterviewProgress } from "./MobileInterviewProgress";
import { InterviewLoadingState, InterviewErrorState, InterviewInvalidState } from "./InterviewStates";
import { InterviewHeader } from "./InterviewHeader";
import { JOB_TITLES } from "@/config/constants";
import { ResponsiveContainer } from "@/components/ui/responsive";

export const InterviewPage = () => {
  const isMobile = useIsMobile();
  const interviewData = useInterview();
  
  const {
    phase,
    questions,
    loading,
    jobId,
    completeInterview
  } = interviewData;

  // GUARD: Missing jobId - show error state
  if (!jobId) {
    return <InterviewInvalidState />;
  }

  // Loading state
  if (loading) {
    return <InterviewLoadingState />;
  }

  // Error state - no questions
  if (questions.length === 0) {
    return <InterviewErrorState />;
  }

  // Setup phase
  if (phase === 'setup') {
    return (
      <InterviewSetupLayout 
        isMobile={isMobile}
        jobTitle={JOB_TITLES[jobId || "1"]}
        interviewData={interviewData}
      />
    );
  }

  // Interview phase
  return (
    <InterviewActiveLayout 
      isMobile={isMobile}
      jobTitle={JOB_TITLES[jobId || "1"]}
      interviewData={interviewData}
      onCompleteInterview={completeInterview}
    />
  );
};

interface InterviewSetupLayoutProps {
  isMobile: boolean;
  jobTitle: string;
  interviewData: ReturnType<typeof useInterview>;
}

const InterviewSetupLayout = ({ isMobile, jobTitle, interviewData }: InterviewSetupLayoutProps) => {
  const {
    aiSettings,
    questions,
    videoEnabled,
    audioEnabled,
    setVideoEnabled,
    setAudioEnabled,
    startInterview
  } = interviewData;

  const setupProps = {
    jobTitle,
    aiSettings,
    questions,
    videoEnabled,
    audioEnabled,
    setVideoEnabled,
    setAudioEnabled,
    onStartInterview: startInterview
  };

  return isMobile ? (
    <MobileInterviewSetup {...setupProps} />
  ) : (
    <ResponsiveContainer maxWidth="lg" padding="md" className="py-6 sm:py-8">
      <InterviewSetup {...setupProps} />
    </ResponsiveContainer>
  );
};

interface InterviewActiveLayoutProps {
  isMobile: boolean;
  jobTitle: string;
  interviewData: ReturnType<typeof useInterview>;
  onCompleteInterview: () => Promise<any>;
}

const InterviewActiveLayout = ({ 
  isMobile, 
  jobTitle, 
  interviewData, 
  onCompleteInterview 
}: InterviewActiveLayoutProps) => {
  return isMobile ? (
    <MobileInterviewLayout 
      jobTitle={jobTitle}
      interviewData={interviewData}
      onCompleteInterview={onCompleteInterview}
    />
  ) : (
    <DesktopInterviewLayout 
      jobTitle={jobTitle}
      interviewData={interviewData}
      onCompleteInterview={onCompleteInterview}
    />
  );
};

interface InterviewLayoutProps {
  jobTitle: string;
  interviewData: ReturnType<typeof useInterview>;
  onCompleteInterview: () => Promise<any>;
}

const MobileInterviewLayout = ({ jobTitle, interviewData, onCompleteInterview }: InterviewLayoutProps) => {
  const {
    currentQuestion,
    isRecording,
    phase,
    questions,
    videoEnabled,
    audioEnabled,
    setVideoEnabled,
    setAudioEnabled,
    formatTime,
    nextQuestion,
    timeRemaining,
    jobId
  } = interviewData;

  return (
    <div className="min-h-screen bg-background">
      <InterviewHeader
        isMobile={true}
        jobTitle={jobTitle}
        isRecording={isRecording}
        timeRemaining={timeRemaining}
        formatTime={formatTime}
      />

      <MobileInterviewSession
        phase={phase as string}
        currentQuestion={currentQuestion}
        questions={questions}
        videoEnabled={videoEnabled}
        audioEnabled={audioEnabled}
        setVideoEnabled={setVideoEnabled}
        setAudioEnabled={setAudioEnabled}
        formatTime={formatTime}
        onNextQuestion={nextQuestion}
        onCompleteInterview={onCompleteInterview}
      />

      <div className="fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-sm border-t p-4">
        <MobileInterviewProgress
          questions={questions}
          currentQuestion={currentQuestion}
          phase={phase}
        />
      </div>
    </div>
  );
};

const DesktopInterviewLayout = ({ jobTitle, interviewData, onCompleteInterview }: InterviewLayoutProps) => {
  const {
    currentQuestion,
    isRecording,
    phase,
    questions,
    videoEnabled,
    audioEnabled,
    setVideoEnabled,
    setAudioEnabled,
    formatTime,
    nextQuestion,
    timeRemaining,
    jobId,
    useVoiceMode
  } = interviewData;

  return (
    <ResponsiveContainer maxWidth="xl" padding="md" className="py-6 sm:py-8">
      <InterviewHeader
        isMobile={false}
        jobTitle={jobTitle}
        isRecording={isRecording}
        timeRemaining={timeRemaining}
        formatTime={formatTime}
        currentQuestion={currentQuestion}
        questions={questions}
        phase={phase}
      />

      <div className="grid lg:grid-cols-3 gap-4 lg:gap-6">
        <div className="lg:col-span-2">
          <InterviewSession
            phase={phase as 'interview' | 'questions' | 'complete'}
            currentQuestion={currentQuestion}
            questions={questions}
            videoEnabled={videoEnabled}
            audioEnabled={audioEnabled}
            setVideoEnabled={setVideoEnabled}
            setAudioEnabled={setAudioEnabled}
            formatTime={formatTime}
            onNextQuestion={nextQuestion}
            onCompleteInterview={onCompleteInterview}
            jobId={jobId}
            useVoiceMode={useVoiceMode}
          />
        </div>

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
    </ResponsiveContainer>
  );
};