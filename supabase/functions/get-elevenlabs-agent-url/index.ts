import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const ELEVENLABS_API_KEY = Deno.env.get('ELEVENLABS_API_KEY');
    
    if (!ELEVENLABS_API_KEY) {
      throw new Error('ELEVENLABS_API_KEY is not set');
    }

    // Parse request body safely
    let currentProfile = null;
    try {
      const body = await req.text();
      if (body) {
        const parsed = JSON.parse(body);
        currentProfile = parsed.currentProfile;
      }
    } catch (parseError) {
      console.log('No valid JSON body provided, using default profile');
    }

    // First, let's try to get available agents from ElevenLabs
    console.log('Fetching available agents from ElevenLabs...');
    
    try {
      const agentsResponse = await fetch('https://api.elevenlabs.io/v1/convai/agents', {
        method: 'GET',
        headers: {
          'xi-api-key': ELEVENLABS_API_KEY,
          'Content-Type': 'application/json',
        },
      });

      if (agentsResponse.ok) {
        const agentsData = await agentsResponse.json();
        console.log('Available agents:', agentsData);
        
        // Use the first available agent if any exist
        if (agentsData.agents && agentsData.agents.length > 0) {
          const agentId = agentsData.agents[0].agent_id;
          console.log('Using existing agent:', agentId);
          
          return new Response(
            JSON.stringify({ 
              agent_id: agentId,
              success: true,
              message: 'Using existing agent'
            }),
            {
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            }
          );
        }
      }
    } catch (fetchError) {
      console.log('Error fetching agents:', fetchError);
    }

    // If no agents available, return a fallback message
    console.log('No agents available, user needs to create one');
    
    return new Response(
      JSON.stringify({ 
        error: 'No conversational AI agents found',
        message: 'Please create a conversational AI agent at https://elevenlabs.io/app/conversational-ai',
        success: false
      }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error in get-elevenlabs-agent-url function:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message,
        details: 'Failed to create ElevenLabs agent or get signed URL'
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});