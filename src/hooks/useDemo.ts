import { useState, useEffect } from "react";
import { useConversation } from "@11labs/react";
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

  const conversation = useConversation({
    onConnect: () => {
      console.log('✅ Connected to ElevenLabs Demo');
      setActiveDemo(true);
      toast({
        title: "Demo Started",
        description: "You're now connected to our AI interviewer. Try asking about the Product Manager role!",
      });
    },
    onDisconnect: (reason) => {
      console.log('📞 Disconnected from ElevenLabs Demo. Reason:', reason);
      setActiveDemo(false);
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

    try {
      // For text-based ElevenLabs agents, we don't need microphone access
      console.log('Starting text-based ElevenLabs agent - no microphone needed');
      
      
      console.log('Starting demo with specific ElevenLabs agent:', 'agent_2001k2em8dc4e0kbezxmffs7eygt');
      
      
      // Create demo prompt with Product Manager job details
      const demoPrompt = `You are conducting a DEMO of our AI interviewing system for the Product Manager position at ${demoJobData.company}.

Job Details:
- Position: ${demoJobData.title}
- Company: ${demoJobData.company}
- Requirements: ${demoJobData.requirements || 'Product management experience, leadership skills, strategic thinking'}

This is a DEMONSTRATION, so:
1. Keep responses concise and engaging (30-45 seconds max)
2. Highlight key features of our AI interview system
3. Ask 1-2 sample questions about product management experience
4. Explain how our AI provides fair, unbiased evaluation
5. Mention that this demo shows just a glimpse of our full interview process

Start by welcoming them to the demo and briefly explaining what they'll experience.`;

      // Start conversation with specific ElevenLabs agent
      try {
        console.log('Connecting to ElevenLabs agent:', "agent_2001k2em8dc4e0kbezxmffs7eygt");
        
        const conversationId = await conversation.startSession({
          agentId: "agent_2001k2em8dc4e0kbezxmffs7eygt"
        });
        
        console.log('✅ ElevenLabs conversation started with ID:', conversationId);
        
        // Track voice search interaction for anonymous users
        await trackInteraction('voice_search', { 
          jobId: demoJobData.id, 
          jobTitle: demoJobData.title, 
          company: demoJobData.company 
        });
        
        // The agent should send its first message automatically based on its ElevenLabs configuration
        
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
    setActiveDemo(false);
    setDemoMessages([]);
  };

  const sendMessage = async (message: string) => {
    if (!activeDemo) {
      console.warn('Cannot send message: no active demo session');
      return;
    }

    try {
      console.log('Sending text message to ElevenLabs agent:', message);
      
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
      
      // Send message to ElevenLabs text-based agent via our edge function
      console.log('📤 Sending to edge function with payload:', {
        agentId: "agent_2001k2em8dc4e0kbezxmffs7eygt",
        message: message,
        conversationId: activeDemo,
        userId: null,
        anonymousUserId: anonymousUser?.id
      });
      
      const { data, error } = await supabase.functions.invoke('elevenlabs-text-chat', {
        body: {
          agentId: "agent_2001k2em8dc4e0kbezxmffs7eygt",
          message: message,
          conversationId: activeDemo,
          userId: null, // Not authenticated user
          anonymousUserId: anonymousUser?.id // Pass anonymous user ID for tracking
        }
      });

      console.log('📨 Edge function response:', { data, error });

      if (error) {
        console.error('💥 Edge function error details:', error);
        throw new Error(error.message || 'Failed to send message to ElevenLabs');
      }

      console.log('✅ Message sent to ElevenLabs, response:', data);
      
      // Add AI response to messages if we get one
      if (data?.response?.message) {
        setDemoMessages(prev => [...prev, {
          type: 'assistant',
          content: data.response.message,
          timestamp: Date.now()
        }]);
      }
      
    } catch (error) {
      console.error('💥 Error sending message:', error);
      console.error('💥 Error details:', {
        name: error?.name,
        message: error?.message,
        stack: error?.stack
      });
      
      toast({
        title: "Message Error",
        description: `Failed to send message: ${error?.message || 'Unknown error'}. Please check the console for details.`,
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
    conversation,
    startDemo,
    endDemo,
    sendMessage
  };
};
