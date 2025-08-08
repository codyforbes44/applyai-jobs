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

    const { profileData } = await req.json();

    // Use a default agent ID - this should be configured in ElevenLabs dashboard
    // For now, we'll create a basic conversational agent setup
    const agentId = 'default-profile-agent'; // This would be replaced with actual agent ID from ElevenLabs

    // Instead of creating a new agent every time, we'll get a signed URL for conversation
    // First, let's try to get the signed URL directly with a hardcoded agent approach
    
    // For the initial implementation, we'll use the conversational AI endpoint directly
    const signedUrlResponse = await fetch(
      'https://api.elevenlabs.io/v1/convai/conversation/get_signed_url',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'xi-api-key': ELEVENLABS_API_KEY,
        },
        body: JSON.stringify({
          // Use a simple configuration that works with ElevenLabs
          agent: {
            prompt: {
              prompt: `You are a professional career counselor AI assistant helping users fill out their job profile through voice conversation. 

Current profile data: ${JSON.stringify(profileData || {})}

Your goal is to collect missing information such as:
- Full name, email, bio
- Skills, experience level, years of experience  
- Location preferences, willingness to relocate
- Work preferences (remote/hybrid/onsite)
- Salary expectations
- Role preferences and job types
- Industries of interest
- Languages spoken
- Certifications
- Education level
- Availability date
- LinkedIn/GitHub/Portfolio URLs

Be natural, engaging, and systematic. Ask one or two questions at a time. Always confirm important details. When you have collected sufficient new information, summarize what you learned and end the conversation.`
            },
            first_message: "Hi! I'm here to help you complete your professional profile. I can see some information is already filled in, but I'd love to help you add more details to make your profile more complete. What would you like to start with?",
            language: "en"
          },
          tts: {
            voice_id: "9BWtsMINqrJLrRacOk9x" // Aria voice
          }
        }),
      }
    );

    if (!signedUrlResponse.ok) {
      const errorText = await signedUrlResponse.text();
      console.error('Failed to get signed URL:', errorText);
      
      // If the conversational AI endpoint doesn't work, fall back to text-to-speech
      const fallbackResponse = await fetch('https://api.elevenlabs.io/v1/text-to-speech/9BWtsMINqrJLrRacOk9x', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'xi-api-key': ELEVENLABS_API_KEY,
        },
        body: JSON.stringify({
          text: "Hello! I'm your profile assistant. Let's work together to complete your professional profile.",
          model_id: "eleven_multilingual_v2"
        }),
      });
      
      if (fallbackResponse.ok) {
        // Return a simple audio response instead of a conversation URL
        const audioBuffer = await fallbackResponse.arrayBuffer();
        const base64Audio = btoa(String.fromCharCode(...new Uint8Array(audioBuffer)));
        
        return new Response(
          JSON.stringify({ 
            audio_content: base64Audio,
            message: "ElevenLabs conversational AI not available. Audio response generated instead."
          }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
      
      throw new Error(`Failed to get signed URL: ${signedUrlResponse.status}`);
    }

    const signedUrlData = await signedUrlResponse.json();
    console.log('Got signed URL data:', signedUrlData);

    return new Response(
      JSON.stringify({ 
        signed_url: signedUrlData.signed_url,
        agent_id: signedUrlData.agent_id || 'profile-assistant'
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