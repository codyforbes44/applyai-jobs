import React, { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Mic, MicOff, Volume2, VolumeX, Loader2, MessageSquare } from 'lucide-react';
import ElevenLabsDirectInterview from './ElevenLabsDirectInterview';
import { InterviewCompletionScreen } from './InterviewCompletionScreen';
import { useElevenLabsTranscription } from '@/hooks/useElevenLabsTranscription';
import { TranscriptEntry } from '@/types/transcription';

interface ElevenLabsVoiceInterviewProps {
  jobId: string;
  onComplete: (result: any) => void;
  questions: any[];
}

export const ElevenLabsVoiceInterview: React.FC<ElevenLabsVoiceInterviewProps> = ({
  jobId,
  onComplete,
  questions
}) => {
  const { toast } = useToast();
  const [interviewCompleted, setInterviewCompleted] = useState(false);
  const [interviewData, setInterviewData] = useState<any>(null);
  const [jobDetails, setJobDetails] = useState<{ title: string; company?: string }>({ title: 'Position' });
  const [transcriptEntries, setTranscriptEntries] = useState<TranscriptEntry[]>([]);

  const handleCompletionClose = () => {
    setInterviewCompleted(false);
    onComplete(interviewData);
  };

  // Show completion screen if interview is completed
  if (interviewCompleted) {
    return (
      <InterviewCompletionScreen
        jobTitle={jobDetails.title}
        companyName={jobDetails.company}
        transcriptEntries={transcriptEntries}
        interviewResult={interviewData}
        onClose={handleCompletionClose}
      />
    );
  }

  return (
    <div className="space-y-6">
      <ElevenLabsDirectInterview 
        jobId={jobId}
        onComplete={(result) => {
          console.log('Interview completed:', result);
          setInterviewData(result);
          setInterviewCompleted(true);
        }}
        onTranscriptUpdate={(entries) => {
          setTranscriptEntries(entries);
        }}
      />
    </div>
  );
};