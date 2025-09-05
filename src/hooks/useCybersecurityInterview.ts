import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

interface JobData {
  id: string;
  title: string;
  company: string;
  description: string;
  requirements: string[];
  location: string;
  job_type: string;
}

export function useCybersecurityInterview() {
  const [isConnecting, setIsConnecting] = useState(false);
  const [activeInterview, setActiveInterview] = useState<string | null>(null);
  const { toast } = useToast();

  const startInterview = async (jobData: JobData) => {
    try {
      setIsConnecting(true);
      console.log('🚀 Starting cybersecurity voice interview for:', jobData.title);
      
      // Set active interview
      setActiveInterview(jobData.id);
      
      toast({
        title: "Voice Interview Starting",
        description: `Connecting for ${jobData.title} position...`,
      });
      
      // The actual connection will be handled by ElevenLabsDirectInterview component
    } catch (error) {
      console.error('❌ Error starting cybersecurity interview:', error);
      setIsConnecting(false);
      toast({
        title: "Connection Error",
        description: "Failed to start voice interview. Please try again.",
        variant: "destructive"
      });
    }
  };

  const endInterview = async () => {
    console.log('🏁 Ending cybersecurity interview');
    setIsConnecting(false);
    setActiveInterview(null);
    
    toast({
      title: "Interview Completed",
      description: "Voice interview session has ended.",
    });
  };

  return {
    isConnecting,
    activeInterview,
    conversation: {
      status: activeInterview ? 'connected' : 'disconnected',
      isSpeaking: false // This will be managed by the ElevenLabsDirectInterview component
    },
    startInterview,
    endInterview,
  };
}