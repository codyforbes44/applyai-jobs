import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Mic, MicOff, Volume2, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { AudioRecorder, encodeAudioForAPI, playAudioData, clearAudioQueue } from '@/utils/RealtimeAudio';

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
      
      console.log('Requesting microphone permission...');
      // Request microphone permission first
      await navigator.mediaDevices.getUserMedia({ audio: true });
      
      console.log('Getting OpenAI Realtime session...');
      // Get session from our edge function
      const { data, error } = await supabase.functions.invoke('openai-realtime-session', {
        body: { currentProfile }
      });
      
      if (error) {
        console.error('Supabase function error:', error);
        throw error;
      }
      
      if (!data?.client_secret?.value) {
        console.error('No ephemeral token received:', data);
        throw new Error('Failed to get ephemeral token from OpenAI');
      }

      const ephemeralToken = data.client_secret.value;
      sessionIdRef.current = data.id;
      
      console.log('Session created:', sessionIdRef.current);
      console.log('Connecting to OpenAI Realtime API...');

      // Create WebSocket connection to OpenAI
      const ws = new WebSocket('wss://api.openai.com/v1/realtime?model=gpt-4o-realtime-preview-2024-12-17', [
        'realtime',
        `authorization.Bearer.${ephemeralToken}`
      ]);

      wsRef.current = ws;

      ws.onopen = () => {
        console.log('WebSocket connected to OpenAI');
        setIsConnected(true);
        setIsConnecting(false);
        
        toast({
          title: "Voice Assistant Connected",
          description: "Start speaking to fill your profile information.",
        });
      };

      ws.onmessage = async (event) => {
        const message = JSON.parse(event.data);
        console.log('Received message:', message.type, message);

        if (message.type === 'session.created') {
          console.log('Session created, sending session update...');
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
          console.log('Function call completed:', message);
          
          try {
            const args = JSON.parse(message.arguments);
            console.log('Profile update args:', args);
            
            toast({
              title: "Profile Updated",
              description: args.explanation || "Your profile has been updated with new information.",
            });
            
            // Call the parent callback with the collected data
            onDataCollected(args.profileData);
          } catch (error) {
            console.error('Error parsing function arguments:', error);
          }
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        toast({
          title: "Connection Error",
          description: "Failed to connect to voice assistant",
          variant: "destructive",
        });
        setIsConnecting(false);
        setIsConnected(false);
      };

      ws.onclose = (event) => {
        console.log('WebSocket closed:', event.code, event.reason);
        setIsConnected(false);
        setIsConnecting(false);
        setIsSpeaking(false);
        setCurrentTranscript('');
        stopAudioRecording();
      };

    } catch (error) {
      console.error('Failed to start conversation:', error);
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
      console.log('Starting audio recording...');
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
      console.error('Error starting audio recording:', error);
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
      console.log('Ending conversation...');
      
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
      console.error('Error ending conversation:', error);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 p-6 bg-card rounded-lg border">
      <div className="text-center">
        <h3 className="text-lg font-semibold mb-2">AI Voice Profile Assistant</h3>
        <p className="text-sm text-muted-foreground">
          Use voice to quickly fill out your profile information with OpenAI
        </p>
      </div>

      {!isConnected ? (
        <Button
          onClick={startConversation}
          disabled={isConnecting}
          size="lg"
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
        </Button>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center gap-2">
            <div className={`flex items-center gap-2 px-3 py-2 rounded-full ${
              isSpeaking ? 'bg-primary/10' : 'bg-muted'
            }`}>
              {isSpeaking ? (
                <>
                  <Volume2 className="h-4 w-4 text-primary animate-pulse" />
                  <span className="text-sm">AI is speaking...</span>
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4 text-green-500 animate-pulse" />
                  <span className="text-sm">Listening...</span>
                </>
              )}
            </div>
          </div>
          
          {currentTranscript && (
            <div className="max-w-md p-3 bg-muted rounded-lg text-center">
              <p className="text-sm">{currentTranscript}</p>
            </div>
          )}
          
          <Button 
            onClick={endConversation} 
            variant="outline" 
            size="lg"
          >
            <MicOff className="h-4 w-4 mr-2" />
            End Session
          </Button>
        </div>
      )}
    </div>
  );
}