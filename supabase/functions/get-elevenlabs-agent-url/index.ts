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

    const { currentProfile } = await req.json();

    // Create a simple agent ID - in production this would be a pre-configured agent
    // For now, we'll use the correct ElevenLabs API to get a signed URL for conversation
    
    // Use the correct ElevenLabs endpoint for getting signed URLs
    const agentId = "profile-assistant"; // This should be configured in ElevenLabs dashboard
    
    try {
      // Try to get signed URL for conversation
      const signedUrlResponse = await fetch(
        `https://api.elevenlabs.io/v1/convai/conversation/get_signed_url?agent_id=${agentId}`,
        {
          method: 'GET',
          headers: {
            'xi-api-key': ELEVENLABS_API_KEY,
          },
        }
      );

      if (signedUrlResponse.ok) {
        const signedUrlData = await signedUrlResponse.json();
        console.log('Got signed URL data:', signedUrlData);

        return new Response(
          JSON.stringify({ 
            signed_url: signedUrlData.signed_url,
            agent_id: agentId
          }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
    } catch (conversationError) {
      console.log('Conversation API failed, falling back to TTS:', conversationError);
    }

    // Fallback: Use text-to-speech for a simple interaction
    const welcomeMessage = `Hi! I'm here to help you complete your professional profile. I can see you have some information already filled in${currentProfile?.full_name ? ` for ${currentProfile.full_name}` : ''}. Let's work together to add more details that will help you stand out to employers. What would you like to update first?`;
    
    const ttsResponse = await fetch('https://api.elevenlabs.io/v1/text-to-speech/9BWtsMINqrJLrRacOk9x', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': ELEVENLABS_API_KEY,
      },
      body: JSON.stringify({
        text: welcomeMessage,
        model_id: "eleven_turbo_v2_5",
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
          style: 0.0,
          use_speaker_boost: true
        }
      }),
    });

    if (!ttsResponse.ok) {
      const errorText = await ttsResponse.text();
      console.error('Failed to generate TTS:', errorText);
      throw new Error(`TTS API failed: ${ttsResponse.status}`);
    }

    const audioBuffer = await ttsResponse.arrayBuffer();
    const base64Audio = btoa(String.fromCharCode(...new Uint8Array(audioBuffer)));
    
    return new Response(
      JSON.stringify({ 
        audio_content: base64Audio,
        message: welcomeMessage,
        fallback: true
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