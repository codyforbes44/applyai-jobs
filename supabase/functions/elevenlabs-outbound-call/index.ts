import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { phoneNumber, agentId, jobData, isDemo = false } = await req.json();
    
    if (!phoneNumber || !agentId || !jobData) {
      throw new Error('Phone number, agent ID, and job data are required');
    }

    console.log(`Initiating ${isDemo ? 'demo ' : ''}outbound call to ${phoneNumber} with agent ${agentId}`);

    // Get ElevenLabs API key
    const elevenLabsApiKey = Deno.env.get('ELEVENLABS_API_KEY');
    if (!elevenLabsApiKey) {
      throw new Error('ElevenLabs API key not found');
    }

    // Create comprehensive job context for the outbound call
    const callContext = `
${isDemo ? 'DEMO ' : ''}INTERVIEW CALL CONTEXT:
======================

POSITION OVERVIEW:
- Title: ${jobData.title}
- Company: ${jobData.company}
- Job Description: ${jobData.description}

CALL INSTRUCTIONS:
- This is an ${isDemo ? 'DEMO ' : ''}AI-powered interview call
- Maintain professional tone throughout the conversation
- ${isDemo ? 'Keep the demo brief and engaging (2-3 minutes max)' : 'Conduct a thorough interview assessment'}
- Preserve all job title and description information during the conversation
- Reference specific job details when asking questions

IMPORTANT: Always mention the specific job title "${jobData.title}" and key aspects of the job description when introducing the interview and throughout the conversation.
`;

    // Prepare the outbound call request to ElevenLabs
    const outboundCallData = {
      phone_number: phoneNumber,
      agent_id: agentId,
      prompt: callContext,
      first_message: `Hello! This is an ${isDemo ? 'AI Interview Demo ' : 'AI interview '}call regarding the ${jobData.title} position at ${jobData.company}. ${isDemo ? 'This is a brief demonstration of our AI interviewing capabilities. ' : ''}Are you ready to begin the interview?`,
      voice_settings: {
        voice_id: "9BWtsMINqrJLrRacOk9x", // Aria voice
        model_id: "eleven_turbo_v2_5",
        stability: 0.5,
        similarity_boost: 0.75,
        style: 0.0,
        use_speaker_boost: true
      }
    };

    console.log('Outbound call data prepared:', {
      phone_number: phoneNumber,
      agent_id: agentId,
      isDemo,
      jobTitle: jobData.title
    });

    // Make the outbound call request to ElevenLabs
    const response = await fetch('https://api.elevenlabs.io/v1/convai/conversations/outbound_call', {
      method: 'POST',
      headers: {
        'xi-api-key': elevenLabsApiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(outboundCallData),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('ElevenLabs outbound call API error:', response.status, errorText);
      throw new Error(`ElevenLabs outbound call failed: ${response.status} - ${errorText}`);
    }

    const callResult = await response.json();
    console.log('Outbound call initiated successfully:', callResult);

    // Initialize Supabase client for logging
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Log the outbound call attempt
    try {
      await supabase.from('voice_agent_interactions').insert({
        conversation_id: callResult.conversation_id || 'outbound_call',
        agent_id: agentId,
        interview_session_id: '00000000-0000-0000-0000-000000000000', // Placeholder
        speaker: 'system',
        interaction_type: isDemo ? 'demo_outbound_call' : 'outbound_call',
        content: `Call initiated to ${phoneNumber} for ${jobData.title} position`,
        metadata: {
          phone_number: phoneNumber,
          job_title: jobData.title,
          company: jobData.company,
          is_demo: isDemo,
          call_id: callResult.call_id
        }
      });
    } catch (logError) {
      console.error('Error logging outbound call:', logError);
      // Don't fail the request if logging fails
    }

    return new Response(
      JSON.stringify({ 
        success: true,
        call_id: callResult.call_id,
        conversation_id: callResult.conversation_id,
        phone_number: phoneNumber,
        job_title: jobData.title,
        message: `${isDemo ? 'Demo ' : ''}Outbound call initiated successfully`
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error in elevenlabs-outbound-call function:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message,
        success: false,
        message: 'Failed to initiate outbound call'
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});