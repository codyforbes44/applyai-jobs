import React, { useState, useRef, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Mic, MicOff, Volume2, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { AudioRecorder, encodeAudioForAPI, playAudioData, clearAudioQueue } from '@/utils/RealtimeAudio';
import { ResponsiveButton, ResponsiveCard, ResponsiveStack, ResponsiveText } from '@/components/ui/responsive-components';

interface Profile {
  id: string;
  user_id: string;
  full_name: string | null;
  email: string | null;
  bio: string | null;
  skills: string[] | null;
  experience_level: string;
  preferred_location: string | null;
  desired_salary_range: string | null;
  role_preferences: string[] | null;
  work_preference: string | null;
  willing_to_relocate: boolean | null;
  open_to_sponsorship: boolean | null;
  work_authorization: string | null;
  visa_status: string | null;
  years_experience: number | null;
  education_level: string | null;
  availability_date: string | null;
  salary_min: number | null;
  salary_max: number | null;
  travel_willingness_percent: number | null;
  preferred_company_size: string | null;
  timezone: string | null;
  preferred_locations: string[] | null;
  job_types: string[] | null;
  languages: string[] | null;
  industries: string[] | null;
  certifications: string[] | null;
  linkedin_url: string | null;
  github_url: string | null;
  portfolio_url: string | null;
}

interface OpenAIVoiceProfileFillerProps {
  currentProfile: Profile;
  onDataCollected: (data: any) => void;
}

export default function OpenAIVoiceProfileFiller({ 
  currentProfile, 
  onDataCollected 
}: OpenAIVoiceProfileFillerProps) {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentTranscript, setCurrentTranscript] = useState('');
  const { toast } = useToast();

  const wsRef = useRef<WebSocket | null>(null);
  const audioRecorderRef = useRef<AudioRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sessionIdRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      endConversation();
    };
  }, []);

  const startConversation = async () => {
    try {
      setIsConnecting(true);
      
      // Request microphone permission first
      await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Get session from our edge function
      // Ensure we have a Supabase session (anonymous is fine) so the Edge Function
      // call includes an Authorization JWT when verify_jwt=true.
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!sessionData.session) {
        const { error: anonError } = await supabase.auth.signInAnonymously();
        if (anonError) throw anonError;
      }

      const { data, error } = await supabase.functions.invoke('openai-realtime-session', {
        body: { currentProfile }
      });
      
      if (error) {
        throw error;
      }
      
      if (!data?.client_secret?.value) {
        throw new Error('Failed to get ephemeral token from OpenAI');
      }

      const ephemeralToken = data.client_secret.value;
      sessionIdRef.current = data.id;

      // Create WebSocket connection to OpenAI
      const ws = new WebSocket('wss://api.openai.com/v1/realtime?model=gpt-4o-realtime-preview-2024-12-17', [
        'realtime',
        `authorization.Bearer.${ephemeralToken}`
      ]);

      wsRef.current = ws;

        ws.onopen = () => {
          setIsConnected(true);
          setIsConnecting(false);
          
          toast({
            title: "Voice Assistant Connected",
            description: "Start speaking to fill your profile information.",
          });
        };

        ws.onmessage = async (event) => {
          const message = JSON.parse(event.data);

          if (message.type === 'session.created') {
            // Send session configuration update
          ws.send(JSON.stringify({
            type: 'session.update',
            session: {
              modalities: ["text", "audio"],
              input_audio_format: "pcm16",
              output_audio_format: "pcm16",
              input_audio_transcription: {
                model: "whisper-1"
              },
              turn_detection: {
                type: "server_vad",
                threshold: 0.5,
                prefix_padding_ms: 300,
                silence_duration_ms: 1000
              },
              tools: [
                {
                  type: "function",
                  name: "updateProfile",
                  description: "Update the user's profile with new information",
                  parameters: {
                    type: "object",
                    properties: {
                      profileData: {
                        type: "object",
                        description: "Profile data to update"
                      },
                      explanation: {
                        type: "string",
                        description: "Brief explanation of what was updated"
                      }
                    },
                    required: ["profileData", "explanation"]
                  }
                }
              ],
              tool_choice: "auto",
              temperature: 0.8
            }
          }));

          // Start audio recording
          startAudioRecording();
        } else if (message.type === 'response.audio.delta') {
          // Play audio response
          if (!audioContextRef.current) {
            audioContextRef.current = new AudioContext();
          }
          
          const audioData = atob(message.delta);
          const bytes = new Uint8Array(audioData.length);
          for (let i = 0; i < audioData.length; i++) {
            bytes[i] = audioData.charCodeAt(i);
          }
          
          await playAudioData(audioContextRef.current, bytes);
          setIsSpeaking(true);
        } else if (message.type === 'response.audio.done') {
          setIsSpeaking(false);
        } else if (message.type === 'response.audio_transcript.delta') {
          setCurrentTranscript(prev => prev + message.delta);
        } else if (message.type === 'response.audio_transcript.done') {
          // Clear transcript after a delay
          setTimeout(() => setCurrentTranscript(''), 3000);
        } else if (message.type === 'response.function_call_arguments.done') {
          try {
            const args = JSON.parse(message.arguments);
            
            toast({
              title: "Profile Updated",
              description: args.explanation || "Your profile has been updated with new information.",
            });
            
            // Call the parent callback with the collected data
            onDataCollected(args.profileData);
          } catch (error) {
            // Handle parsing error silently or with user-friendly message
          }
        }
      };

      ws.onerror = (error) => {
        toast({
          title: "Connection Error",
          description: "Failed to connect to voice assistant",
          variant: "destructive",
        });
        setIsConnecting(false);
        setIsConnected(false);
      };

      ws.onclose = (event) => {
        setIsConnected(false);
        setIsConnecting(false);
        setIsSpeaking(false);
        setCurrentTranscript('');
        stopAudioRecording();
      };

    } catch (error) {
      toast({
        title: "Connection Failed",
        description: error instanceof Error ? error.message : "Failed to connect to voice assistant",
        variant: "destructive",
      });
      setIsConnecting(false);
    }
  };

  const startAudioRecording = async () => {
    try {
      audioRecorderRef.current = new AudioRecorder((audioData) => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
          const encodedAudio = encodeAudioForAPI(audioData);
          wsRef.current.send(JSON.stringify({
            type: 'input_audio_buffer.append',
            audio: encodedAudio
          }));
        }
      });
      
      await audioRecorderRef.current.start();
    } catch (error) {
      toast({
        title: "Microphone Error",
        description: "Failed to access microphone",
        variant: "destructive",
      });
    }
  };

  const stopAudioRecording = () => {
    if (audioRecorderRef.current) {
      audioRecorderRef.current.stop();
      audioRecorderRef.current = null;
    }
  };

  const endConversation = async () => {
    try {
      stopAudioRecording();
      clearAudioQueue();
      
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.close();
      }
      
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
      
      setIsConnected(false);
      setIsSpeaking(false);
      setCurrentTranscript('');
      
      toast({
        title: "Session Ended",
        description: "Voice assistant session has been ended.",
      });
    } catch (error) {
      // Handle error silently or show user-friendly message
    }
  };

  return (
    <ResponsiveCard className="w-full">
      <ResponsiveStack direction={{ mobile: 'col', desktop: 'col' }} align="center" gap="md">
        <div className="text-center">
          <ResponsiveText as="h3" size="lg" weight="semibold" className="mb-2">
            AI Voice Profile Assistant
          </ResponsiveText>
          <ResponsiveText size="sm" className="text-muted-foreground">
            Use voice to quickly fill out your profile information with OpenAI
          </ResponsiveText>
        </div>

        {!isConnected ? (
          <ResponsiveButton
            onClick={startConversation}
            disabled={isConnecting}
            size="lg"
            fullWidth
            className="bg-primary hover:bg-primary/90"
          >
            {isConnecting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Connecting...
              </>
            ) : (
              <>
                <Mic className="h-4 w-4 mr-2" />
                Start Voice Assistant
              </>
            )}
          </ResponsiveButton>
        ) : (
          <ResponsiveStack direction={{ mobile: 'col', desktop: 'col' }} align="center" gap="sm" className="w-full">
            <div className={`flex items-center gap-2 px-4 py-2.5 rounded-full ${
              isSpeaking ? 'bg-primary/10' : 'bg-muted'
            }`}>
              {isSpeaking ? (
                <>
                  <Volume2 className="h-4 w-4 text-primary animate-pulse" />
                  <span className="text-sm">AI is speaking...</span>
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4 text-success animate-pulse" />
                  <span className="text-sm">Listening...</span>
                </>
              )}
            </div>
            
            {currentTranscript && (
              <div className="w-full max-w-md p-3 bg-muted rounded-lg text-center">
                <p className="text-sm">{currentTranscript}</p>
              </div>
            )}
            
            <ResponsiveButton 
              onClick={endConversation} 
              variant="outline" 
              size="lg"
              fullWidth
            >
              <MicOff className="h-4 w-4 mr-2" />
              End Session
            </ResponsiveButton>
          </ResponsiveStack>
        )}
      </ResponsiveStack>
    </ResponsiveCard>
  );
}