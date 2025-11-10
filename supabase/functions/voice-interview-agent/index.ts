import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { handleCORS } from "../_shared/cors.ts";
import { errorResponse, widgetConfigResponse, elevenLabsErrorResponse } from "../_shared/responses.ts";
import { isValidUUID, getClientIP } from "../_shared/utils.ts";
import { getSignedUrl, createWidgetMetadata } from "../_shared/elevenlabs.ts";
import { createLogger } from "../_shared/logger.ts";

Deno.serve(async (req) => {
  const logger = createLogger({ function: 'voice-interview-agent' });
  const requestId = crypto.randomUUID();
  logger.setContext({ request_id: requestId });

  // Handle CORS
  const corsResponse = handleCORS(req);
  if (corsResponse) return corsResponse;

  try {
    logger.info('Voice interview request received');

    // Parse request body
    const { jobId } = await req.json();

    // Validate job ID
    if (!jobId || !isValidUUID(jobId)) {
      logger.warn('Invalid job ID provided', { jobId });
      return errorResponse('Invalid job ID format', 400);
    }

    // Get environment variables
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const elevenLabsApiKey = Deno.env.get('ELEVENLABS_API_KEY');
    const agentId = Deno.env.get('ELEVENLABS_AGENT_ID') || "agent_3001k1v7zbqdf80txwzf51e209rm";

    if (!elevenLabsApiKey) {
      logger.error('ELEVENLABS_API_KEY not configured');
      return errorResponse('ElevenLabs API key not configured', 500);
    }

    // Get authentication header (optional - works for authenticated and anonymous)
    const authHeader = req.headers.get('Authorization');
    let userId: string | null = null;

    if (authHeader) {
      const supabase = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, {
        global: { headers: { Authorization: authHeader } }
      });

      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (!authError && user) {
        userId = user.id;
        logger.info('Authenticated user', { user_id: userId });
      } else {
        logger.info('Anonymous user (invalid auth)');
      }
    } else {
      logger.info('Anonymous user (no auth header)');
    }

    // Rate limiting
    const clientIp = getClientIP(req);
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    // Rate limiting with new schema
    const endpoint = 'voice-interview-agent';
    
    if (userId) {
      // Authenticated user: 5 interviews per day
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      
      try {
        const { count, error: rateLimitError } = await supabaseAdmin
          .from('embed_rate_limits')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userId)
          .eq('endpoint', endpoint)
          .gte('window_start', oneDayAgo);

        if (rateLimitError) {
          logger.warn('Rate limit check failed, allowing request', { error: rateLimitError.message });
        } else if (count && count >= 5) {
          logger.warn('Rate limit exceeded for user', { user_id: userId });
          return errorResponse('Daily voice interview limit reached. Please try again tomorrow.', 429);
        }

        // Log this request
        await supabaseAdmin.from('embed_rate_limits').insert({
          user_id: userId,
          endpoint: endpoint,
          origin: req.headers.get('origin') || 'unknown',
          request_count: 1,
          window_start: new Date().toISOString()
        }).then(({ error }) => {
          if (error) logger.warn('Failed to log rate limit', { error: error.message });
        });
      } catch (error) {
        logger.warn('Rate limiting failed, allowing request', { 
          error: error instanceof Error ? error.message : 'Unknown' 
        });
      }
    } else {
      // Anonymous user: 10 interviews per hour (IP-based)
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
      
      try {
        const { count, error: rateLimitError } = await supabaseAdmin
          .from('embed_rate_limits')
          .select('*', { count: 'exact', head: true })
          .eq('ip_address', clientIp)
          .eq('endpoint', endpoint)
          .gte('window_start', oneHourAgo);

        if (rateLimitError) {
          logger.warn('IP rate limit check failed, allowing request', { error: rateLimitError.message });
        } else if (count && count >= 10) {
          logger.warn('Rate limit exceeded for IP', { ip: clientIp });
          return errorResponse('Hourly voice interview limit reached. Please try again later.', 429);
        }

        // Log this request
        await supabaseAdmin.from('embed_rate_limits').insert({
          ip_address: clientIp,
          endpoint: endpoint,
          origin: req.headers.get('origin') || 'unknown',
          request_count: 1,
          window_start: new Date().toISOString()
        }).then(({ error }) => {
          if (error) logger.warn('Failed to log rate limit', { error: error.message });
        });
      } catch (error) {
        logger.warn('Rate limiting failed, allowing request', { 
          error: error instanceof Error ? error.message : 'Unknown' 
        });
      }
    }

    // Fetch job details
    logger.info('Fetching job details', { job_id: jobId });
    const { data: job, error: jobError } = await supabaseAdmin
      .from('jobs')
      .select('id, title, company, description, requirements')
      .eq('id', jobId)
      .single();

    if (jobError || !job) {
      logger.error('Job not found', { job_id: jobId, error: jobError });
      return errorResponse('Job not found', 404);
    }

    // Get signed URL from ElevenLabs
    logger.info('Requesting signed URL from ElevenLabs');
    const startTime = performance.now();
    const { data: urlData, error: elevenLabsError } = await getSignedUrl(agentId, elevenLabsApiKey);
    const apiResponseTime = Math.round(performance.now() - startTime);

    if (elevenLabsError) {
      logger.error('ElevenLabs API error', { error: elevenLabsError });
      return elevenLabsErrorResponse(elevenLabsError, requestId);
    }

    if (!urlData) {
      logger.error('No signed URL received from ElevenLabs');
      return errorResponse('Failed to obtain signed URL', 500);
    }

    logger.info('Signed URL obtained successfully', { response_time_ms: apiResponseTime });

    // Log voice interaction with new schema
    const conversationId = crypto.randomUUID();
    const { error: voiceLogError } = await supabaseAdmin.from('voice_interactions').insert({
      user_id: userId,
      session_id: conversationId,
      conversation_id: conversationId,
      agent_id: agentId,
      event_type: 'interview_started',
      interaction_type: 'voice_interview',
      language_code: 'en',
      voice_model: 'elevenlabs',
      processing_provider: 'elevenlabs',
      metadata: {
        job_id: jobId,
        job_title: job.title,
        company: job.company,
        is_anonymous: !userId,
        client_ip: clientIp
      }
    });

    if (voiceLogError) {
      logger.warn('Failed to log voice interaction', { error: voiceLogError });
    }

    // Create response with metadata
    const metadata = {
      ...createWidgetMetadata(agentId, urlData.signed_url),
      job_context: {
        title: job.title,
        company: job.company,
        description: job.description?.substring(0, 200),
      },
      api_response_time_ms: apiResponseTime,
      rate_limit_remaining: userId ? 4 : 9,
    };

    return widgetConfigResponse({
      signed_url: urlData.signed_url,
      agent_id: agentId,
      expires_at: urlData.expires_at,
      metadata,
      request_id: requestId,
    });

  } catch (error) {
    logger.error('Error in voice-interview-agent', { 
      error: error instanceof Error ? error.message : 'Unknown' 
    });
    return errorResponse(
      error instanceof Error ? error.message : 'Failed to initialize voice interview',
      500
    );
  }
});
