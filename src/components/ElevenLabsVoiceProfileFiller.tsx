import React, { useState } from 'react';
import { useConversation } from '@11labs/react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Mic, MicOff, Volume2, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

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

interface ElevenLabsVoiceProfileFillerProps {
  currentProfile: Profile;
  onDataCollected: (data: any) => void;
}

export default function ElevenLabsVoiceProfileFiller({ 
  currentProfile, 
  onDataCollected 
}: ElevenLabsVoiceProfileFillerProps) {
  const [isGettingUrl, setIsGettingUrl] = useState(false);
  const [currentTranscript, setCurrentTranscript] = useState('');
  const { toast } = useToast();

  const conversation = useConversation({
    onConnect: () => {
      console.log('Connected to ElevenLabs');
      toast({
        title: "Voice Assistant Connected",
        description: "Start speaking to fill your profile information.",
      });
    },
    onDisconnect: (reason) => {
      console.log('Disconnected from ElevenLabs. Reason:', reason);
      setCurrentTranscript('');
      
      // Handle specific disconnection reasons
      if (reason && typeof reason === 'object') {
        const reasonString = (reason as any).reason || '';
        if (reasonString.includes('blocked') || reasonString.includes('fetch')) {
          toast({
            title: "Connection Issue",
            description: "Ad blocker may be interfering. Try disabling ad blockers for this site.",
            variant: "destructive",
          });
        }
      }
    },
    onMessage: (message) => {
      console.log('Message received:', message);
      
      if (message.source === 'ai' && message.message) {
        setCurrentTranscript(message.message);
        // Clear transcript after a delay
        setTimeout(() => setCurrentTranscript(''), 3000);
      }
    },
    onError: (error) => {
      console.error('ElevenLabs error:', error);
      
      // Check if error is related to blocked resources
      const errorMessage = typeof error === 'string' ? error : (error as any)?.message || 'Unknown error';
      const isBlockedError = errorMessage.includes('blocked') || 
                            errorMessage.includes('ERR_BLOCKED_BY_CLIENT') ||
                            errorMessage.includes('ingesteer.services');
      
      toast({
        title: "Voice Assistant Error",
        description: isBlockedError 
          ? "Ad blocker is blocking required services. Please disable ad blockers for this site."
          : errorMessage,
        variant: "destructive",
      });
    },
    clientTools: {
      updateProfile: (parameters: { 
        profileData: Record<string, any>,
        explanation: string 
      }) => {
        console.log('Profile update received:', parameters);
        
        toast({
          title: "Profile Updated",
          description: parameters.explanation || "Your profile has been updated with new information.",
        });
        
        // Call the parent callback with the collected data
        onDataCollected(parameters.profileData);
        
        return "Profile updated successfully";
      }
    },
    overrides: {
      agent: {
        language: "en",
        instructions: `You are a helpful AI assistant that helps users fill out their professional profile information through natural conversation.

CURRENT PROFILE DATA:
${JSON.stringify(currentProfile, null, 2)}

Your job is to:
1. Have a natural conversation with the user about their professional background
2. Ask clarifying questions to gather missing or incomplete profile information
3. When you collect new information, IMMEDIATELY call the updateProfile function to save it
4. Focus on one topic at a time - don't overwhelm the user
5. Be encouraging and make the process feel easy and natural

IMPORTANT RULES:
- ALWAYS call the updateProfile function when the user provides new information
- Only update fields that the user has actually provided information about
- Convert user responses into appropriate data types (arrays for skills, numbers for experience, etc.)
- Always explain what you're updating when you call the updateProfile function
- If a field is already filled, ask if they want to update it rather than overwriting

NEVER generate pseudo-code or tool_code - ALWAYS call the actual updateProfile function.`,
        tools: [
          {
            type: "function",
            name: "updateProfile",
            description: "Update the user's profile with new information collected during the conversation. Call this function immediately when the user provides profile information.",
            parameters: {
              type: "object",
              properties: {
                profileData: {
                  type: "object",
                  description: "Profile data to update with field names as keys and values as the user provided them",
                  properties: {
                    bio: { type: "string", description: "User's professional bio" },
                    skills: { type: "array", items: { type: "string" }, description: "Array of skills" },
                    experience_level: { type: "string", description: "Experience level" },
                    preferred_location: { type: "string", description: "Preferred work location" },
                    desired_salary_range: { type: "string", description: "Desired salary range" }
                  }
                },
                explanation: {
                  type: "string", 
                  description: "Brief explanation of what was updated"
                }
              },
              required: ["profileData", "explanation"]
            }
          }
        ]
      },
    },
  });

  const startConversation = async () => {
    try {
      setIsGettingUrl(true);
      
      console.log('Requesting microphone permission...');
      // Request microphone permission first
      await navigator.mediaDevices.getUserMedia({ audio: true });
      
      console.log('Getting agent from ElevenLabs...');
      // Get available agents from our edge function
      const { data, error } = await supabase.functions.invoke('get-elevenlabs-agent-url', {
        body: { currentProfile }
      });
      
      if (error) throw error;
      
      if (!data?.success) {
        throw new Error(data?.message || 'No agent available');
      }
      
      console.log('Starting conversation with agent:', data.agent_id);
      
      // Start the conversation with the agent ID directly
      await conversation.startSession({
        agentId: data.agent_id
      });
      
    } catch (error) {
      console.error('Failed to start conversation:', error);
      toast({
        title: "Connection Failed",
        description: error instanceof Error ? error.message : "Failed to connect to voice assistant",
        variant: "destructive",
      });
    } finally {
      setIsGettingUrl(false);
    }
  };

  const endConversation = async () => {
    try {
      await conversation.endSession();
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
        <h3 className="text-lg font-semibold mb-2">Voice Profile Assistant</h3>
        <p className="text-sm text-muted-foreground">
          Use voice to quickly fill out your profile information
        </p>
      </div>

      {conversation.status === 'disconnected' ? (
        <Button
          onClick={startConversation}
          disabled={isGettingUrl}
          size="lg"
          className="bg-primary hover:bg-primary/90"
        >
          {isGettingUrl ? (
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
              conversation.isSpeaking ? 'bg-primary/10' : 'bg-muted'
            }`}>
              {conversation.isSpeaking ? (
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