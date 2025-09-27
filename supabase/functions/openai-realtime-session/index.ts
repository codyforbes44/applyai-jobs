import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import "https://deno.land/x/xhr@0.1.0/mod.ts";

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
    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
    if (!OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not set');
    }

    const { currentProfile } = await req.json();
    
    console.log('Creating OpenAI Realtime session for profile:', currentProfile?.id);

    // Create instructions based on current profile
    const instructions = `You are a helpful AI assistant that helps users fill out their professional profile information through natural conversation.

CURRENT PROFILE DATA:
${JSON.stringify(currentProfile, null, 2)}

Your job is to:
1. Have a natural conversation with the user about their professional background
2. Ask clarifying questions to gather missing or incomplete profile information
3. When you collect new information, IMMEDIATELY call the updateProfile function to save it
4. Focus on one topic at a time - don't overwhelm the user
5. Be encouraging and make the process feel easy and natural

IMPORTANT RULES:
- ALWAYS call the updateProfile function when the user provides new information
- Only update fields that the user has actually provided information about
- Convert user responses into appropriate data types (arrays for skills, numbers for experience, etc.)
- Always explain what you're updating when you call the updateProfile function
- If a field is already filled, ask if they want to update it rather than overwriting

Start the conversation by greeting the user and asking what they'd like to work on in their profile.`;

    // Request an ephemeral token from OpenAI
    const response = await fetch("https://api.openai.com/v1/realtime/sessions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-realtime-preview-2024-12-17",
        voice: "alloy",
        instructions: instructions,
        modalities: ["text", "audio"],
        input_audio_format: "pcm16",
        output_audio_format: "pcm16",
        input_audio_transcription: {
          model: "whisper-1"
        },
        turn_detection: {
          type: "server_vad",
          threshold: 0.5,
          prefix_padding_ms: 300,
          silence_duration_ms: 1000
        },
        tools: [
          {
            type: "function",
            name: "updateProfile",
            description: "Update the user's profile with new information collected during the conversation. Call this function immediately when the user provides profile information.",
            parameters: {
              type: "object",
              properties: {
                profileData: {
                  type: "object",
                  description: "Profile data to update with field names as keys and values as the user provided them",
                  properties: {
                    bio: { type: "string", description: "User's professional bio" },
                    skills: { type: "array", items: { type: "string" }, description: "Array of skills" },
                    experience_level: { type: "string", description: "Experience level" },
                    preferred_location: { type: "string", description: "Preferred work location" },
                    desired_salary_range: { type: "string", description: "Desired salary range" },
                    years_experience: { type: "number", description: "Years of experience" },
                    role_preferences: { type: "array", items: { type: "string" }, description: "Array of preferred roles" },
                    work_preference: { type: "string", description: "Remote, hybrid, or on-site preference" },
                    education_level: { type: "string", description: "Education level" },
                    industries: { type: "array", items: { type: "string" }, description: "Industry preferences" },
                    languages: { type: "array", items: { type: "string" }, description: "Programming languages or spoken languages" },
                    certifications: { type: "array", items: { type: "string" }, description: "Professional certifications" }
                  }
                },
                explanation: {
                  type: "string", 
                  description: "Brief explanation of what was updated"
                }
              },
              required: ["profileData", "explanation"]
            }
          }
        ],
        tool_choice: "auto",
        temperature: 0.8
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('OpenAI API error:', errorData);
      throw new Error(`OpenAI API error: ${response.status} ${errorData}`);
    }

    const data = await response.json();
    console.log("OpenAI Realtime session created:", data.id);

    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error("Error creating OpenAI Realtime session:", error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error occurred',
      details: 'Failed to create OpenAI Realtime session'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});