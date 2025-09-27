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
    const ELEVENLABS_AGENT_ID = Deno.env.get('ELEVENLABS_AGENT_ID');

    if (!ELEVENLABS_API_KEY) {
      console.error('ElevenLabs API key not configured');
      return new Response(JSON.stringify({ 
        success: false,
        error: 'ElevenLabs API key not configured' 
      }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!ELEVENLABS_AGENT_ID) {
      console.error('ElevenLabs Agent ID not configured');
      return new Response(JSON.stringify({ 
        success: false,
        error: 'ElevenLabs Agent ID not configured' 
      }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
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

    // Get signed URL directly using the agent ID
    console.log('Getting signed URL for ElevenLabs conversation...');
    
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
      return new Response(JSON.stringify({
        success: false,
        error: `Failed to get signed URL: ${signedUrlResponse.status} - ${errorText}`
      }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const signedUrlData = await signedUrlResponse.json();
    console.log('Signed URL obtained successfully');

    return new Response(JSON.stringify({
      success: true,
      signed_url: signedUrlData.signed_url,
      agent_id: ELEVENLABS_AGENT_ID,
      job_title: jobTitle,
      company_name: companyName,
      job_context: jobContext
    }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in elevenlabs-voice-agent function:', error);
    return new Response(JSON.stringify({ 
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});