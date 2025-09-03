import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

serve(async (req) => {
  const { headers, url } = req;
  const upgradeHeader = headers.get("upgrade") || "";

  if (upgradeHeader.toLowerCase() !== "websocket") {
    return new Response("Expected WebSocket connection", { status: 400 });
  }

  // Extract jobId from URL parameters
  const urlObj = new URL(url);
  const jobId = urlObj.searchParams.get('jobId');

  if (!jobId) {
    return new Response("Job ID is required", { status: 400 });
  }

  const ELEVENLABS_API_KEY = Deno.env.get('ELEVENLABS_API_KEY');
  const ELEVENLABS_AGENT_ID = Deno.env.get('ELEVENLABS_AGENT_ID');

  if (!ELEVENLABS_API_KEY || !ELEVENLABS_AGENT_ID) {
    return new Response("ElevenLabs configuration missing", { status: 500 });
  }

  console.log('Starting WebSocket relay for job:', jobId);

  // Fetch job details for context
  let jobContext = '';
  let jobTitle = 'Position';
  let companyName = '';

  try {
    const { data: jobData, error: jobError } = await supabase
      .from('jobs')
      .select('*')
      .eq('id', jobId)
      .single();

    if (!jobError && jobData) {
      jobTitle = jobData.title;
      companyName = jobData.company;
      
      jobContext = `
Job Title: ${jobData.title}
Company: ${jobData.company}
Location: ${jobData.location}
Job Type: ${jobData.job_type}

Job Description: ${jobData.description}

Requirements: ${jobData.requirements?.join(', ') || 'Not specified'}
Benefits: ${jobData.benefits?.join(', ') || 'Not specified'}
Salary Range: ${jobData.salary_range || 'Not specified'}

You are conducting a professional interview for this specific position. Focus your questions on the candidate's relevant experience, skills, and fit for this role. Be conversational but thorough. Start by introducing yourself and the position.`;

      console.log('Job context prepared for agent');
    }
  } catch (error) {
    console.error('Error fetching job data:', error);
  }

  // Get signed URL for ElevenLabs
  let signedUrl: string;
  try {
    const signedUrlResponse = await fetch(
      `https://api.elevenlabs.io/v1/convai/conversation/get_signed_url?agent_id=${ELEVENLABS_AGENT_ID}`,
      {
        method: 'GET',
        headers: {
          'xi-api-key': ELEVENLABS_API_KEY,
        },
      }
    );

    if (!signedUrlResponse.ok) {
      const errorText = await signedUrlResponse.text();
      console.error('ElevenLabs signed URL error:', errorText);
      return new Response("Failed to get ElevenLabs signed URL", { status: 500 });
    }

    const signedUrlData = await signedUrlResponse.json();
    signedUrl = signedUrlData.signed_url;
    console.log('ElevenLabs signed URL obtained');
  } catch (error) {
    console.error('Error getting signed URL:', error);
    return new Response("Failed to connect to ElevenLabs", { status: 500 });
  }

  // Upgrade to WebSocket
  const { socket: clientSocket, response } = Deno.upgradeWebSocket(req);
  
  // Connect to ElevenLabs
  let elevenLabsSocket: WebSocket;
  let conversationInitialized = false;

  try {
    elevenLabsSocket = new WebSocket(signedUrl);
    console.log('Connecting to ElevenLabs WebSocket...');

    elevenLabsSocket.onopen = () => {
      console.log('Connected to ElevenLabs WebSocket');
      
      // Send initial context message if we have job details
      if (jobContext) {
        console.log('Sending job context to ElevenLabs agent');
        elevenLabsSocket.send(JSON.stringify({
          user_message: `Please conduct an interview for this position: ${jobContext}`
        }));
      }
    };

    elevenLabsSocket.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        console.log('Message from ElevenLabs:', message.type || 'unknown type');
        
        // Handle conversation initialization
        if (message.type === 'conversation_initiation_metadata') {
          conversationInitialized = true;
          console.log('Conversation initialized with ID:', message.conversation_id);
        }
        
        // Forward all messages to client
        if (clientSocket.readyState === WebSocket.OPEN) {
          clientSocket.send(event.data);
        }
      } catch (error) {
        console.error('Error processing ElevenLabs message:', error);
      }
    };

    elevenLabsSocket.onerror = (error) => {
      console.error('ElevenLabs WebSocket error:', error);
      if (clientSocket.readyState === WebSocket.OPEN) {
        clientSocket.send(JSON.stringify({
          type: 'error',
          message: 'ElevenLabs connection error'
        }));
      }
    };

    elevenLabsSocket.onclose = (event) => {
      console.log('ElevenLabs WebSocket closed:', event.code, event.reason);
      if (clientSocket.readyState === WebSocket.OPEN) {
        clientSocket.close();
      }
    };

  } catch (error) {
    console.error('Error connecting to ElevenLabs:', error);
    return new Response("Failed to establish ElevenLabs connection", { status: 500 });
  }

  // Handle client messages
  clientSocket.onopen = () => {
    console.log('Client WebSocket connected');
    // Send connection confirmation with job details
    clientSocket.send(JSON.stringify({
      type: 'connection_established',
      job_title: jobTitle,
      company_name: companyName
    }));
  };

  clientSocket.onmessage = (event) => {
    try {
      const message = JSON.parse(event.data);
      console.log('Message from client:', message.type || 'user message');
      
      // Forward client messages to ElevenLabs
      if (elevenLabsSocket.readyState === WebSocket.OPEN) {
        elevenLabsSocket.send(event.data);
      } else {
        console.error('ElevenLabs socket not ready, state:', elevenLabsSocket.readyState);
      }
    } catch (error) {
      console.error('Error processing client message:', error);
    }
  };

  clientSocket.onerror = (error) => {
    console.error('Client WebSocket error:', error);
  };

  clientSocket.onclose = () => {
    console.log('Client WebSocket closed');
    if (elevenLabsSocket.readyState === WebSocket.OPEN) {
      elevenLabsSocket.close();
    }
  };

  return response;
});