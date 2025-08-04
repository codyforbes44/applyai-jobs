import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Mic, MicOff, Phone, PhoneOff, Volume2, VolumeX } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Layout from "@/components/Layout";
import { AudioRecorder, encodeAudioForAPI, playAudioData } from "@/utils/audioUtils";

interface Message {
  type: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

const LiveInterview = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [isConnected, setIsConnected] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [interviewStatus, setInterviewStatus] = useState<'preparing' | 'active' | 'completed'>('preparing');
  const [progress, setProgress] = useState(0);
  
  const wsRef = useRef<WebSocket | null>(null);
  const audioRecorderRef = useRef<AudioRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const currentTranscriptRef = useRef<string>('');

  useEffect(() => {
    initializeInterview();
    
    return () => {
      cleanup();
    };
  }, []);

  const initializeInterview = async () => {
    try {
      // Request microphone permission
      await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Initialize audio context
      audioContextRef.current = new AudioContext({ sampleRate: 24000 });
      
      // Connect to realtime interview WebSocket
      const wsUrl = `wss://shfmhmreawwfjbaeiogp.functions.supabase.co/realtime-interview`;
      wsRef.current = new WebSocket(wsUrl);
      
      wsRef.current.onopen = () => {
        console.log('Connected to interview service');
        setIsConnected(true);
        setInterviewStatus('active');
        startRecording();
      };
      
      wsRef.current.onmessage = handleWebSocketMessage;
      
      wsRef.current.onerror = (error) => {
        console.error('WebSocket error:', error);
        toast({
          title: "Connection Error",
          description: "Failed to connect to interview service. Please try again.",
          variant: "destructive"
        });
      };
      
      wsRef.current.onclose = () => {
        console.log('WebSocket connection closed');
        setIsConnected(false);
        if (interviewStatus === 'active') {
          setInterviewStatus('completed');
        }
      };
      
    } catch (error) {
      console.error('Error initializing interview:', error);
      toast({
        title: "Microphone Access Required",
        description: "Please allow microphone access to start the interview.",
        variant: "destructive"
      });
    }
  };

  const handleWebSocketMessage = async (event: MessageEvent) => {
    try {
      const data = JSON.parse(event.data);
      console.log('Received message type:', data.type);
      
      switch (data.type) {
        case 'response.audio.delta':
          // Play audio response from AI
          if (audioContextRef.current && data.delta) {
            const binaryString = atob(data.delta);
            const bytes = new Uint8Array(binaryString.length);
            for (let i = 0; i < binaryString.length; i++) {
              bytes[i] = binaryString.charCodeAt(i);
            }
            await playAudioData(audioContextRef.current, bytes);
          }
          break;
          
        case 'response.audio_transcript.delta':
          // Update transcript as AI speaks
          if (data.delta) {
            currentTranscriptRef.current += data.delta;
          }
          break;
          
        case 'response.audio_transcript.done':
          // Add complete AI message to chat
          if (currentTranscriptRef.current.trim()) {
            setMessages(prev => [...prev, {
              type: 'assistant',
              content: currentTranscriptRef.current.trim(),
              timestamp: Date.now()
            }]);
            currentTranscriptRef.current = '';
          }
          break;
          
        case 'conversation.item.input_audio_transcription.completed':
          // Add user message to chat
          if (data.transcript) {
            setMessages(prev => [...prev, {
              type: 'user',
              content: data.transcript,
              timestamp: Date.now()
            }]);
          }
          break;
          
        case 'response.function_call_arguments.done':
          // Handle function calls (e.g., end interview)
          if (data.name === 'end_interview') {
            console.log('Interview ending:', data.arguments);
            setInterviewStatus('completed');
            setTimeout(() => {
              navigate('/interview-complete', { 
                state: { 
                  jobId,
                  summary: JSON.parse(data.arguments).summary,
                  rating: JSON.parse(data.arguments).rating
                }
              });
            }, 2000);
          }
          break;
          
        case 'error':
          console.error('Interview error:', data.message);
          toast({
            title: "Interview Error",
            description: data.message,
            variant: "destructive"
          });
          break;
      }
    } catch (error) {
      console.error('Error handling WebSocket message:', error);
    }
  };

  const startRecording = async () => {
    try {
      audioRecorderRef.current = new AudioRecorder((audioData) => {
        if (wsRef.current?.readyState === WebSocket.OPEN && !isMuted) {
          const encodedAudio = encodeAudioForAPI(audioData);
          wsRef.current.send(JSON.stringify({
            type: 'input_audio_buffer.append',
            audio: encodedAudio
          }));
        }
      });
      
      await audioRecorderRef.current.start();
      setIsRecording(true);
      
      toast({
        title: "Interview Started",
        description: "Your interview is now live. Speak clearly and naturally.",
      });
      
    } catch (error) {
      console.error('Error starting recording:', error);
      toast({
        title: "Recording Error",
        description: "Failed to start recording. Please check your microphone.",
        variant: "destructive"
      });
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    toast({
      title: isMuted ? "Microphone Unmuted" : "Microphone Muted",
      description: isMuted ? "The AI can now hear you" : "The AI cannot hear you",
    });
  };

  const endInterview = () => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'conversation.item.create',
        item: {
          type: 'message',
          role: 'user',
          content: [{
            type: 'input_text',
            text: 'I would like to end the interview now. Please provide a summary.'
          }]
        }
      }));
      
      wsRef.current.send(JSON.stringify({
        type: 'response.create'
      }));
    }
    
    setInterviewStatus('completed');
  };

  const cleanup = () => {
    if (audioRecorderRef.current) {
      audioRecorderRef.current.stop();
    }
    if (wsRef.current) {
      wsRef.current.close();
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
  };

  // Calculate progress based on time (assume 15 minute interview)
  useEffect(() => {
    if (interviewStatus === 'active') {
      const interval = setInterval(() => {
        setProgress(prev => Math.min(prev + 1, 100));
      }, 9000); // 15 minutes = 900 seconds, update every 9 seconds for 1% increments
      
      return () => clearInterval(interval);
    }
  }, [interviewStatus]);

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold">Live AI Interview</h1>
            <Badge variant={isConnected ? "default" : "secondary"}>
              {isConnected ? "Connected" : "Connecting..."}
            </Badge>
          </div>
          <Progress value={progress} className="h-2" />
          <p className="text-sm text-muted-foreground mt-2">
            Interview Progress: {progress}%
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Interview Controls */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mic className="h-5 w-5" />
                Interview Controls
              </CardTitle>
              <CardDescription>
                Manage your interview session
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Button
                  onClick={toggleMute}
                  variant={isMuted ? "destructive" : "default"}
                  size="lg"
                  className="flex-1"
                >
                  {isMuted ? <MicOff className="h-4 w-4 mr-2" /> : <Mic className="h-4 w-4 mr-2" />}
                  {isMuted ? "Unmute" : "Mute"}
                </Button>
                
                <Button
                  onClick={endInterview}
                  variant="outline"
                  size="lg"
                  className="flex-1"
                  disabled={interviewStatus !== 'active'}
                >
                  <PhoneOff className="h-4 w-4 mr-2" />
                  End Interview
                </Button>
              </div>
              
              <div className="flex items-center justify-center p-6 bg-accent/30 rounded-lg">
                {isRecording && !isMuted && (
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium">Recording...</span>
                  </div>
                )}
                {isMuted && (
                  <div className="flex items-center gap-3">
                    <MicOff className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Microphone muted</span>
                  </div>
                )}
                {!isRecording && !isMuted && (
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
                    <span className="text-sm text-muted-foreground">Connecting...</span>
                  </div>
                )}
              </div>
              
              <div className="text-center space-y-2">
                <p className="text-sm font-medium">Status: {interviewStatus}</p>
                <p className="text-xs text-muted-foreground">
                  {interviewStatus === 'active' 
                    ? "Speak naturally and clearly. The AI will respond in real-time."
                    : interviewStatus === 'preparing'
                    ? "Setting up your interview session..."
                    : "Interview completed. Generating summary..."}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Conversation Log */}
          <Card>
            <CardHeader>
              <CardTitle>Conversation</CardTitle>
              <CardDescription>
                Live transcript of your interview
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {messages.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">
                    <Volume2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>Interview conversation will appear here</p>
                  </div>
                ) : (
                  messages.map((message, index) => (
                    <div
                      key={index}
                      className={`p-3 rounded-lg ${
                        message.type === 'user'
                          ? 'bg-primary/10 ml-4'
                          : 'bg-accent/50 mr-4'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant={message.type === 'user' ? 'default' : 'secondary'}>
                          {message.type === 'user' ? 'You' : 'AI Interviewer'}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {new Date(message.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-sm">{message.content}</p>
                    </div>
                  ))
                )}
                {currentTranscriptRef.current && (
                  <div className="p-3 rounded-lg bg-accent/30 mr-4 opacity-75">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="secondary">AI Interviewer</Badge>
                      <span className="text-xs text-muted-foreground">Speaking...</span>
                    </div>
                    <p className="text-sm">{currentTranscriptRef.current}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Interview Tips */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Interview Tips</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div>
                <h4 className="font-medium mb-2">During the Interview:</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• Speak clearly and at a normal pace</li>
                  <li>• Take a moment to think before answering</li>
                  <li>• Be specific with examples</li>
                  <li>• Ask questions when appropriate</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium mb-2">Technical Notes:</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• Use the mute button if you need a moment</li>
                  <li>• The AI responds in real-time</li>
                  <li>• Interview typically lasts 15-20 minutes</li>
                  <li>• You can end the interview at any time</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default LiveInterview;