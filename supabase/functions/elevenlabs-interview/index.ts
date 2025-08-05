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

    // Create comprehensive job context for the agent
    const jobContext = `
JOB INTERVIEW CONTEXT:
======================

POSITION OVERVIEW:
- Title: ${jobData.title}
- Company: ${jobData.company}
- Location: ${jobData.location}
- Employment Type: ${jobData.job_type}
- Salary Range: ${jobData.salary_range || 'Competitive compensation package'}

JOB DESCRIPTION:
${jobData.description}

KEY REQUIREMENTS TO ASSESS:
${jobData.requirements.map(req => `• ${req}`).join('\n')}

BENEFITS & PERKS:
${jobData.benefits.map(benefit => `• ${benefit}`).join('\n')}

INTERVIEW INSTRUCTIONS:
======================
- Duration: Conduct a professional ${interviewDuration}-minute interview
- Primary Focus: Evaluate the candidate's qualifications against the specific job description and requirements listed above

CRITICAL DATA COLLECTION (FIRST PRIORITY):
Before proceeding with any interview questions, you MUST collect the following information:
1. Full Name (complete first and last name)
2. Email Address (verify spelling and format)
3. Phone Number (include area code)

IMPORTANT: Start the interview by explaining you need to collect some basic contact information for our records, then immediately ask for and confirm each of these three items before moving to interview questions.

- Question Strategy: 
  * FIRST: Collect Full Name, Email Address, and Phone Number
  * Then ask about experience directly related to the job description responsibilities
  * Probe technical skills mentioned in the requirements
  * Assess cultural fit with the company
  * Include behavioral questions relevant to the role
- Interview Flow: 
  * Welcome and data collection (2-3 minutes) - MUST collect name, email, phone
  * Background and experience questions (35% of time)
  * Technical/role-specific questions (35% of time)
  * Candidate questions and wrap-up (20% of time)
- Tone: Professional, encouraging, and conversational
- Assessment: Continuously evaluate how well the candidate matches the job description throughout the conversation

IMPORTANT: Reference the specific job description and requirements throughout the interview to ensure relevant assessment.`;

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