import React, { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Mic, MicOff, Volume2, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { AudioRecorder, encodeAudioForAPI, playAudioData, clearAudioQueue } from '@/utils/RealtimeAudio';

interface OpenAIRealtimeInterviewProps {
  jobTitle?: string;
  jobContext?: string;
}

const OpenAIRealtimeInterview: React.FC<OpenAIRealtimeInterviewProps> = ({ jobTitle, jobContext }) => {
  const { toast } = useToast();
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentTranscript, setCurrentTranscript] = useState('');

  const wsRef = useRef<WebSocket | null>(null);
  const audioRecorderRef = useRef<AudioRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    return () => endConversation();
  }, []);

  const startConversation = async () => {
    try {
      setIsConnecting(true);

      // Ensure user gesture by starting on button click only
      await navigator.mediaDevices.getUserMedia({ audio: true });

      // Ensure we have a Supabase session (anonymous is fine) so the Edge Function
      // call includes an Authorization JWT when verify_jwt=true.
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!sessionData.session) {
        const { error: anonError } = await supabase.auth.signInAnonymously();
        if (anonError) throw anonError;
      }

      const { data, error } = await supabase.functions.invoke('openai-realtime-session', {
        body: { mode: 'interview', jobContext }
      });
      if (error) throw error;
      if (!data?.client_secret?.value) throw new Error('Failed to get ephemeral token');

      const token = data.client_secret.value as string;

      const ws = new WebSocket('wss://api.openai.com/v1/realtime?model=gpt-4o-realtime-preview-2024-12-17', [
        'realtime',
        `authorization.Bearer.${token}`
      ]);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        setIsConnecting(false);
        toast({
          title: jobTitle ? `${jobTitle} Interview (OpenAI)` : 'OpenAI Interview Connected',
          description: 'You can start speaking now.'
        });
      };

      ws.onmessage = async (event) => {
        const message = JSON.parse(event.data);
        // Send session settings after created
        if (message.type === 'session.created') {
          ws.send(JSON.stringify({
            type: 'session.update',
            session: {
              modalities: ['text', 'audio'],
              input_audio_format: 'pcm16',
              output_audio_format: 'pcm16',
              input_audio_transcription: { model: 'whisper-1' },
              turn_detection: { type: 'server_vad', threshold: 0.5, prefix_padding_ms: 300, silence_duration_ms: 1000 },
              temperature: 0.8
            }
          }));
          await startAudioRecording();
        } else if (message.type === 'response.audio.delta') {
          if (!audioContextRef.current) audioContextRef.current = new AudioContext();
          const bin = atob(message.delta);
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          await playAudioData(audioContextRef.current, bytes);
          setIsSpeaking(true);
        } else if (message.type === 'response.audio.done') {
          setIsSpeaking(false);
        } else if (message.type === 'response.audio_transcript.delta') {
          setCurrentTranscript((prev) => prev + message.delta);
        } else if (message.type === 'response.audio_transcript.done') {
          setTimeout(() => setCurrentTranscript(''), 2000);
        }
      };

      ws.onerror = (e) => {
        console.error('OpenAI WS error', e);
        setIsConnecting(false);
        setIsConnected(false);
        toast({ title: 'Connection error', description: 'Failed to connect to OpenAI', variant: 'destructive' });
      };

      ws.onclose = () => {
        setIsConnected(false);
        setIsConnecting(false);
        setIsSpeaking(false);
        setCurrentTranscript('');
        stopAudioRecording();
      };
    } catch (err: any) {
      console.error('Start interview error', err);
      setIsConnecting(false);
      toast({ title: 'Microphone Access Required', description: err?.message || 'Please allow mic access and try again.', variant: 'destructive' });
    }
  };

  const startAudioRecording = async () => {
    audioRecorderRef.current = new AudioRecorder((chunk) => {
      const ws = wsRef.current;
      if (!ws || ws.readyState !== WebSocket.OPEN) return;
      ws.send(JSON.stringify({ type: 'input_audio_buffer.append', audio: encodeAudioForAPI(chunk) }));
    });
    await audioRecorderRef.current.start();
  };

  const stopAudioRecording = () => {
    audioRecorderRef.current?.stop();
    audioRecorderRef.current = null;
    clearAudioQueue();
  };

  const endConversation = () => {
    try {
      stopAudioRecording();
      wsRef.current?.close();
    } catch {}
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        {!isConnected ? (
          <Button onClick={startConversation} disabled={isConnecting} className="px-5">
            {isConnecting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Mic className="h-4 w-4 mr-2" />}
            {isConnecting ? 'Connecting…' : 'Start OpenAI Interview'}
          </Button>
        ) : (
          <Button variant="secondary" onClick={endConversation} className="px-5">
            <MicOff className="h-4 w-4 mr-2" /> End Interview
          </Button>
        )}
      </div>

      <div className="p-4 rounded-lg border">
        {isConnected ? (
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isSpeaking ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
            <span className="text-sm">{isSpeaking ? 'AI Speaking…' : 'Listening…'}</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Volume2 className="h-4 w-4" />
            <span className="text-sm">Click start to begin the OpenAI-powered interview</span>
          </div>
        )}
        {currentTranscript && (
          <p className="mt-3 text-sm text-muted-foreground">{currentTranscript}</p>
        )}
      </div>
    </div>
  );
};

export default OpenAIRealtimeInterview;
