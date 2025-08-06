import { useState, useEffect } from "react";
import { useConversation } from "@11labs/react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

export const useDemo = () => {
  const [activeDemo, setActiveDemo] = useState<string | null>(null);
  const [demoJobData, setDemoJobData] = useState<any>(null);
  const [demoMessages, setDemoMessages] = useState<any[]>([]);
  const { toast } = useToast();

  const conversation = useConversation({
    onConnect: () => {
      console.log('Connected to ElevenLabs Demo');
      toast({
        title: "Demo Started",
        description: "You're now connected to our AI interviewer. Try asking about the Product Manager role!",
      });
    },
    onDisconnect: () => {
      console.log('Disconnected from ElevenLabs Demo');
      setActiveDemo(null);
      setDemoMessages([]);
    },
    onMessage: (message) => {
      console.log('Demo message received:', message);
      if (message.source === 'ai' && message.message) {
        setDemoMessages(prev => [...prev, {
          type: 'assistant',
          content: message.message,
          timestamp: Date.now()
        }]);
      } else if (message.source === 'user' && message.message) {
        setDemoMessages(prev => [...prev, {
          type: 'user',
          content: message.message,
          timestamp: Date.now()
        }]);
      }
    },
    onError: (error) => {
      console.error('Demo conversation error:', error);
      toast({
        title: "Demo Error",
        description: "Connection error occurred. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Function to trigger ElevenLabs outbound call for demo
  const triggerOutboundCall = async (phoneNumber: string, agentId: string, demoJobData: any) => {
    try {
      console.log(`🔄 Triggering demo outbound call to ${phoneNumber} with agent ${agentId}`);
      
      const { data, error } = await supabase.functions.invoke('elevenlabs-outbound-call', {
        body: {
          phoneNumber,
          agentId,
          jobData: {
            title: demoJobData.title,
            company: demoJobData.company,
            description: demoJobData.description
          },
          isDemo: true
        }
      });

      if (error) {
        console.error('Demo outbound call error:', error);
        toast({
          title: "Demo Call Setup",
          description: "Demo interview started. Phone call functionality being configured.",
        });
      } else {
        console.log('Demo outbound call initiated:', data);
        toast({
          title: "Demo Call Initiated",
          description: `Calling ${phoneNumber} for demo interview session.`,
        });
      }
    } catch (error) {
      console.error('Error triggering demo outbound call:', error);
      toast({
        title: "Demo Active",
        description: "Demo interview session is live with voice interface.",
      });
    }
  };

  // Load Product Manager job for demo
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

  const startDemo = async () => {
    if (!demoJobData) {
      toast({
        title: "Demo Not Available",
        description: "Product Manager job data not found. Please try again later.",
        variant: "destructive"
      });
      return;
    }

    try {
      // Request microphone permission with enhanced error handling
      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (micError) {
        console.error('Microphone access denied:', micError);
        toast({
          title: "Microphone Access Required",
          description: "Please allow microphone access to start the demo. Check your browser settings and try again.",
          variant: "destructive"
        });
        return;
      }
      
      // Get signed URL for demo with enhanced error handling
      let urlData;
      try {
        const { data, error: urlError } = await supabase.functions.invoke('elevenlabs-interview', {
          body: { 
            jobId: demoJobData.id,
            isDemo: true 
          }
        });

        if (urlError) {
          throw new Error(urlError.message || 'Failed to get demo interview URL');
        }

        if (!data?.signed_url) {
          throw new Error('No signed URL received from server');
        }

        urlData = data;
      } catch (apiError) {
        console.error('API call failed:', apiError);
        toast({
          title: "Demo Service Error",
          description: "Our demo service is temporarily unavailable. Please try again in a few moments.",
          variant: "destructive"
        });
        return;
      }

      console.log('Starting demo with job context:', urlData.job_context);
      
      // Create demo prompt with Product Manager job details
      const demoPrompt = `You are conducting a DEMO of our AI interviewing system for the Product Manager position at ${demoJobData.company}.

Job Details:
${urlData.job_context}

This is a DEMONSTRATION, so:
1. Keep responses concise and engaging (30-45 seconds max)
2. Highlight key features of our AI interview system
3. Ask 1-2 sample questions about product management experience
4. Explain how our AI provides fair, unbiased evaluation
5. Mention that this demo shows just a glimpse of our full interview process

Start by welcoming them to the demo and briefly explaining what they'll experience.`;

      // Start conversation with enhanced error handling
      try {
        const conversationId = await conversation.startSession({
          agentId: "agent_3001k1v7zbqdf80txwzf51e209rm",
          overrides: {
            agent: {
              prompt: {
                prompt: demoPrompt
              },
              firstMessage: `Welcome to our AI Interview Demo! I'm here to give you a quick preview of how our AI conducts interviews for the ${demoJobData.title} position at ${demoJobData.company}. 

This demo will show you our conversational AI in action - you can ask me about the role, and I'll ask you a sample question to demonstrate our interview process. Ready to experience the future of hiring?`
            }
          }
        });
        
        // Trigger outbound call for demo
        await triggerOutboundCall("+14782427759", "agent_3001k1v7zbqdf80txwzf51e209rm", demoJobData);
        
        setActiveDemo(conversationId);
      } catch (sessionError) {
        console.error('Session start failed:', sessionError);
        toast({
          title: "Connection Failed",
          description: "Could not connect to our AI interviewer. Please check your internet connection and try again.",
          variant: "destructive"
        });
      }
      
    } catch (error) {
      console.error('Unexpected error during demo start:', error);
      toast({
        title: "Demo Error", 
        description: "An unexpected error occurred. Please refresh the page and try again.",
        variant: "destructive"
      });
    }
  };

  const endDemo = async () => {
    await conversation.endSession();
    setActiveDemo(null);
    setDemoMessages([]);
  };

  return {
    activeDemo,
    demoJobData,
    demoMessages,
    conversation,
    startDemo,
    endDemo
  };
};