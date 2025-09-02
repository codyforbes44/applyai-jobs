import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAnonymousUser } from "@/hooks/useAnonymousUser";

export const useDemo = () => {
  const [activeDemo, setActiveDemo] = useState<boolean>(false);
  const [demoJobData, setDemoJobData] = useState<any>(null);
  const [demoMessages, setDemoMessages] = useState<any[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const { toast } = useToast();
  const { trackInteraction, addJobSearch, inferSkillsFromInteractions, anonymousUser } = useAnonymousUser();

  useEffect(() => {
    const loadDemoJob = async () => {
      try {
        const { data, error } = await supabase
          .from('jobs')
          .select('*')
          .eq('title', 'Product Manager')
          .eq('status', 'active')
          .limit(1)
          .maybeSingle();
        
        if (error) {
          console.error('Error loading demo job:', error);
          return;
        }
        
        setDemoJobData(data);
      } catch (error) {
        console.error('Error loading demo job:', error);
      }
    };

    loadDemoJob();
  }, []);

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const startDemo = async () => {
    if (!demoJobData) {
      toast({
        title: "Demo Not Available",
        description: "Product Manager job data not found. Please try again later.",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Voice Demo Unavailable",
      description: "Voice demo is being updated. Please explore the regular features.",
      variant: "default"
    });
  };

  const endDemo = async () => {
    setActiveDemo(false);
    setDemoMessages([]);
  };

  const sendMessage = async (message: string) => {
    if (!activeDemo) {
      console.warn('Cannot send message: no active demo session');
      return;
    }

    try {
      // Add user message to local state immediately for better UX
      setDemoMessages(prev => [...prev, {
        type: 'user',
        content: message,
        timestamp: Date.now()
      }]);

      // Track text chat interaction and potentially infer skills
      await trackInteraction('text_chat', { 
        message: message,
        jobId: demoJobData?.id,
        messageType: 'user_input'
      });
      
      // Try to extract job search terms and update anonymous profile
      await addJobSearch(message);
      await inferSkillsFromInteractions();
      
    } catch (error) {
      console.error('Error sending message:', error);
      
      toast({
        title: "Message Error",
        description: `Failed to send message: ${error?.message || 'Unknown error'}`,
        variant: "destructive"
      });
    }
  };

  return {
    activeDemo,
    demoJobData,
    demoMessages,
    isMuted,
    toggleMute,
    conversation: {
      status: 'disconnected',
      isSpeaking: false
    },
    startDemo,
    endDemo,
    sendMessage
  };
};