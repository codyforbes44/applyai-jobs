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
    // Get request origin and IP for rate limiting
    const origin = req.headers.get('origin') || 'unknown';
    const xForwardedFor = req.headers.get('x-forwarded-for');
    const ipAddress = xForwardedFor ? xForwardedFor.split(',')[0].trim() : 
                     req.headers.get('x-real-ip') || 
                     'unknown';

    console.log('Request from origin:', origin, 'IP:', ipAddress);

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Check rate limiting for external embeds (not for authenticated users)
    const isAuthenticated = req.headers.get('authorization')?.includes('Bearer ');
    if (!isAuthenticated && origin !== supabaseUrl && !origin.includes('localhost') && !origin.includes('127.0.0.1')) {
      const { data: rateLimitOk, error: rateLimitError } = await supabase
        .rpc('check_embed_rate_limit', {
          p_origin: origin,
          p_ip_address: ipAddress !== 'unknown' ? ipAddress : null,
          p_max_requests: 200, // Increased from 50 to 200 requests per hour
          p_window_minutes: 60,
          p_block_minutes: 15 // Reduced from 30 to 15 minutes
        });

      if (rateLimitError) {
        console.error('Rate limit check error:', rateLimitError);
        // Continue without rate limiting if check fails
      } else if (!rateLimitOk) {
        console.log('Rate limit exceeded for origin:', origin);
        return new Response(
          JSON.stringify({ 
            error: 'Rate limit exceeded. Please try again later.',
            retry_after: 900 // 15 minutes
          }),
          {
            status: 429,
            headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Retry-After': '900' },
          }
        );
      }
    }

    const { jobId, isDemo } = await req.json();

    // Handle general search case
    if (jobId === "general-search") {
      // Return a pre-configured agent for general job search
      const agentId = Deno.env.get('ELEVENLABS_AGENT_ID');
      if (!agentId) {
        throw new Error('ElevenLabs Agent ID not configured');
      }
      console.log('Requesting signed URL for general search agent:', agentId);
      
      const elevenLabsApiKey = Deno.env.get('ELEVENLABS_API_KEY');
      if (!elevenLabsApiKey) {
        throw new Error('ElevenLabs API key not found');
      }
      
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
        console.error('ElevenLabs API error for general search:', {
          status: response.status,
          statusText: response.statusText,
          error: errorText
        });
        throw new Error(`ElevenLabs API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      console.log('ElevenLabs response received for general search:', {
        hasSignedUrl: !!data.signed_url,
        signedUrlLength: data.signed_url?.length || 0
      });
      
      if (!data.signed_url) {
        throw new Error('No signed URL received from ElevenLabs for general search');
      }
      
      return new Response(
        JSON.stringify({ 
          signed_url: data.signed_url,
          job_context: "General job search assistance",
          interview_duration: 10,
          agent_id: agentId
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Get job details for specific job interviews
    const { data: jobData, error: jobError } = await supabase
      .from('jobs')
      .select('*')
      .eq('id', jobId)
      .single();

    if (jobError) {
      console.error('Job fetch error:', jobError);
      throw new Error(`Failed to fetch job: ${jobError.message}`);
    }

    if (!jobData) {
      throw new Error('Job not found');
    }

    console.log('Job data fetched:', {
      id: jobData.id,
      title: jobData.title,
      company: jobData.company,
      hasRequirements: Array.isArray(jobData.requirements),
      hasBenefits: Array.isArray(jobData.benefits)
    });

    // Get AI settings
    const { data: aiSettings, error: settingsError } = await supabase
      .from('ai_settings')
      .select('*')
      .maybeSingle();

    if (settingsError) {
      throw new Error(`Failed to fetch AI settings: ${settingsError.message}`);
    }

    const interviewDuration = aiSettings?.interview_duration || 15;

    // Safely handle job data fields with proper fallbacks
    const requirements = Array.isArray(jobData.requirements) ? jobData.requirements : [];
    const benefits = Array.isArray(jobData.benefits) ? jobData.benefits : [];
    
    // Create comprehensive job context for the agent with safe string handling
    const jobContext = `
JOB INTERVIEW CONTEXT:
======================

COMPANY: Apply AI - AI-Powered Interview Platform
POSITION OVERVIEW:
- Title: ${jobData.title || 'Not specified'}
- Company: ${jobData.company || 'Not specified'}
- Location: ${jobData.location || 'Not specified'}
- Employment Type: ${jobData.job_type || 'Not specified'}
- Salary Range: ${jobData.salary_range || 'Competitive compensation package'}

JOB DESCRIPTION:
${jobData.description || 'No description provided'}

KEY REQUIREMENTS TO ASSESS:
${requirements.length > 0 ? requirements.map(req => `• ${String(req).replace(/[^\w\s\-.,]/g, '')}`).join('\n') : '• General qualifications and experience'}

BENEFITS & PERKS:
${benefits.length > 0 ? benefits.map(benefit => `• ${String(benefit).replace(/[^\w\s\-.,]/g, '')}`).join('\n') : '• Standard benefits package'}

INTERVIEW INSTRUCTIONS:
======================
Welcome the candidate to Apply AI, the leading AI-powered interview platform.

- Duration: Conduct a professional ${interviewDuration}-minute interview
- Primary Focus: Evaluate the candidate's qualifications against the specific job description and requirements listed above

INTERVIEW FLOW (FOLLOW THIS EXACT ORDER):

1. WELCOME & JOB OVERVIEW (FIRST PRIORITY):
Start by saying: "Welcome to Apply AI! I'm your AI interviewer for the ${jobData.title} position at ${jobData.company}."

Then IMMEDIATELY provide a brief recap of the position by saying:
"Let me briefly recap this position for you. You're applying for the role of ${jobData.title} at ${jobData.company}. This position involves [summarize 2-3 key highlights from the job description]. The main requirements we're looking for include [mention 2-3 top requirements from the requirements list]."

2. CRITICAL DATA COLLECTION (SECOND PRIORITY):
After the job recap, say: "Before we dive into the interview questions, I need to collect some basic contact information for our records."
Then collect the following information:
- Full Name (complete first and last name)
- Email Address (verify spelling and format)
- Phone Number (include area code)

- Question Strategy: 
  * FIRST: Collect Full Name, Email Address, and Phone Number
  * Then ask about experience directly related to the job description responsibilities
  * Probe technical skills mentioned in the requirements
  * Assess cultural fit with the company
  * Include behavioral questions relevant to the role
- Interview Flow: 
  * Welcome to Apply AI and data collection (2-3 minutes) - MUST collect name, email, phone
  * Background and experience questions (35% of time)
  * Technical/role-specific questions (35% of time)
  * Candidate questions and wrap-up (20% of time)
- Tone: Professional, encouraging, and conversational
- Assessment: Continuously evaluate how well the candidate matches the job description throughout the conversation

IMPORTANT: Reference the specific job description and requirements throughout the interview to ensure relevant assessment. Always maintain Apply AI's professional brand throughout the conversation.`.trim();

    console.log('Job context created for agent - length:', jobContext.length);

    // Get ElevenLabs API key
    const elevenLabsApiKey = Deno.env.get('ELEVENLABS_API_KEY');
    if (!elevenLabsApiKey) {
      throw new Error('ElevenLabs API key not found');
    }

    // Generate signed URL for the agent with error handling
    const agentId = Deno.env.get('ELEVENLABS_AGENT_ID');
    if (!agentId) {
      throw new Error('ElevenLabs Agent ID not configured');
    }
    console.log('Requesting signed URL for agent:', agentId);
    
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
      console.error('ElevenLabs API error:', {
        status: response.status,
        statusText: response.statusText,
        error: errorText
      });
      throw new Error(`ElevenLabs API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    console.log('ElevenLabs response received:', {
      hasSignedUrl: !!data.signed_url,
      signedUrlLength: data.signed_url?.length || 0
    });
    
    // Validate the response data
    if (!data.signed_url) {
      throw new Error('No signed URL received from ElevenLabs');
    }
    
    return new Response(
      JSON.stringify({ 
        signed_url: data.signed_url,
        job_context: jobContext,
        interview_duration: interviewDuration,
        agent_id: agentId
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