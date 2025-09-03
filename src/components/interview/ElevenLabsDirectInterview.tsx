import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Mic, MicOff, Volume2, VolumeX, Loader2, MessageSquare } from 'lucide-react';

interface ElevenLabsDirectInterviewProps {
  jobId: string;
  onComplete?: (result: any) => void;
  onTranscriptUpdate?: (entries: any[]) => void;
}

export const ElevenLabsDirectInterview: React.FC<ElevenLabsDirectInterviewProps> = ({
  jobId,
  onComplete,
  onTranscriptUpdate
}) => {
  const { toast } = useToast();
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [jobDetails, setJobDetails] = useState<{ title: string; company?: string }>({ title: 'Position' });
  const [currentTranscript, setCurrentTranscript] = useState('');
  const [transcriptEntries, setTranscriptEntries] = useState<any[]>([]);
  
  const socketRef = useRef<WebSocket | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);

  const checkMicrophonePermission = async () => {
    try {
      // Check if permissions API is available
      if (navigator.permissions) {
        const permission = await navigator.permissions.query({ name: 'microphone' as PermissionName });
        console.log('Microphone permission status:', permission.state);
        return permission.state;
      }
      return 'unknown';
    } catch (error) {
      console.log('Permission API not available, will try direct access');
      return 'unknown';
    }
  };

  const startInterview = async () => {
    try {
      setIsConnecting(true);
      console.log('Starting ElevenLabs Direct Interview for job:', jobId);

      // Check permission status first
      const permissionStatus = await checkMicrophonePermission();
      console.log('Permission status:', permissionStatus);

      if (permissionStatus === 'denied') {
        throw new Error('PERMISSION_DENIED');
      }

      // Initialize audio context and element for playback
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        console.log('Audio context created, state:', audioContextRef.current.state);
      }
      
      if (!audioElementRef.current) {
        audioElementRef.current = new Audio();
        audioElementRef.current.autoplay = true;
        audioElementRef.current.volume = 1.0;
        audioElementRef.current.preload = 'auto';
        // Enable playback on mobile
        audioElementRef.current.setAttribute('playsinline', 'true');
        audioElementRef.current.setAttribute('webkit-playsinline', 'true');
        console.log('Audio element created with mobile compatibility');
      }

      // Get microphone permission with detailed constraints
      console.log('Requesting microphone access...');
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });
      streamRef.current = stream;
      console.log('Microphone access granted successfully');

      // Create voice agent session
      const { data, error } = await supabase.functions.invoke('elevenlabs-voice-agent', {
        body: { jobId, mode: 'interview' }
      });

      if (error) {
        throw new Error(error.message || 'Failed to create voice agent session');
      }

      // Check for success in the response
      if (!data?.success) {
        throw new Error(data?.error || 'Failed to create voice agent session');
      }

      if (!data.signed_url) {
        throw new Error('No signed URL received from voice agent service');
      }

      console.log('Voice agent created successfully:', data.agent_id);
      
      // Set job details
      if (data.job_title) {
        setJobDetails({
          title: data.job_title,
          company: data.company_name
        });
      }

      // Connect to ElevenLabs WebSocket
      const ws = new WebSocket(data.signed_url);
      socketRef.current = ws;

      ws.onopen = () => {
        console.log('WebSocket connected to ElevenLabs');
        setIsConnected(true);
        setIsConnecting(false);
        
        // Resume audio context for mobile compatibility
        if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
          audioContextRef.current.resume().then(() => {
            console.log('Audio context resumed successfully');
          }).catch(err => {
            console.error('Failed to resume audio context:', err);
          });
        }
        
        // Send job context to the agent immediately
        if (data.job_context) {
          console.log('Sending job context to agent');
          ws.send(JSON.stringify({
            type: 'message',
            message: `Job Context: ${data.job_context}`
          }));
        }
        
        // Start recording audio
        startAudioRecording();
        
        toast({
          title: "Voice Interview Started",
          description: `Connected for ${jobDetails.title} position${data.company_name ? ` at ${data.company_name}` : ''}`,
        });
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          console.log('WebSocket message received:', message.type, message);
          
          handleWebSocketMessage(message);
        } catch (err) {
          console.error('Error parsing WebSocket message:', err);
          // Try to handle as raw audio data
          console.log('Attempting to handle as raw audio data');
          if (event.data instanceof ArrayBuffer) {
            console.log('Received ArrayBuffer audio data');
            handleRawAudioData(event.data);
          }
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        toast({
          title: "Connection Error",
          description: "Lost connection to voice interview service",
          variant: "destructive",
        });
      };

      ws.onclose = () => {
        console.log('WebSocket connection closed');
        setIsConnected(false);
        setIsConnecting(false);
        stopAudioRecording();
      };

    } catch (error) {
      console.error('Error starting interview:', error);
      setIsConnecting(false);
      
      let errorTitle = 'Error';
      let errorMessage = 'Failed to start voice interview';
      
      if (error instanceof Error) {
        if (error.message === 'PERMISSION_DENIED' || 
            error.message.includes('Permission denied') || 
            error.message.includes('NotAllowedError') ||
            error.name === 'NotAllowedError') {
          errorTitle = 'Microphone Permission Required';
          errorMessage = 'Please allow microphone access to start the voice interview. Check your browser settings and try again.';
        } else if (error.message.includes('NotFoundError')) {
          errorTitle = 'No Microphone Found';
          errorMessage = 'No microphone was detected. Please connect a microphone and try again.';
        } else if (error.message.includes('NotSupportedError')) {
          errorTitle = 'Browser Not Supported';
          errorMessage = 'Your browser does not support voice interviews. Please try using Chrome, Firefox, or Safari.';
        } else {
          errorMessage = error.message;
        }
      }
      
      toast({
        title: errorTitle,
        description: errorMessage,
        variant: "destructive",
        duration: 6000,
      });
    }
  };

  const startAudioRecording = () => {
    if (!streamRef.current) return;

    try {
      const mediaRecorder = new MediaRecorder(streamRef.current, {
        mimeType: 'audio/webm'
      });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0 && socketRef.current?.readyState === WebSocket.OPEN) {
          // Convert blob to base64 and send to WebSocket
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64 = (reader.result as string).split(',')[1];
            socketRef.current?.send(JSON.stringify({
              type: 'audio',
              data: base64
            }));
          };
          reader.readAsDataURL(event.data);
        }
      };

      mediaRecorder.start(100); // Send data every 100ms
      console.log('Audio recording started');
    } catch (error) {
      console.error('Error starting audio recording:', error);
    }
  };

  const stopAudioRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const handleWebSocketMessage = async (message: any) => {
    console.log('Processing message:', message.type, message);
    
    switch (message.type) {
      case 'audio':
        // Handle ElevenLabs audio format
        if (message.audio_event && message.audio_event.audio_base_64) {
          console.log('Playing audio from audio_event');
          await playAudioData(message.audio_event.audio_base_64);
          setIsSpeaking(true);
        } else if (message.audio) {
          console.log('Playing audio from direct audio field');
          await playAudioData(message.audio);
          setIsSpeaking(true);
        }
        break;
        
      case 'conversation.audio':
        // Alternative audio format
        if (message.audio) {
          console.log('Playing conversation audio');
          await playAudioData(message.audio);
          setIsSpeaking(true);
        }
        break;
        
      case 'agent_response':
        setIsSpeaking(true);
        if (message.message) {
          const entry = {
            id: Date.now().toString(),
            speaker: 'ai' as const,
            text: message.message,
            timestamp: new Date(),
            isPartial: false
          };
          setTranscriptEntries(prev => [...prev, entry]);
          onTranscriptUpdate?.([...transcriptEntries, entry]);
        }
        break;
        
      case 'agent_response_end':
      case 'audio_end':
      case 'conversation.audio.end':
        console.log('Audio playback ended');
        setIsSpeaking(false);
        break;
        
      case 'user_transcript':
        if (message.message || message.text) {
          const entry = {
            id: Date.now().toString(),
            speaker: 'user' as const,
            text: message.message || message.text,
            timestamp: new Date(),
            isPartial: false
          };
          setTranscriptEntries(prev => [...prev, entry]);
          onTranscriptUpdate?.([...transcriptEntries, entry]);
        }
        break;
        
      case 'conversation_ended':
        console.log('Conversation ended by agent');
        endInterview();
        break;
        
      default:
        console.log('Unhandled message type:', message.type, message);
        // Check for any audio data in the message
        if (message.audio_base_64) {
          console.log('Found audio_base_64 in unknown message type');
          await playAudioData(message.audio_base_64);
          setIsSpeaking(true);
        } else if (message.audio) {
          console.log('Found audio in unknown message type');
          await playAudioData(message.audio);
          setIsSpeaking(true);
        }
    }
  };

  const handleRawAudioData = async (arrayBuffer: ArrayBuffer) => {
    try {
      console.log('Processing raw audio ArrayBuffer, size:', arrayBuffer.byteLength);
      
      if (!audioContextRef.current || !audioElementRef.current) {
        console.error('Audio context or element not initialized');
        return;
      }

      // Resume audio context if suspended
      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }

      // Create blob and play
      const audioBlob = new Blob([arrayBuffer], { type: 'audio/mpeg' });
      const audioUrl = URL.createObjectURL(audioBlob);
      
      audioElementRef.current.src = audioUrl;
      audioElementRef.current.onended = () => {
        URL.revokeObjectURL(audioUrl);
        setIsSpeaking(false);
      };
      
      await audioElementRef.current.play();
      setIsSpeaking(true);
      console.log('Raw audio playback started');
      
    } catch (error) {
      console.error('Error playing raw audio:', error);
      setIsSpeaking(false);
    }
  };

  const playAudioData = async (base64Audio: string) => {
    try {
      console.log('Playing base64 audio, length:', base64Audio.length);
      
      if (!audioContextRef.current || !audioElementRef.current) {
        console.error('Audio context or element not initialized');
        return;
      }

      // Resume audio context if it's suspended (important for mobile)
      if (audioContextRef.current.state === 'suspended') {
        console.log('Resuming suspended audio context');
        await audioContextRef.current.resume();
      }

      // Convert base64 to audio blob
      const binaryString = atob(base64Audio);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      // Try different audio formats
      const audioTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg'];
      let playbackSuccess = false;

      for (const audioType of audioTypes) {
        try {
          const audioBlob = new Blob([bytes], { type: audioType });
          const audioUrl = URL.createObjectURL(audioBlob);
          
          audioElementRef.current.src = audioUrl;
          
          // Set up event handlers
          audioElementRef.current.onended = () => {
            URL.revokeObjectURL(audioUrl);
            setIsSpeaking(false);
            console.log('Audio playback ended');
          };
          
          audioElementRef.current.onerror = (error) => {
            console.error('Audio playback error:', error);
            URL.revokeObjectURL(audioUrl);
            setIsSpeaking(false);
          };
          
          // Attempt to play
          await audioElementRef.current.play();
          console.log('Audio playback started successfully with type:', audioType);
          playbackSuccess = true;
          break;
          
        } catch (error) {
          console.warn(`Failed to play audio with type ${audioType}:`, error);
          continue;
        }
      }

      if (!playbackSuccess) {
        console.error('Failed to play audio with any supported format');
        setIsSpeaking(false);
      }
      
    } catch (error) {
      console.error('Error playing audio:', error);
      setIsSpeaking(false);
    }
  };

  const endInterview = () => {
    if (socketRef.current) {
      socketRef.current.close();
    }
    stopAudioRecording();
    setIsConnected(false);
    setIsConnecting(false);
    
    toast({
      title: "Interview Ended",
      description: "Voice interview session has been completed",
    });
    
    // Call completion handler with transcript data
    onComplete?.({
      transcriptEntries,
      jobId,
      duration: Math.floor((Date.now() - (transcriptEntries[0]?.timestamp?.getTime() || Date.now())) / 1000)
    });
  };

  useEffect(() => {
    return () => {
      if (socketRef.current) {
        socketRef.current.close();
      }
      stopAudioRecording();
      
      // Clean up audio resources
      if (audioElementRef.current) {
        audioElementRef.current.pause();
        audioElementRef.current.src = '';
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const getStatusBadge = () => {
    if (isConnecting) return <Badge variant="outline">Connecting...</Badge>;
    if (isConnected) return <Badge variant="default" className="bg-success">● Connected</Badge>;
    return <Badge variant="secondary">Disconnected</Badge>;
  };

  return (
    <div className="space-y-6">
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Voice Interview - {jobDetails.title}
              </CardTitle>
              <CardDescription>
                {jobDetails.company && `${jobDetails.company} • `}AI-powered conversational interview
              </CardDescription>
            </div>
            {getStatusBadge()}
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {!isConnected && !isConnecting && (
            <div className="text-center space-y-4">
              <div className="bg-primary/10 border border-primary/20 rounded-lg p-6">
                <h3 className="font-semibold mb-2">Ready to Begin</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Start your AI-powered voice interview. The agent will ask questions specific to the {jobDetails.title} position.
                </p>
                
                {/* Permission info for mobile users */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                  <div className="flex items-start gap-2">
                    <Mic className="h-4 w-4 mt-0.5 text-blue-600" />
                    <div className="text-xs text-blue-700">
                      <p className="font-medium mb-1">Microphone Access Required</p>
                      <p>When prompted, please allow microphone access to start the interview.</p>
                    </div>
                  </div>
                </div>
                
                <Button onClick={startInterview} className="px-6">
                  <Mic className="h-4 w-4 mr-2" />
                  Start Voice Interview
                </Button>
              </div>
            </div>
          )}

          {isConnecting && (
            <div className="text-center space-y-4">
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-6">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-3 text-orange-600" />
                <h3 className="font-semibold mb-2">Connecting...</h3>
                <p className="text-sm text-muted-foreground">
                  Setting up your voice interview session
                </p>
              </div>
            </div>
          )}

          {isConnected && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${isSpeaking ? 'bg-green-500 animate-pulse' : 'bg-blue-500'}`} />
                  <span className="text-sm font-medium">
                    {isSpeaking ? 'AI is speaking...' : 'Listening for your response'}
                  </span>
                  {audioElementRef.current && (
                    <Volume2 className={`h-4 w-4 ${isSpeaking ? 'text-green-600' : 'text-gray-400'}`} />
                  )}
                </div>
                <Button variant="outline" onClick={endInterview}>
                  <MicOff className="h-4 w-4 mr-2" />
                  End Interview
                </Button>
              </div>

              {currentTranscript && (
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm">{currentTranscript}</p>
                </div>
              )}

              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-medium mb-2">Interview Tips:</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Speak clearly and at a normal pace</li>
                  <li>• Wait for the AI to finish speaking before responding</li>
                  <li>• Be specific about your experience and skills</li>
                </ul>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ElevenLabsDirectInterview;