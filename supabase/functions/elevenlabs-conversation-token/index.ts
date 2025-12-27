import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Starting ElevenLabs WebRTC token generation');

    // Get environment variables
    const ELEVENLABS_API_KEY = Deno.env.get('ELEVENLABS_API_KEY');
    const ELEVENLABS_AGENT_ID = Deno.env.get('ELEVENLABS_AGENT_ID');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    if (!ELEVENLABS_API_KEY) {
      throw new Error('ELEVENLABS_API_KEY not configured');
    }

    if (!ELEVENLABS_AGENT_ID) {
      throw new Error('ELEVENLABS_AGENT_ID not configured');
    }

    // Initialize Supabase client
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Check authentication
    const authHeader = req.headers.get('Authorization');
    let userId: string | null = null;
    let anonymousUserId: string | null = null;

    if (authHeader) {
      const token = authHeader.replace('Bearer ', '');
      const { data: { user }, error: authError } = await supabase.auth.getUser(token);
      if (!authError && user) {
        userId = user.id;
      }
    }

    // Generate anonymous user ID if not authenticated
    if (!userId) {
      anonymousUserId = crypto.randomUUID();
    }

    // Rate limiting check
    const clientIp = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
    const rateLimitKey = userId || clientIp;
    const rateLimitType = userId ? 'voice_webrtc_daily' : 'voice_webrtc_hourly';
    const maxAttempts = userId ? 100 : 20; // Higher limits for WebRTC (lower cost per session)
    const windowMinutes = userId ? 1440 : 60;

    const { data: rateLimitCheck, error: rateLimitError } = await supabase.rpc(
      'check_rate_limit',
      {
        p_identifier: rateLimitKey,
        p_attempt_type: rateLimitType,
        p_max_attempts: maxAttempts,
        p_window_minutes: windowMinutes,
        p_block_minutes: 60
      }
    );

    if (rateLimitError) {
      console.error('Rate limit check error:', rateLimitError);
    }

    if (rateLimitCheck === false) {
      return new Response(
        JSON.stringify({
          error: 'Rate limit exceeded. Please try again later.',
          code: 'RATE_LIMIT_EXCEEDED'
        }),
        {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Fetch WebRTC conversation token from ElevenLabs
    console.log('Fetching WebRTC conversation token from ElevenLabs...');
    const elevenLabsResponse = await fetch(
      `https://api.elevenlabs.io/v1/convai/conversation/token?agent_id=${ELEVENLABS_AGENT_ID}`,
      {
        method: 'GET',
        headers: {
          'xi-api-key': ELEVENLABS_API_KEY,
        },
      }
    );

    if (!elevenLabsResponse.ok) {
      const errorText = await elevenLabsResponse.text();
      console.error('ElevenLabs API error:', elevenLabsResponse.status, errorText);
      
      return new Response(
        JSON.stringify({
          error: 'Failed to generate voice agent token',
          code: 'ELEVENLABS_API_ERROR',
          status: elevenLabsResponse.status
        }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    const { token } = await elevenLabsResponse.json();
    
    if (!token) {
      throw new Error('No token returned from ElevenLabs');
    }

    // Generate a conversation ID
    const conversationId = crypto.randomUUID();

    // Log conversation start
    const { error: logError } = await supabase
      .from('voice_conversations')
      .insert({
        user_id: userId,
        anonymous_user_id: anonymousUserId,
        conversation_id: conversationId,
        agent_id: ELEVENLABS_AGENT_ID,
        metadata: {
          client_ip: clientIp,
          user_agent: req.headers.get('user-agent'),
          connection_type: 'webrtc'
        }
      });

    if (logError) {
      console.error('Failed to log conversation start:', logError);
    }

    // WebRTC tokens typically expire in 15 minutes
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    console.log('Successfully generated WebRTC conversation token');

    return new Response(
      JSON.stringify({
        token,
        agent_id: ELEVENLABS_AGENT_ID,
        expires_at: expiresAt,
        conversation_id: conversationId,
        connection_type: 'webrtc',
        metadata: {
          user_id: userId,
          anonymous_user_id: anonymousUserId,
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Error in elevenlabs-conversation-token function:', error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        code: 'INTERNAL_ERROR'
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
