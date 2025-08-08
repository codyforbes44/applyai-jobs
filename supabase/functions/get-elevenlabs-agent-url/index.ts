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

    // Use the specific agent ID provided by the user
    const agentId = "agent_6601k23gw4xye9vbd6n4gehvskt7";
    
    // For ElevenLabs conversational AI, we don't need to create agents or get signed URLs
    // We just return the agent ID for the conversation to use directly
    console.log('Using ElevenLabs agent ID:', agentId);
    console.log('Current profile context:', currentProfile);

    return new Response(
      JSON.stringify({ 
        agent_id: agentId,
        success: true
      }),
      {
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