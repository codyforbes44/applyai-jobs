import { useState, useEffect } from "react";
import { useParams, useLocation } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { createComponentLogger } from "@/utils/logger";

const logger = createComponentLogger('useInterview');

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
  const [useVoiceMode, setUseVoiceMode] = useState(false);

  // Load interview questions and AI settings on component mount
  useEffect(() => {
    const loadInterviewData = async () => {
      console.log('[useInterview] Hook initialized', { 
        jobId, 
        hasApplicationId: !!location.state?.applicationId,
        pathname: location.pathname 
      });

      // GUARD: Don't attempt to load if no jobId exists
      if (!jobId) {
        console.warn('[useInterview] No jobId provided, skipping interview data load');
        setLoading(false);
        return; // Exit silently - this is expected behavior when not on interview page
      }

      try {
        console.log('[useInterview] Fetching interview questions for jobId:', jobId);
        
        // Get application ID from location state or mark as anonymous
        const appId = location.state?.applicationId;
        const isAnonymous = !appId;
        
        if (isAnonymous) {
          console.log('[useInterview] Anonymous user - setting temporary application ID');
          setApplicationId('anonymous');
        } else {
          setApplicationId(appId);
        }

        // Load interview questions dynamically from API using Supabase client
        const { data: result, error: apiError } = await supabase.functions.invoke('get-interview-questions', {
          body: {
            jobId,
            jobCategory: 'Software Engineering',
            isAnonymous
          }
        });

        if (apiError) {
          throw new Error(apiError.message || 'Failed to load interview questions');
        }

        if (result.success) {
          console.log('[useInterview] Successfully loaded interview data', {
            questionCount: result.questions?.length,
            duration: result.interviewDuration
          });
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
        console.error('[useInterview] Failed to load interview data', { 
          error, 
          jobId,
          errorMessage: error instanceof Error ? error.message : 'Unknown error'
        });
        logger.error('Error loading interview data', { error, jobId });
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

  const startInterview = (voiceMode = false) => {
    setUseVoiceMode(voiceMode);
    setInterviewStarted(true);
    setPhase('interview');
    setIsRecording(true);
    toast({
      title: "Interview Started",
      description: voiceMode 
        ? "Voice interview starting! Speak naturally with the AI interviewer."
        : "Good luck! Remember to speak clearly and take your time.",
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
      const { data: result, error: apiError } = await supabase.functions.invoke('ai-interview', {
        body: {
          applicationId,
          jobId,
          isAnonymous: applicationId === 'anonymous',
          answers,
          sessionData: {
            totalDuration: (aiSettings?.interviewDuration * 60) - timeRemaining,
            startedAt: new Date(Date.now() - ((aiSettings?.interviewDuration * 60) - timeRemaining) * 1000).toISOString(),
            completedAt: new Date().toISOString()
          }
        }
      });

      if (apiError) {
        throw new Error(apiError.message || 'Failed to submit interview');
      }

      if (result.success) {
        toast({
          title: "Interview Completed!",
          description: "Thank you for your time. You'll hear back within 48 hours.",
          variant: "default"
        });

        return {
          success: true,
          score: result.score,
          feedback: result.feedback,
          isAnonymous: result.isAnonymous
        };
      } else {
        throw new Error(result.error || 'Failed to submit interview');
      }
    } catch (error) {
      logger.error('Error submitting interview', { error, applicationId });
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
    useVoiceMode,
    
    // Actions
    setVideoEnabled,
    setAudioEnabled,
    startInterview,
    nextQuestion,
    completeInterview,
    formatTime
  };
};