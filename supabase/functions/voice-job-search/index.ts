import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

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
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const elevenLabsApiKey = Deno.env.get('ELEVENLABS_API_KEY');
    if (!elevenLabsApiKey) {
      throw new Error('ELEVENLABS_API_KEY not configured');
    }

    // Job search agent ID
    const agentId = "agent_8401k6cbepnmfzp8ydqwszy1svmt";

    console.log('🔍 Fetching active jobs for job search context...');

    // Fetch active jobs to provide context
    const { data: jobs, error: jobsError } = await supabase
      .from('jobs')
      .select('id, title, company, location, description, requirements, job_type')
      .eq('status', 'active')
      .limit(50);

    if (jobsError) {
      console.error('Error fetching jobs:', jobsError);
      throw jobsError;
    }

    // Build job context for the agent
    const jobContext = jobs && jobs.length > 0 ? `
Available Positions (${jobs.length} active jobs):

${jobs.map((job, index) => `
${index + 1}. ${job.title} at ${job.company}
   Location: ${job.location}
   Type: ${job.job_type}
   Description: ${job.description?.substring(0, 200)}...
   Key Requirements: ${job.requirements?.slice(0, 3).join(', ')}
`).join('\n')}

Your role: Help candidates explore these opportunities through natural conversation. Ask about their experience, skills, and preferences to recommend the best matches. When you find a good fit, provide the job title and company name.
` : 'Currently loading job opportunities. Please help the candidate explore their career interests.';

    console.log('📞 Requesting signed URL from ElevenLabs...');

    // Get signed URL from ElevenLabs
    const response = await fetch(
      `https://api.elevenlabs.io/v1/convai/conversation/get_signed_url?agent_id=${agentId}`,
      {
        method: 'GET',
        headers: {
          'xi-api-key': elevenLabsApiKey,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('ElevenLabs API error:', errorText);
      throw new Error(`ElevenLabs API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    console.log('✅ Signed URL obtained successfully');

    return new Response(
      JSON.stringify({
        signed_url: data.signed_url,
        agent_id: agentId,
        job_context: jobContext,
        available_jobs: jobs?.length || 0
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('❌ Error in voice-job-search function:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message,
        details: 'Failed to initialize voice job search'
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
