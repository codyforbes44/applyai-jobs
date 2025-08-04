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
    const { jobId } = await req.json();
    
    if (!jobId) {
      throw new Error('Job ID is required');
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get job details
    const { data: jobData, error: jobError } = await supabase
      .from('jobs')
      .select('*')
      .eq('id', jobId)
      .single();

    if (jobError) {
      throw new Error(`Failed to fetch job: ${jobError.message}`);
    }

    // Get AI settings
    const { data: aiSettings, error: settingsError } = await supabase
      .from('ai_settings')
      .select('*')
      .maybeSingle();

    if (settingsError) {
      throw new Error(`Failed to fetch AI settings: ${settingsError.message}`);
    }

    const interviewDuration = aiSettings?.interview_duration || 15;

    // Create job context for the agent
    const jobContext = `
JOB INTERVIEW CONTEXT:
- Position: ${jobData.title}
- Company: ${jobData.company}
- Location: ${jobData.location}
- Job Type: ${jobData.job_type}
- Description: ${jobData.description}
- Requirements: ${jobData.requirements.join(', ')}
- Benefits: ${jobData.benefits.join(', ')}
- Salary Range: ${jobData.salary_range || 'Not specified'}

INTERVIEW INSTRUCTIONS:
- Conduct a professional ${interviewDuration}-minute interview for this specific position
- Ask relevant questions about the candidate's experience related to the job requirements
- Focus on technical skills, cultural fit, and behavioral questions
- Keep the conversation natural and engaging
- Conclude the interview after approximately ${interviewDuration} minutes
- Be encouraging and professional throughout

Ask questions that are directly relevant to the job requirements and assess the candidate's fit for this specific role.
    `;

    console.log('Job context created for agent:', jobContext);

    // Get ElevenLabs API key
    const elevenLabsApiKey = Deno.env.get('ELEVENLABS_API_KEY');
    if (!elevenLabsApiKey) {
      throw new Error('ElevenLabs API key not found');
    }

    // Generate signed URL for the agent
    const agentId = "agent_3001k1v7zbqdf80txwzf51e209rm";
    const response = await fetch(
      `https://api.elevenlabs.io/v1/convai/conversation/get_signed_url?agent_id=${agentId}`,
      {
        method: "GET",
        headers: {
          "xi-api-key": elevenLabsApiKey,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`ElevenLabs API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    
    return new Response(
      JSON.stringify({ 
        signed_url: data.signed_url,
        job_context: jobContext,
        interview_duration: interviewDuration
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error in elevenlabs-interview function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});