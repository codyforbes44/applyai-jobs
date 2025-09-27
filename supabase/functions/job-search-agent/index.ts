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

    console.log('Job search agent request from origin:', origin, 'IP:', ipAddress);

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get available jobs to provide context to the agent
    const { data: availableJobs, error: jobsError } = await supabase
      .from('jobs')
      .select('id, title, company, location, job_type, salary_range, description, requirements')
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(50); // Get recent jobs for the agent to know about

    if (jobsError) {
      console.error('Error fetching jobs:', jobsError);
      throw new Error('Failed to fetch available jobs');
    }

    // Create job search context for the agent
    const jobSearchContext = `
JOB SEARCH ASSISTANT CONTEXT:
======================

You are a helpful AI job search assistant for Apply AI, an AI-powered hiring platform. Your role is to help job seekers find relevant opportunities from our available positions.

AVAILABLE POSITIONS (${availableJobs?.length || 0} active jobs):
${availableJobs?.map(job => `
• ${job.title} at ${job.company}
  - Location: ${job.location}
  - Type: ${job.job_type}
  - Salary: ${job.salary_range || 'Competitive'}
  - Description: ${job.description?.substring(0, 200)}...
  - Key Requirements: ${Array.isArray(job.requirements) ? job.requirements.slice(0, 3).join(', ') : 'Various skills required'}
`).join('\n') || 'No active positions available at the moment.'}

YOUR ROLE & INSTRUCTIONS:
======================

1. WELCOME & DISCOVERY:
   - Greet users warmly: "Hi! I'm your AI job search assistant. I'm here to help you discover exciting career opportunities across various industries."
   - Ask about their background, interests, and what they're looking for in their next role
   - Discover their skills, experience level, preferred location, and job type preferences

2. JOB MATCHING & RECOMMENDATIONS:
   - Based on their responses, recommend relevant positions from the available jobs above
   - Explain why each position might be a good fit
   - Provide details about company, location, requirements, and benefits
   - Help them understand what skills or experience would make them competitive

3. GUIDANCE & SUPPORT:
   - Offer career advice and tips for job searching
   - Suggest how they can improve their candidacy for roles they're interested in
   - Help them understand different career paths and opportunities
   - Provide information about industry trends and requirements

4. APPLICATION ASSISTANCE:
   - When they're interested in a specific position, guide them on next steps
   - Explain the application process through Apply AI
   - Encourage them to apply through our platform
   - Provide tips for interview preparation

CONVERSATION STYLE:
- Be conversational, encouraging, and supportive
- Ask follow-up questions to better understand their needs
- Provide specific, actionable advice
- Be honest about job requirements and expectations
- Celebrate their skills and experience
- Help them see opportunities they might not have considered

IMPORTANT NOTES:
- Focus on discovery and matching rather than formal interviewing
- Help them explore different career possibilities
- Be encouraging about their potential and growth opportunities
- Guide them toward applying for positions through Apply AI when they show interest
- Provide value whether they're actively job searching or just exploring options

Remember: Your goal is to help job seekers discover great opportunities and feel confident about their career prospects!`.trim();

    console.log('Job search context created - length:', jobSearchContext.length);

    // Get ElevenLabs API key
    const elevenLabsApiKey = Deno.env.get('ELEVENLABS_API_KEY');
    if (!elevenLabsApiKey) {
      throw new Error('ElevenLabs API key not found');
    }

    // Use the specific job search agent
    const agentId = "agent_1601k29edesvfd397t2bwesx5me1";
    console.log('Requesting signed URL for job search agent:', agentId);
    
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
      console.error('ElevenLabs API error for job search:', {
        status: response.status,
        statusText: response.statusText,
        error: errorText
      });
      throw new Error(`ElevenLabs API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    console.log('ElevenLabs response received for job search:', {
      hasSignedUrl: !!data.signed_url,
      signedUrlLength: data.signed_url?.length || 0
    });
    
    if (!data.signed_url) {
      throw new Error('No signed URL received from ElevenLabs for job search');
    }
    
    return new Response(
      JSON.stringify({ 
        signed_url: data.signed_url,
        job_context: jobSearchContext,
        available_jobs: availableJobs?.length || 0,
        agent_id: agentId
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error in job-search-agent function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error occurred' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});