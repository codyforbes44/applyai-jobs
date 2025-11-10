import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Verify authentication
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Authentication required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });

    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid authentication token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('🔐 Authenticated user:', user.id);

    // Check rate limiting (10 sessions per day)
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count, error: rateLimitError } = await supabaseAdmin
      .from('embed_rate_limits')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('endpoint', 'voice-job-search')
      .gte('created_at', oneDayAgo);

    if (rateLimitError) {
      console.error('Rate limit check error:', rateLimitError);
    }

    if (count && count >= 10) {
      return new Response(
        JSON.stringify({ error: 'Daily voice session limit reached. Please try again tomorrow.' }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Log this request for rate limiting
    await supabaseAdmin.from('embed_rate_limits').insert({
      user_id: user.id,
      endpoint: 'voice-job-search',
      created_at: new Date().toISOString()
    });

    const elevenLabsApiKey = Deno.env.get('ELEVENLABS_API_KEY');
    if (!elevenLabsApiKey) {
      console.error('❌ ELEVENLABS_API_KEY not configured');
      throw new Error('ELEVENLABS_API_KEY not configured');
    }

    // Job search agent ID - for general job exploration conversations
    const agentId = "agent_1601k29edesvfd397t2bwesx5me1";
    console.log('✅ Using agent ID:', agentId);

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
    console.log('Using API key:', elevenLabsApiKey ? `${elevenLabsApiKey.substring(0, 10)}...` : 'NOT SET');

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

    console.log('ElevenLabs response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ ElevenLabs API error:', response.status, errorText);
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
