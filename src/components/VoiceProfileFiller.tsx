import React, { useState } from 'react';
import { useConversation } from '@11labs/react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface ProfileData {
  full_name?: string;
  email?: string;
  bio?: string;
  skills?: string[];
  experience_level?: string;
  years_experience?: number;
  preferred_location?: string;
  preferred_locations?: string[];
  willing_to_relocate?: boolean;
  work_preference?: string;
  work_authorization?: string;
  visa_status?: string;
  salary_min?: number;
  salary_max?: number;
  open_to_sponsorship?: boolean;
  role_preferences?: string[];
  job_types?: string[];
  industries?: string[];
  languages?: string[];
  certifications?: string[];
  education_level?: string;
  availability_date?: string;
  preferred_company_size?: string;
  timezone?: string;
  travel_willingness_percent?: number;
  linkedin_url?: string;
  github_url?: string;
  portfolio_url?: string;
}

interface VoiceProfileFillerProps {
  onDataCollected: (data: ProfileData) => void;
  currentProfile?: ProfileData;
}

const VoiceProfileFiller: React.FC<VoiceProfileFillerProps> = ({ 
  onDataCollected, 
  currentProfile = {} 
}) => {
  const { toast } = useToast();
  const [isConnecting, setIsConnecting] = useState(false);
  const [agentId, setAgentId] = useState<string | null>(null);

  // Get available profile fields for the agent
  const getAvailableFields = () => {
    return {
      personal: ['full_name', 'email', 'bio'],
      experience: ['skills', 'experience_level', 'years_experience', 'education_level'],
      location: ['preferred_location', 'preferred_locations', 'willing_to_relocate', 'timezone'],
      work: ['work_preference', 'work_authorization', 'visa_status', 'role_preferences', 'job_types'],
      compensation: ['salary_min', 'salary_max', 'open_to_sponsorship', 'travel_willingness_percent'],
      preferences: ['industries', 'languages', 'certifications', 'preferred_company_size'],
      availability: ['availability_date'],
      links: ['linkedin_url', 'github_url', 'portfolio_url']
    };
  };

  const conversation = useConversation({
    clientTools: {
      collectProfileData: (parameters: { profileData: ProfileData }) => {
        console.log('Received profile data from voice agent:', parameters.profileData);
        
        // Process and validate the data
        const processedData: ProfileData = {};
        
        // Handle string fields
        if (parameters.profileData.full_name) processedData.full_name = parameters.profileData.full_name;
        if (parameters.profileData.email) processedData.email = parameters.profileData.email;
        if (parameters.profileData.bio) processedData.bio = parameters.profileData.bio;
        if (parameters.profileData.experience_level) processedData.experience_level = parameters.profileData.experience_level;
        if (parameters.profileData.preferred_location) processedData.preferred_location = parameters.profileData.preferred_location;
        if (parameters.profileData.work_preference) processedData.work_preference = parameters.profileData.work_preference;
        if (parameters.profileData.work_authorization) processedData.work_authorization = parameters.profileData.work_authorization;
        if (parameters.profileData.visa_status) processedData.visa_status = parameters.profileData.visa_status;
        if (parameters.profileData.education_level) processedData.education_level = parameters.profileData.education_level;
        if (parameters.profileData.preferred_company_size) processedData.preferred_company_size = parameters.profileData.preferred_company_size;
        if (parameters.profileData.timezone) processedData.timezone = parameters.profileData.timezone;
        if (parameters.profileData.availability_date) processedData.availability_date = parameters.profileData.availability_date;
        if (parameters.profileData.linkedin_url) processedData.linkedin_url = parameters.profileData.linkedin_url;
        if (parameters.profileData.github_url) processedData.github_url = parameters.profileData.github_url;
        if (parameters.profileData.portfolio_url) processedData.portfolio_url = parameters.profileData.portfolio_url;

        // Handle number fields
        if (parameters.profileData.years_experience && !isNaN(Number(parameters.profileData.years_experience))) {
          processedData.years_experience = Number(parameters.profileData.years_experience);
        }
        if (parameters.profileData.salary_min && !isNaN(Number(parameters.profileData.salary_min))) {
          processedData.salary_min = Number(parameters.profileData.salary_min);
        }
        if (parameters.profileData.salary_max && !isNaN(Number(parameters.profileData.salary_max))) {
          processedData.salary_max = Number(parameters.profileData.salary_max);
        }
        if (parameters.profileData.travel_willingness_percent && !isNaN(Number(parameters.profileData.travel_willingness_percent))) {
          processedData.travel_willingness_percent = Number(parameters.profileData.travel_willingness_percent);
        }

        // Handle boolean fields
        if (typeof parameters.profileData.willing_to_relocate === 'boolean') {
          processedData.willing_to_relocate = parameters.profileData.willing_to_relocate;
        }
        if (typeof parameters.profileData.open_to_sponsorship === 'boolean') {
          processedData.open_to_sponsorship = parameters.profileData.open_to_sponsorship;
        }

        // Handle array fields
        if (Array.isArray(parameters.profileData.skills)) {
          processedData.skills = parameters.profileData.skills.filter(s => s && s.trim());
        }
        if (Array.isArray(parameters.profileData.preferred_locations)) {
          processedData.preferred_locations = parameters.profileData.preferred_locations.filter(s => s && s.trim());
        }
        if (Array.isArray(parameters.profileData.role_preferences)) {
          processedData.role_preferences = parameters.profileData.role_preferences.filter(s => s && s.trim());
        }
        if (Array.isArray(parameters.profileData.job_types)) {
          processedData.job_types = parameters.profileData.job_types.filter(s => s && s.trim());
        }
        if (Array.isArray(parameters.profileData.industries)) {
          processedData.industries = parameters.profileData.industries.filter(s => s && s.trim());
        }
        if (Array.isArray(parameters.profileData.languages)) {
          processedData.languages = parameters.profileData.languages.filter(s => s && s.trim());
        }
        if (Array.isArray(parameters.profileData.certifications)) {
          processedData.certifications = parameters.profileData.certifications.filter(s => s && s.trim());
        }

        // Send data to parent component to fill the form
        onDataCollected(processedData);
        
        toast({
          title: "Profile Data Collected",
          description: "Your profile information has been automatically filled from the voice conversation.",
        });

        return "Profile data successfully collected and form has been updated.";
      }
    },
    onConnect: () => {
      console.log('Connected to ElevenLabs voice agent');
      toast({
        title: "Voice Agent Connected",
        description: "You can now speak to fill your profile information.",
      });
    },
    onDisconnect: () => {
      console.log('Disconnected from voice agent');
      setIsConnecting(false);
    },
    onError: (error) => {
      console.error('Voice agent error:', error);
      toast({
        title: "Voice Agent Error",
        description: "There was an error with the voice agent. Please try again.",
        variant: "destructive",
      });
      setIsConnecting(false);
    },
    overrides: {
      agent: {
        prompt: {
          prompt: `You are a professional career counselor AI assistant helping users fill out their job profile. 

AVAILABLE PROFILE FIELDS TO COLLECT:
- Personal: full_name, email, bio
- Experience: skills (array), experience_level (entry/mid/senior/principal), years_experience (number), education_level  
- Location: preferred_location, preferred_locations (array), willing_to_relocate (boolean), timezone
- Work: work_preference (remote/hybrid/onsite), work_authorization, visa_status, role_preferences (array), job_types (array)
- Compensation: salary_min (number), salary_max (number), open_to_sponsorship (boolean), travel_willingness_percent (0-100)
- Preferences: industries (array), languages (array), certifications (array), preferred_company_size
- Availability: availability_date (YYYY-MM-DD format)
- Links: linkedin_url, github_url, portfolio_url

CURRENT PROFILE DATA: ${JSON.stringify(currentProfile, null, 2)}

INSTRUCTIONS:
1. Greet the user warmly and explain you'll help fill their job profile through conversation
2. Ask questions systematically to collect missing or incomplete information
3. For arrays like skills, ask follow-up questions to get comprehensive lists
4. Confirm details when collecting important information like salary ranges
5. When you have collected sufficient new information, call the collectProfileData function with the gathered data
6. Keep the conversation natural and engaging
7. Ask one question at a time to avoid overwhelming the user
8. Be encouraging and positive throughout the interaction

Start by asking what aspect of their profile they'd like to update or if they want a comprehensive profile review.`
        },
        firstMessage: "Hello! I'm here to help you complete your professional profile through our conversation. I can collect information about your experience, skills, location preferences, salary expectations, and more. What would you like to update in your profile today, or would you prefer a complete profile review where I ask about everything?",
      },
    },
  });

  const startVoiceSession = async () => {
    setIsConnecting(true);
    
    try {
      // Get signed URL for agent, passing current profile
      const { data, error } = await supabase.functions.invoke('get-elevenlabs-agent-url', {
        body: { currentProfile }
      });
      
      if (error) {
        throw new Error('Failed to get voice agent URL');
      }

      // Check if we got a fallback TTS response instead of a conversation URL
      if (data?.fallback && data?.audio_content) {
        // Play the welcome audio
        const audio = new Audio(`data:audio/mp3;base64,${data.audio_content}`);
        await audio.play();
        
        toast({
          title: "Voice Assistant",
          description: data.message || "Welcome! Please use the form below to update your profile.",
        });
        
        setIsConnecting(false);
        return;
      }

      if (!data?.signed_url && !data?.agent_id) {
        throw new Error('No signed URL or agent ID received');
      }

      // Request microphone permission
      await navigator.mediaDevices.getUserMedia({ audio: true });

      // Start conversation with either signed URL or agent ID
      if (data.signed_url) {
        // If we have a signed URL, we need to extract the agent ID from it
        // For now, let's try with a default agent approach
        await conversation.startSession({ 
          agentId: data.agent_id || 'profile-assistant'
        });
      } else {
        await conversation.startSession({ 
          agentId: data.agent_id
        });
      }
      
    } catch (error) {
      console.error('Failed to start voice session:', error);
      toast({
        title: "Connection Failed",
        description: error instanceof Error ? error.message : "Failed to connect to voice agent",
        variant: "destructive",
      });
      setIsConnecting(false);
    }
  };

  const endVoiceSession = async () => {
    try {
      await conversation.endSession();
    } catch (error) {
      console.error('Error ending session:', error);
    }
    setIsConnecting(false);
  };

  const isConnected = conversation.status === 'connected';

  return (
    <div className="flex items-center gap-3">
      {!isConnected ? (
        <Button
          onClick={startVoiceSession}
          disabled={isConnecting}
          variant="outline"
          size="sm"
          className="bg-gradient-to-r from-primary to-primary-glow text-white border-primary/20 hover:from-primary-glow hover:to-primary"
        >
          {isConnecting ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Connecting...
            </>
          ) : (
            <>
              <Mic className="h-4 w-4 mr-2" />
              Fill Profile with Voice
            </>
          )}
        </Button>
      ) : (
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1 bg-green-100 dark:bg-green-900/20 rounded-full">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-sm text-green-700 dark:text-green-400">Voice Active</span>
            {conversation.isSpeaking && (
              <span className="text-xs text-green-600 dark:text-green-300">AI Speaking...</span>
            )}
          </div>
          <Button
            onClick={endVoiceSession}
            variant="outline"
            size="sm"
            className="text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20"
          >
            <MicOff className="h-4 w-4 mr-2" />
            End Session
          </Button>
        </div>
      )}
    </div>
  );
};

export default VoiceProfileFiller;