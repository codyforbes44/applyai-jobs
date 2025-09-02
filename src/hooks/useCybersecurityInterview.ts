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
    toast({
      title: "Voice Interview Unavailable",
      description: "Voice interviews are being updated. Please use the standard interview process.",
      variant: "default"
    });
  };

  const endInterview = async () => {
    setActiveInterview(null);
  };

  return {
    isConnecting,
    activeInterview,
    conversation: {
      status: 'disconnected',
      isSpeaking: false
    },
    startInterview,
    endInterview,
  };
}