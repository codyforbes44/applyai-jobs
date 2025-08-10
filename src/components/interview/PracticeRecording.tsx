import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { 
  Mic, 
  MicOff, 
  Play, 
  Square, 
  RotateCcw, 
  CheckCircle,
  AlertCircle,
  Clock,
  Volume2
} from 'lucide-react';

interface PracticeRecordingProps {
  question: string;
  questionIndex: number;
  moduleType: string;
  onComplete?: () => void;
}

export default function PracticeRecording({ 
  question, 
  questionIndex, 
  moduleType, 
  onComplete 
}: PracticeRecordingProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioChunks = useRef<Blob[]>([]);

  useEffect(() => {
    checkMicrophonePermission();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const checkMicrophonePermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setHasPermission(true);
      stream.getTracks().forEach(track => track.stop());
    } catch (error) {
      setHasPermission(false);
      console.error('Microphone permission denied:', error);
    }
  };

  const startRecording = async () => {
    if (!hasPermission) {
      await checkMicrophonePermission();
      if (!hasPermission) {
        toast({
          title: "Microphone Access Required",
          description: "Please allow microphone access to practice answering questions.",
          variant: "destructive",
        });
        return;
      }
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        }
      });

      mediaRecorderRef.current = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });

      audioChunks.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunks.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(audioChunks.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start(1000);
      setIsRecording(true);
      setRecordingTime(0);
      
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (error) {
      console.error('Error starting recording:', error);
      toast({
        title: "Recording Error",
        description: "Failed to start recording. Please check your microphone.",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const playRecording = () => {
    if (audioUrl && audioPlayerRef.current) {
      if (isPlaying) {
        audioPlayerRef.current.pause();
        setIsPlaying(false);
      } else {
        audioPlayerRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const resetRecording = () => {
    setAudioBlob(null);
    setAudioUrl(null);
    setRecordingTime(0);
    setAnalysis(null);
    setIsPlaying(false);
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
    }
  };

  const analyzeAnswer = async () => {
    if (!audioBlob || !user) return;

    setIsAnalyzing(true);
    
    try {
      // Convert audio to base64
      const arrayBuffer = await audioBlob.arrayBuffer();
      const base64Audio = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));

      // First, transcribe the audio
      const { data: transcriptionData, error: transcriptionError } = await supabase.functions.invoke(
        'ai-interview',
        {
          body: {
            audio: base64Audio,
            action: 'transcribe'
          }
        }
      );

      if (transcriptionError) throw transcriptionError;

      const transcript = transcriptionData?.transcript || '';

      // Then analyze the answer
      const { data: analysisData, error: analysisError } = await supabase.functions.invoke(
        'ai-interview',
        {
          body: {
            question,
            answer: transcript,
            moduleType,
            action: 'analyze_practice'
          }
        }
      );

      if (analysisError) throw analysisError;

      setAnalysis({
        transcript,
        ...analysisData
      });

      toast({
        title: "Analysis Complete",
        description: "Your answer has been analyzed with AI feedback.",
      });

      onComplete?.();

    } catch (error) {
      console.error('Error analyzing answer:', error);
      toast({
        title: "Analysis Error",
        description: "Failed to analyze your answer. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (hasPermission === false) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <AlertCircle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Microphone Access Required</h3>
          <p className="text-muted-foreground mb-4">
            To practice answering questions, please allow microphone access in your browser.
          </p>
          <Button onClick={checkMicrophonePermission}>
            Check Permission
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mic className="h-5 w-5" />
            Practice Question {questionIndex + 1}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 bg-accent/50 rounded-lg">
              <p className="font-medium">{question}</p>
            </div>

            <div className="flex items-center justify-center space-x-4">
              {!isRecording && !audioBlob && (
                <Button 
                  onClick={startRecording}
                  size="lg"
                  className="flex items-center gap-2"
                >
                  <Mic className="h-5 w-5" />
                  Start Recording
                </Button>
              )}

              {isRecording && (
                <div className="text-center space-y-2">
                  <div className="flex items-center justify-center space-x-2">
                    <div className="h-3 w-3 bg-red-500 rounded-full animate-pulse"></div>
                    <span className="text-lg font-mono">{formatTime(recordingTime)}</span>
                  </div>
                  <Button 
                    onClick={stopRecording}
                    variant="destructive"
                    size="lg"
                  >
                    <Square className="h-5 w-5 mr-2" />
                    Stop Recording
                  </Button>
                </div>
              )}

              {audioBlob && (
                <div className="flex items-center space-x-2">
                  <Button 
                    onClick={playRecording}
                    variant="outline"
                    size="sm"
                  >
                    {isPlaying ? (
                      <Square className="h-4 w-4 mr-2" />
                    ) : (
                      <Volume2 className="h-4 w-4 mr-2" />
                    )}
                    {isPlaying ? 'Stop' : 'Play'}
                  </Button>
                  
                  <Button 
                    onClick={resetRecording}
                    variant="outline"
                    size="sm"
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Re-record
                  </Button>
                  
                  <Button 
                    onClick={analyzeAnswer}
                    disabled={isAnalyzing}
                    size="sm"
                  >
                    {isAnalyzing ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Get AI Feedback
                      </>
                    )}
                  </Button>
                </div>
              )}
            </div>

            {audioUrl && (
              <audio
                ref={audioPlayerRef}
                src={audioUrl}
                onEnded={() => setIsPlaying(false)}
                className="hidden"
              />
            )}
          </div>
        </CardContent>
      </Card>

      {analysis && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              AI Feedback
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2">Your Answer:</h4>
              <div className="p-3 bg-accent/30 rounded-lg">
                <p className="text-sm">{analysis.transcript}</p>
              </div>
            </div>

            {analysis.score && (
              <div>
                <h4 className="font-semibold mb-2">Score: {analysis.score}/100</h4>
                <Progress value={analysis.score} className="h-2" />
              </div>
            )}

            {analysis.strengths && analysis.strengths.length > 0 && (
              <div>
                <h4 className="font-semibold mb-2 text-green-600">Strengths:</h4>
                <ul className="space-y-1">
                  {analysis.strengths.map((strength: string, index: number) => (
                    <li key={index} className="text-sm flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      {strength}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.improvements && analysis.improvements.length > 0 && (
              <div>
                <h4 className="font-semibold mb-2 text-yellow-600">Areas for Improvement:</h4>
                <ul className="space-y-1">
                  {analysis.improvements.map((improvement: string, index: number) => (
                    <li key={index} className="text-sm flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                      {improvement}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.suggestions && (
              <div>
                <h4 className="font-semibold mb-2">Suggestions:</h4>
                <p className="text-sm text-muted-foreground">{analysis.suggestions}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}