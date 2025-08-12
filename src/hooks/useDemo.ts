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
      console.log('✅ Connected to ElevenLabs Demo');
      toast({
        title: "Demo Started",
        description: "You're now connected to our AI interviewer. Try asking about the Product Manager role!",
      });
    },
    onDisconnect: (reason) => {
      console.log('📞 Disconnected from ElevenLabs Demo. Reason:', reason);
      setActiveDemo(null);
      setDemoMessages([]);
      
      // Add better error handling for disconnections
      if (reason && typeof reason === 'object') {
        const reasonString = (reason as any).reason || '';
        if (reasonString.includes('network') || reasonString.includes('timeout')) {
          toast({
            title: "Connection Lost",
            description: "Network connection was lost. Please check your internet and try again.",
            variant: "destructive"
          });
        }
      }
    },
    onMessage: (message) => {
      console.log('📝 Demo message received:', JSON.stringify(message, null, 2));
      
      // Handle different message formats from ElevenLabs
      const messageObj = message as any;
      
      // Handle user messages
      if (messageObj.source === 'user' || messageObj.type === 'user' || messageObj.role === 'user') {
        const content = messageObj.message || messageObj.text || messageObj.content || messageObj.transcript || '';
        if (content) {
          setDemoMessages(prev => [...prev, {
            type: 'user',
            content,
            timestamp: Date.now()
          }]);
        }
      }
      // Handle AI messages  
      else if (messageObj.source === 'ai' || messageObj.type === 'ai' || messageObj.role === 'assistant' || messageObj.source === 'agent') {
        const content = messageObj.message || messageObj.text || messageObj.content || messageObj.transcript || '';
        if (content) {
          setDemoMessages(prev => [...prev, {
            type: 'assistant',
            content,
            timestamp: Date.now()
          }]);
        }
      }
    },
    onError: (error) => {
      console.error('Demo conversation error:', error);
      
      // Handle specific ElevenLabs errors
      const errorMessage = (typeof error === 'string' ? error : (error as any)?.message || String(error) || '');
      
      if (errorMessage.includes('429') || errorMessage.includes('system_busy') || errorMessage.includes('heavy traffic')) {
        toast({
          title: "Service Temporarily Busy",
          description: "ElevenLabs is experiencing high traffic. Please wait a moment and try again.",
          variant: "destructive"
        });
      } else if (errorMessage.includes('quota') || errorMessage.includes('limit')) {
        toast({
          title: "Usage Limit Reached",
          description: "The demo service has reached its usage limit. Please try again later.",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Demo Error",
          description: "Connection error occurred. Please try again in a few moments.",
          variant: "destructive"
        });
      }
      
      // Auto-retry after delay for 429 errors
      if (errorMessage.includes('429') || errorMessage.includes('system_busy')) {
        setTimeout(() => {
          console.log('Auto-retrying demo after 429 error...');
          if (activeDemo) {
            endDemo();
            setTimeout(() => startDemo(), 2000);
          }
        }, 5000);
      }
    }
  });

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
      
      // Get signed URL for demo with enhanced error handling and retry logic
      let urlData;
      let retryCount = 0;
      const maxRetries = 3;
      
      while (retryCount < maxRetries) {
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
          break; // Success, exit retry loop
          
        } catch (apiError: any) {
          retryCount++;
          console.error(`API call failed (attempt ${retryCount}/${maxRetries}):`, apiError);
          
          const errorMessage = apiError?.message || apiError?.toString() || '';
          
          // Check if it's a 429 or system busy error
          if (errorMessage.includes('429') || errorMessage.includes('system_busy') || errorMessage.includes('heavy traffic')) {
            if (retryCount < maxRetries) {
              const delay = Math.pow(2, retryCount) * 2000; // Exponential backoff: 2s, 4s, 8s
              toast({
                title: "Service Busy - Retrying",
                description: `ElevenLabs is busy. Retrying in ${delay/1000} seconds... (${retryCount}/${maxRetries})`,
              });
              await new Promise(resolve => setTimeout(resolve, delay));
              continue;
            }
          }
          
          // If we've exhausted retries or it's not a retryable error
          if (retryCount >= maxRetries) {
            if (errorMessage.includes('429') || errorMessage.includes('system_busy')) {
              toast({
                title: "Service Overloaded",
                description: "ElevenLabs is experiencing heavy traffic. Please try again later or upgrade your subscription for priority access.",
                variant: "destructive"
              });
            } else {
              toast({
                title: "Demo Service Error",
                description: "Our demo service is temporarily unavailable. Please try again in a few moments.",
                variant: "destructive"
              });
            }
            return;
          }
        }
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
        // Use signed URL by extracting agent ID
        const url = new URL(urlData.signed_url);
        const agentId = url.searchParams.get('agent_id') || "agent_3001k1v7zbqdf80txwzf51e209rm";
        
        const conversationId = await conversation.startSession({
          agentId: agentId,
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