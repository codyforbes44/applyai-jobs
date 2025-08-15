import { useState } from 'react';
import { useConversation } from '@11labs/react';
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

  const conversation = useConversation({
    onConnect: () => {
      console.log('Connected to ElevenLabs agent');
      setIsConnecting(false);
      toast({
        title: "Interview Started",
        description: "Connected to AI interviewer. You can now speak!",
      });
    },
    onDisconnect: () => {
      console.log('Disconnected from agent');
      setActiveInterview(null);
      setIsConnecting(false);
      toast({
        title: "Interview Ended",
        description: "Connection closed successfully.",
      });
    },
    onError: (error) => {
      console.error('ElevenLabs error:', error);
      setIsConnecting(false);
      setActiveInterview(null);
      toast({
        title: "Connection Error",
        description: "Failed to connect to the AI interviewer. Please try again.",
        variant: "destructive",
      });
    },
    onMessage: (message) => {
      console.log('Received message:', message);
    },
    overrides: {
      agent: {
        prompt: {
          prompt: "",
        },
        firstMessage: "",
        language: "en",
      },
    },
  });

  const startInterview = async (jobData: JobData) => {
    try {
      setIsConnecting(true);

      // Get signed URL from our edge function with the specific agent ID
      const { data, error } = await supabase.functions.invoke('elevenlabs-interview', {
        body: { 
          jobId: jobData.id,
          agentId: 'agent_3001k1v7zbqdf80txwzf51e209rm'
        }
      });

      if (error) {
        console.error('Error getting signed URL:', error);
        throw new Error('Failed to initialize interview');
      }

      if (!data?.signed_url) {
        throw new Error('No signed URL received');
      }

      // Create job context for the agent
      const jobContext = `
JOB INTERVIEW CONTEXT:
======================

POSITION OVERVIEW:
- Title: ${jobData.title}
- Company: ${jobData.company}
- Location: ${jobData.location}
- Employment Type: ${jobData.job_type}

JOB DESCRIPTION:
${jobData.description}

KEY REQUIREMENTS TO ASSESS:
${jobData.requirements.map(req => `• ${req}`).join('\n')}

INTERVIEW INSTRUCTIONS:
======================
Welcome the candidate to the cybersecurity interview for the ${jobData.title} position at ${jobData.company}.

- Duration: Conduct a professional 15-20 minute interview
- Primary Focus: Evaluate the candidate's cybersecurity knowledge and fit for the specific role
- Secondary Focus: Assess technical skills, experience, and cultural alignment

CYBERSECURITY-SPECIFIC ASSESSMENT AREAS:
1. Technical Knowledge: Security frameworks, threat analysis, incident response
2. Experience: Previous cybersecurity roles, projects, certifications
3. Problem-Solving: How they approach security challenges and threats
4. Communication: Ability to explain technical concepts clearly
5. Continuous Learning: Staying updated with cybersecurity trends

Please conduct a thorough but friendly interview, asking relevant questions based on the job requirements above.
      `;

      // Start the conversation with the signed URL and overrides
      await conversation.startSession({
        signedUrl: data.signed_url,
        overrides: {
          agent: {
            prompt: {
              prompt: jobContext,
            },
            firstMessage: `Welcome to your cybersecurity interview for the ${jobData.title} position at ${jobData.company}! I'm your AI interviewer. Let's begin by having you tell me a bit about your background in cybersecurity and what interests you about this role.`,
            language: "en",
          },
        },
      });
      
      setActiveInterview(jobData.id);

    } catch (error) {
      console.error('Error starting interview:', error);
      setIsConnecting(false);
      toast({
        title: "Interview Failed",
        description: error instanceof Error ? error.message : 'Failed to start interview',
        variant: "destructive",
      });
    }
  };

  const endInterview = async () => {
    try {
      await conversation.endSession();
      setActiveInterview(null);
    } catch (error) {
      console.error('Error ending interview:', error);
      // Still clear the state even if there's an error
      setActiveInterview(null);
    }
  };

  return {
    isConnecting,
    activeInterview,
    conversation,
    startInterview,
    endInterview,
  };
}