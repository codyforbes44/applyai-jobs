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
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { jobId, mode = 'interview' } = await req.json();
    const ELEVENLABS_API_KEY = Deno.env.get('ELEVENLABS_API_KEY');

    if (!ELEVENLABS_API_KEY) {
      throw new Error('ElevenLabs API key not configured');
    }

    console.log(`Creating ${mode} session for job:`, jobId);

    // Fetch job details for context
    let jobContext = '';
    let jobTitle = '';
    let companyName = '';

    if (jobId) {
      const { data: jobData, error: jobError } = await supabase
        .from('jobs')
        .select('*')
        .eq('id', jobId)
        .single();

      if (jobError) {
        console.error('Error fetching job data:', jobError);
      } else if (jobData) {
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

You are conducting a professional interview for this specific position. Focus your questions on the candidate's relevant experience, skills, and fit for this role. Be conversational but thorough.`;

        console.log('Job context prepared for agent');
      }
    }

    // Create conversation agent with job context
    const agentPayload = {
      name: `Interview Agent - ${jobTitle || 'General Position'}`,
      prompt: `You are a professional AI interviewer conducting an interview${jobTitle ? ` for the ${jobTitle} position` : ''}${companyName ? ` at ${companyName}` : ''}.

${jobContext}

Your role:
1. Welcome the candidate warmly and professionally
2. Ask relevant questions based on the job requirements
3. Listen actively and ask thoughtful follow-up questions
4. Assess the candidate's technical skills, experience, and cultural fit
5. Keep the conversation flowing naturally
6. Provide a positive interview experience

Guidelines:
- Be professional yet conversational
- Ask one question at a time
- Allow time for the candidate to think and respond
- Show genuine interest in their responses
- Conclude the interview appropriately when you have enough information

Begin by introducing yourself and the interview process.`,
      voice_id: "EXAVITQu4vr4xnSDxMaL", // Sarah voice
      model_id: "eleven_multilingual_v2",
      conversation_config: {
        turn_detection: {
          type: "voice_activity_detection",
          silence_duration_ms: 1500
        }
      }
    };

    console.log('Creating ElevenLabs conversation agent...');

    // Create conversation agent using correct endpoint
    const agentResponse = await fetch('https://api.elevenlabs.io/v1/convai/conversations', {
      method: 'POST',
      headers: {
        'xi-api-key': ELEVENLABS_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        agent_id: agentPayload.voice_id, // Use voice_id as agent_id for direct conversation
        ...agentPayload
      }),
    });

    if (!agentResponse.ok) {
      const errorText = await agentResponse.text();
      console.error('ElevenLabs agent creation error:', errorText);
      throw new Error(`Failed to create agent: ${agentResponse.status} - ${errorText}`);
    }

    const agentData = await agentResponse.json();
    console.log('Agent created successfully:', agentData.agent_id);

    // Get signed URL for the conversation using correct endpoint
    const signedUrlResponse = await fetch(
      `https://api.elevenlabs.io/v1/convai/conversations/get_signed_url`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': ELEVENLABS_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          agent_id: agentData.agent_id || agentPayload.voice_id
        })
      }
    );

    if (!signedUrlResponse.ok) {
      const errorText = await signedUrlResponse.text();
      console.error('ElevenLabs signed URL error:', errorText);
      throw new Error(`Failed to get signed URL: ${signedUrlResponse.status} - ${errorText}`);
    }

    const signedUrlData = await signedUrlResponse.json();
    console.log('Signed URL obtained successfully');

    return new Response(JSON.stringify({
      success: true,
      signed_url: signedUrlData.signed_url,
      agent_id: agentData.agent_id,
      job_title: jobTitle,
      company_name: companyName,
      job_context: jobContext
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in elevenlabs-voice-agent function:', error);
    return new Response(JSON.stringify({ 
      error: error.message,
      success: false 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});