import { useState, useEffect } from "react";
import { useParams, useLocation } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

export const useInterview = () => {
  const { jobId } = useParams();
  const location = useLocation();
  const { toast } = useToast();
  
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState(600);
  const [phase, setPhase] = useState<'setup' | 'interview' | 'questions' | 'complete'>('setup');
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [aiSettings, setAiSettings] = useState<any>(null);
  const [applicationId, setApplicationId] = useState<string | null>(null);

  // Load interview questions and AI settings on component mount
  useEffect(() => {
    const loadInterviewData = async () => {
      try {
        // Get application ID from location state
        const appId = location.state?.applicationId;
        if (appId) {
          setApplicationId(appId);
        }

        // Load interview questions dynamically from API
        const response = await fetch(`https://shfmhmreawwfjbaeiogp.supabase.co/functions/v1/get-interview-questions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            jobId,
            jobCategory: 'Software Engineering'
          })
        });

        const result = await response.json();

        if (result.success) {
          setQuestions(result.questions);
          setTimeRemaining(result.interviewDuration * 60);
          setAiSettings({
            interviewDuration: result.interviewDuration,
            voiceEnabled: result.voiceEnabled
          });
        } else {
          throw new Error(result.error || 'Failed to load interview questions');
        }
      } catch (error) {
        console.error('Error loading interview data:', error);
        toast({
          title: "Setup Error",
          description: "Failed to load interview questions. Please try again.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };

    loadInterviewData();
  }, [jobId, location.state, toast]);

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (interviewStarted && timeRemaining > 0 && phase !== 'complete') {
      interval = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            setPhase('complete');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [interviewStarted, timeRemaining, phase]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const startInterview = () => {
    setInterviewStarted(true);
    setPhase('interview');
    setIsRecording(true);
    toast({
      title: "Interview Started",
      description: "Good luck! Remember to speak clearly and take your time.",
    });
  };

  const nextQuestion = () => {
    // Save current answer
    const currentAnswer = {
      questionId: questions[currentQuestion]?.id,
      text: `Answer recorded for: ${questions[currentQuestion]?.question_text}`,
      duration: (questions[currentQuestion]?.timeLimit || 300) - timeRemaining,
      timestamp: new Date().toISOString()
    };
    
    setAnswers(prev => [...prev, currentAnswer]);

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
      setTimeRemaining(questions[currentQuestion + 1]?.timeLimit || 300);
    } else {
      setPhase('questions');
    }
  };

  const completeInterview = async () => {
    setPhase('complete');
    setIsRecording(false);

    try {
      const response = await fetch(`https://shfmhmreawwfjbaeiogp.supabase.co/functions/v1/ai-interview`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          applicationId,
          answers,
          sessionData: {
            totalDuration: (aiSettings?.interviewDuration * 60) - timeRemaining,
            startedAt: new Date(Date.now() - ((aiSettings?.interviewDuration * 60) - timeRemaining) * 1000).toISOString(),
            completedAt: new Date().toISOString()
          }
        })
      });

      const result = await response.json();

      if (result.success) {
        toast({
          title: "Interview Completed!",
          description: "Thank you for your time. You'll hear back within 48 hours.",
          variant: "default"
        });

        return {
          success: true,
          score: result.score,
          feedback: result.feedback
        };
      } else {
        throw new Error(result.error || 'Failed to submit interview');
      }
    } catch (error) {
      console.error('Error submitting interview:', error);
      toast({
        title: "Submission Error",
        description: "Interview recorded but submission failed. We'll contact you soon.",
        variant: "destructive"
      });
      
      return { success: false };
    }
  };

  return {
    // State
    currentQuestion,
    isRecording,
    videoEnabled,
    audioEnabled,
    timeRemaining,
    phase,
    interviewStarted,
    questions,
    answers,
    loading,
    aiSettings,
    applicationId,
    jobId,
    
    // Actions
    setVideoEnabled,
    setAudioEnabled,
    startInterview,
    nextQuestion,
    completeInterview,
    formatTime
  };
};