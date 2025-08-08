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

    // Create agent configuration
    const agentConfig = {
      "name": "Profile Assistant",
      "description": "AI assistant for collecting professional profile information",
      "llm": {
        "model": "gpt-4o-mini",
        "system_prompt": "You are a professional career counselor AI assistant helping users fill out their job profile through voice conversation. Be natural, engaging, and systematic in collecting information. Always confirm important details and call the collectProfileData function when you have gathered sufficient information.",
        "temperature": 0.7,
        "max_tokens": 1000
      },
      "tts": {
        "model": "eleven_turbo_v2_5",
        "voice_id": "9BWtsMINqrJLrRacOk9x",
        "stability": 0.5,
        "similarity_boost": 0.75,
        "style": 0.0,
        "use_speaker_boost": true
      },
      "conversation": {
        "max_duration": 300,
        "idle_timeout": 30,
        "turn_detection": {
          "type": "voice_activity"
        }
      },
      "tools": [
        {
          "type": "function",
          "name": "collectProfileData",
          "description": "Collect and store profile data from the user conversation",
          "parameters": {
            "type": "object",
            "properties": {
              "profileData": {
                "type": "object",
                "properties": {
                  "full_name": { "type": "string" },
                  "email": { "type": "string" },
                  "bio": { "type": "string" },
                  "skills": { "type": "array", "items": { "type": "string" } },
                  "experience_level": { "type": "string", "enum": ["entry", "mid", "senior", "principal"] },
                  "years_experience": { "type": "number" },
                  "preferred_location": { "type": "string" },
                  "preferred_locations": { "type": "array", "items": { "type": "string" } },
                  "willing_to_relocate": { "type": "boolean" },
                  "work_preference": { "type": "string", "enum": ["remote", "hybrid", "onsite"] },
                  "work_authorization": { "type": "string" },
                  "visa_status": { "type": "string" },
                  "salary_min": { "type": "number" },
                  "salary_max": { "type": "number" },
                  "open_to_sponsorship": { "type": "boolean" },
                  "role_preferences": { "type": "array", "items": { "type": "string" } },
                  "job_types": { "type": "array", "items": { "type": "string" } },
                  "industries": { "type": "array", "items": { "type": "string" } },
                  "languages": { "type": "array", "items": { "type": "string" } },
                  "certifications": { "type": "array", "items": { "type": "string" } },
                  "education_level": { "type": "string" },
                  "availability_date": { "type": "string" },
                  "preferred_company_size": { "type": "string" },
                  "timezone": { "type": "string" },
                  "travel_willingness_percent": { "type": "number" },
                  "linkedin_url": { "type": "string" },
                  "github_url": { "type": "string" },
                  "portfolio_url": { "type": "string" }
                }
              }
            },
            "required": ["profileData"]
          }
        }
      ]
    };

    // Create the agent
    const createAgentResponse = await fetch('https://api.elevenlabs.io/v1/convai/agents', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': ELEVENLABS_API_KEY,
      },
      body: JSON.stringify(agentConfig),
    });

    if (!createAgentResponse.ok) {
      const errorText = await createAgentResponse.text();
      console.error('Failed to create agent:', errorText);
      throw new Error(`Failed to create agent: ${createAgentResponse.status}`);
    }

    const agent = await createAgentResponse.json();
    console.log('Created agent:', agent);

    // Get signed URL for the agent
    const signedUrlResponse = await fetch(
      `https://api.elevenlabs.io/v1/convai/conversation/get_signed_url?agent_id=${agent.agent_id}`,
      {
        method: 'GET',
        headers: {
          'xi-api-key': ELEVENLABS_API_KEY,
        },
      }
    );

    if (!signedUrlResponse.ok) {
      const errorText = await signedUrlResponse.text();
      console.error('Failed to get signed URL:', errorText);
      throw new Error(`Failed to get signed URL: ${signedUrlResponse.status}`);
    }

    const signedUrlData = await signedUrlResponse.json();
    console.log('Got signed URL data:', signedUrlData);

    return new Response(
      JSON.stringify({ 
        signed_url: signedUrlData.signed_url,
        agent_id: agent.agent_id 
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