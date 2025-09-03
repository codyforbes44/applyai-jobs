import React, { useState, useRef, useEffect, useCallback } from 'react';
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
  const [conversationId, setConversationId] = useState<string>('');
  
  const socketRef = useRef<WebSocket | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioQueueRef = useRef<HTMLAudioElement[]>([]);
  const isPlayingRef = useRef<boolean>(false);
  const processorRef = useRef<ScriptProcessorNode | null>(null);

  // Audio encoding for ElevenLabs Conversational AI
  const encodeAudioToBase64 = useCallback((audioData: Float32Array): string => {
    // Convert Float32 to Int16 PCM
    const int16Array = new Int16Array(audioData.length);
    for (let i = 0; i < audioData.length; i++) {
      const s = Math.max(-1, Math.min(1, audioData[i]));
      int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    
    // Convert to base64
    const uint8Array = new Uint8Array(int16Array.buffer);
    let binary = '';
    const chunkSize = 0x8000;
    
    for (let i = 0; i < uint8Array.length; i += chunkSize) {
      const chunk = uint8Array.subarray(i, Math.min(i + chunkSize, uint8Array.length));
      binary += String.fromCharCode.apply(null, Array.from(chunk));
    }
    
    return btoa(binary);
  }, []);

  // Audio playback queue management
  const playAudioQueue = useCallback(async () => {
    if (isPlayingRef.current || audioQueueRef.current.length === 0) {
      return;
    }

    console.log('Starting audio playback queue, items:', audioQueueRef.current.length);
    isPlayingRef.current = true;
    setIsSpeaking(true);

    while (audioQueueRef.current.length > 0) {
      const audioElement = audioQueueRef.current.shift()!;
      try {
        console.log('Playing audio chunk...');
        await new Promise<void>((resolve, reject) => {
          audioElement.onended = () => {
            console.log('Audio chunk ended');
            resolve();
          };
          audioElement.onerror = (e) => {
            console.error('Audio playback error:', e);
            reject(new Error('Audio playback failed'));
          };
          
          // Start playback
          audioElement.play().then(() => {
            console.log('Audio playback started successfully');
          }).catch((error) => {
            console.error('Failed to start audio playback:', error);
            reject(error);
          });
        });
      } catch (error) {
        console.error('Error playing audio chunk:', error);
        // Continue with next chunk even if current fails
      }
    }

    console.log('Audio playback queue finished');
    isPlayingRef.current = false;
    setIsSpeaking(false);
  }, []);

  // Convert base64 audio to playable audio element
  const createAudioFromBase64 = useCallback((base64Audio: string): HTMLAudioElement => {
    try {
      // ElevenLabs sends MP3 audio data
      const binaryString = atob(base64Audio);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      
      // Create audio blob with correct MIME type for ElevenLabs
      const audioBlob = new Blob([bytes], { type: 'audio/mp3' });
      const audioUrl = URL.createObjectURL(audioBlob);
      
      const audio = new Audio(audioUrl);
      audio.preload = 'auto';
      audio.volume = 1.0;
      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        console.log('Audio chunk finished playing');
      };
      audio.onerror = (e) => {
        console.error('Audio playback error:', e);
        URL.revokeObjectURL(audioUrl);
      };
      
      console.log('Created audio element from base64, duration:', audio.duration);
      return audio;
    } catch (error) {
      console.error('Error creating audio from base64:', error);
      // Return a dummy audio element to prevent crashes
      return new Audio();
    }
  }, []);

  const startInterview = async () => {
    try {
      setIsConnecting(true);
      console.log('Starting ElevenLabs Direct Interview for job:', jobId);

      // Initialize audio context
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({
          sampleRate: 16000
        });
        console.log('Audio context created, state:', audioContextRef.current.state);
      }

      // Get microphone access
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
      mediaStreamRef.current = stream;
      console.log('Microphone access granted successfully');

      // Create voice agent session
      const { data, error } = await supabase.functions.invoke('elevenlabs-voice-agent', {
        body: { jobId, mode: 'interview' }
      });

      if (error) {
        throw new Error(error.message || 'Failed to create voice agent session');
      }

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

      // Connect to ElevenLabs Conversational AI WebSocket
      console.log('Connecting to ElevenLabs WebSocket...');
      const ws = new WebSocket(data.signed_url);
      socketRef.current = ws;

      ws.onopen = () => {
        console.log('WebSocket connected to ElevenLabs Conversational AI');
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
        
        // Start audio recording and processing
        startAudioRecording();
        
        toast({
          title: "Voice Interview Started",
          description: `Connected for ${jobDetails.title} position${data.company_name ? ` at ${data.company_name}` : ''}`,
        });
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          console.log('ElevenLabs message received:', message);
          handleElevenLabsMessage(message);
        } catch (err) {
          console.error('Error parsing WebSocket message:', err, event.data);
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

      ws.onclose = (event) => {
        console.log('WebSocket connection closed:', event.code, event.reason);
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
        if (error.message.includes('Permission denied') || 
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
    if (!mediaStreamRef.current || !audioContextRef.current) return;

    try {
      console.log('Starting audio recording for ElevenLabs...');
      
      // Create audio processing chain
      const source = audioContextRef.current.createMediaStreamSource(mediaStreamRef.current);
      const processor = audioContextRef.current.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      processor.onaudioprocess = (e) => {
        if (socketRef.current?.readyState === WebSocket.OPEN) {
          const inputData = e.inputBuffer.getChannelData(0);
          const base64Audio = encodeAudioToBase64(new Float32Array(inputData));
          
          // Send audio in ElevenLabs format
          socketRef.current.send(JSON.stringify({
            user_audio_chunk: base64Audio
          }));
        }
      };

      source.connect(processor);
      processor.connect(audioContextRef.current.destination);
      
      console.log('Audio recording chain established');
    } catch (error) {
      console.error('Error starting audio recording:', error);
    }
  };

  const stopAudioRecording = () => {
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
  };

  const handleElevenLabsMessage = async (message: any) => {
    console.log('Processing ElevenLabs message:', message);
    
    // Handle conversation started
    if (message.type === 'conversation_initiation_metadata') {
      console.log('Conversation initiated with ID:', message.conversation_id);
      setConversationId(message.conversation_id);
      return;
    }
    
    // Handle audio chunks from the agent (ElevenLabs Conversational AI format)
    if (message.type === 'audio' && message.audio_event) {
      console.log('Received audio chunk from agent (audio_event)');
      const audioBase64 = message.audio_event.audio_base_64;
      if (audioBase64) {
        console.log('Processing audio chunk, length:', audioBase64.length);
        const audioElement = createAudioFromBase64(audioBase64);
        audioQueueRef.current.push(audioElement);
        await playAudioQueue();
      }
      return;
    }
    
    // Handle agent response audio (alternative format)
    if (message.type === 'agent_response' && message.agent_response_audio_delta) {
      console.log('Received agent response with audio (agent_response_audio_delta)');
      const audioBase64 = message.agent_response_audio_delta.audio_base_64;
      if (audioBase64) {
        console.log('Processing agent response audio, length:', audioBase64.length);
        const audioElement = createAudioFromBase64(audioBase64);
        audioQueueRef.current.push(audioElement);
        await playAudioQueue();
      }
      return;
    }
    
    // Handle direct audio field (backup format)
    if (message.audio_base_64 || message.audio) {
      const audioBase64 = message.audio_base_64 || message.audio;
      console.log('Received direct audio data, length:', audioBase64.length);
      const audioElement = createAudioFromBase64(audioBase64);
      audioQueueRef.current.push(audioElement);
      await playAudioQueue();
      return;
    }
    
    // Handle transcription
    if (message.type === 'user_transcript' || message.user_transcription_delta) {
      const text = message.user_transcription_delta?.text || message.text || message.message;
      if (text) {
        console.log('User transcript:', text);
        setCurrentTranscript(text);
        
        if (!message.user_transcription_delta?.is_partial) {
          const entry = {
            id: Date.now().toString(),
            speaker: 'user' as const,
            text: text,
            timestamp: new Date(),
            isPartial: false
          };
          setTranscriptEntries(prev => [...prev, entry]);
          onTranscriptUpdate?.([...transcriptEntries, entry]);
          setCurrentTranscript('');
        }
      }
      return;
    }
    
    // Handle agent transcript
    if (message.type === 'agent_response' && message.agent_response) {
      const text = message.agent_response.text || message.agent_response.message;
      if (text) {
        console.log('Agent transcript:', text);
        const entry = {
          id: Date.now().toString(),
          speaker: 'ai' as const,
          text: text,
          timestamp: new Date(),
          isPartial: false
        };
        setTranscriptEntries(prev => [...prev, entry]);
        onTranscriptUpdate?.([...transcriptEntries, entry]);
      }
      return;
    }
    
    // Handle conversation end
    if (message.type === 'conversation_ended') {
      console.log('Conversation ended by agent');
      endInterview();
      return;
    }
    
    console.log('Unhandled ElevenLabs message type:', message.type);
  };

  const sendTextMessage = useCallback((text: string) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      console.log('Sending text message to ElevenLabs:', text);
      socketRef.current.send(JSON.stringify({
        user_message: text
      }));
    }
  }, []);

  const endInterview = () => {
    console.log('Ending interview session');
    
    if (socketRef.current) {
      socketRef.current.close();
    }
    stopAudioRecording();
    
    // Clear audio queue
    audioQueueRef.current.forEach(audio => {
      audio.pause();
      if (audio.src) URL.revokeObjectURL(audio.src);
    });
    audioQueueRef.current = [];
    isPlayingRef.current = false;
    
    setIsConnected(false);
    setIsConnecting(false);
    setIsSpeaking(false);
    
    toast({
      title: "Interview Ended",
      description: "Voice interview session has been completed",
    });
    
    // Call completion handler with transcript data
    onComplete?.({
      transcriptEntries,
      jobId,
      conversationId,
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
      audioQueueRef.current.forEach(audio => {
        audio.pause();
        if (audio.src) URL.revokeObjectURL(audio.src);
      });
      audioQueueRef.current = [];
      
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [encodeAudioToBase64, playAudioQueue, createAudioFromBase64]);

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
                  <Volume2 className={`h-4 w-4 ${isSpeaking ? 'text-green-600' : 'text-gray-400'}`} />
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