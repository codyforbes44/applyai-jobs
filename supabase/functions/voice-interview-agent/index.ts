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
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    
    // Optional authentication - support both authenticated and anonymous users
    const authHeader = req.headers.get('Authorization');
    let user = null;
    let userId = 'anonymous';
    let isAnonymous = true;

    if (authHeader) {
      const supabase = createClient(supabaseUrl, supabaseAnonKey, {
        global: { headers: { Authorization: authHeader } }
      });
      
      const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();
      if (!authError && authUser) {
        user = authUser;
        userId = authUser.id;
        isAnonymous = false;
        console.log('🔐 Authenticated user:', userId);
      } else {
        console.log('⚠️ Invalid auth token, treating as anonymous');
      }
    } else {
      console.log('👤 Anonymous user access');
    }

    const { jobId } = await req.json();

    console.log('📋 Pre-fetching job details for interview context...');

    if (!jobId) {
      throw new Error('Job ID is required');
    }

    // Validate jobId format (should be UUID)
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(jobId)) {
      return new Response(
        JSON.stringify({ error: 'Invalid job ID format' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Rate limiting - different logic for authenticated vs anonymous users
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    if (isAnonymous) {
      // Anonymous users: 10 interviews per hour per IP
      const { checkPublicRateLimit } = await import('../_shared/publicRateLimiter.ts');
      const rateCheck = await checkPublicRateLimit(supabaseAdmin, req, 10, 60);
      
      if (!rateCheck.allowed) {
        console.log('❌ Anonymous rate limit exceeded');
        return rateCheck.error!;
      }
      
      console.log(`✅ Anonymous rate limit OK (${rateCheck.remaining} remaining)`);
    } else {
      // Authenticated users: 5 interviews per day
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { count, error: rateLimitError } = await supabaseAdmin
        .from('embed_rate_limits')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('endpoint', 'voice-interview-agent')
        .gte('created_at', oneDayAgo);

      if (rateLimitError) {
        console.error('Rate limit check error:', rateLimitError);
      }

      if (count && count >= 5) {
        return new Response(
          JSON.stringify({ error: 'Daily interview limit reached. Please try again tomorrow.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Log this request for rate limiting
      await supabaseAdmin.from('embed_rate_limits').insert({
        user_id: userId,
        endpoint: 'voice-interview-agent',
        created_at: new Date().toISOString()
      });
      
      console.log(`✅ Authenticated rate limit OK (${5 - (count || 0)} remaining today)`);
    }

    // Fetch job details to pass context
    const { data: job, error: jobError } = await supabaseAdmin
      .from('jobs')
      .select('id, title, company, location, job_type, description')
      .eq('id', jobId)
      .single();

    if (jobError || !job) {
      console.error('Error fetching job:', jobError);
      return new Response(
        JSON.stringify({ error: 'Job not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('✅ Job found:', job.title, 'at', job.company);

    const elevenLabsApiKey = Deno.env.get('ELEVENLABS_API_KEY');
    if (!elevenLabsApiKey) {
      throw new Error('ELEVENLABS_API_KEY not configured');
    }

    // Interview agent ID
    const agentId = "agent_3001k1v7zbqdf80txwzf51e209rm";

    console.log('📞 Requesting signed URL from ElevenLabs with job context...');

    // Request signed URL with job context metadata
    const response = await fetch(
      `https://api.elevenlabs.io/v1/convai/conversation/get_signed_url`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': elevenLabsApiKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          agent_id: agentId,
          variables: {
            job_id: jobId,
            job_title: job.title,
            company: job.company
          }
        })
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('ElevenLabs API error:', errorText);
      throw new Error(`ElevenLabs API error: ${response.status}`);
    }

    const data = await response.json();
    console.log('✅ Interview session signed URL obtained');

    // Log interview session start
    await supabaseAdmin.from('voice_interactions').insert({
      conversation_id: data.conversation_id || crypto.randomUUID(),
      agent_id: agentId,
      event_type: 'interview_started',
      metadata: {
        job_id: jobId,
        job_title: job.title,
        company: job.company,
        user_id: userId,
        is_anonymous: isAnonymous
      }
    });

    console.log('✅ Voice interview initialized with job context');

    return new Response(
      JSON.stringify({
        signed_url: data.signed_url,
        agent_id: agentId,
        job_context: {
          title: job.title,
          company: job.company,
          job_id: jobId
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('❌ Error in voice-interview-agent function:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message,
        details: 'Failed to initialize voice interview'
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
