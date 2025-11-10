import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { handleCORS } from "../_shared/cors.ts";
import { errorResponse, widgetConfigResponse, elevenLabsErrorResponse } from "../_shared/responses.ts";
import { getClientIP } from "../_shared/utils.ts";
import { getSignedUrl, createWidgetMetadata } from "../_shared/elevenlabs.ts";
import { createLogger } from "../_shared/logger.ts";
import { cache } from "../_shared/cache.ts";

Deno.serve(async (req) => {
  const logger = createLogger({ function: 'voice-job-search' });
  const requestId = crypto.randomUUID();
  logger.setContext({ request_id: requestId });

  // Handle CORS
  const corsResponse = handleCORS(req);
  if (corsResponse) return corsResponse;

  try {
    logger.info('Voice job search request received');

    // Get authentication header (optional)
    const authHeader = req.headers.get('Authorization');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: authHeader ? { Authorization: authHeader } : {} }
    });

    // Try to get authenticated user (optional)
    let userId: string | null = null;
    if (authHeader) {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (!authError && user) {
        userId = user.id;
        logger.info('Authenticated user', { user_id: userId });
      } else {
        logger.info('Anonymous user');
      }
    } else {
      logger.info('Anonymous user (no auth header)');
    }

    // Rate limiting with new schema
    const clientIp = getClientIP(req);
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const endpoint = 'voice-job-search';
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    
    try {
      const { count, error: rateLimitError } = await supabaseAdmin
        .from('embed_rate_limits')
        .select('*', { count: 'exact', head: true })
        .eq(userId ? 'user_id' : 'ip_address', userId || clientIp)
        .eq('endpoint', endpoint)
        .gte('window_start', oneHourAgo);

      if (rateLimitError) {
        logger.warn('Rate limit check failed, allowing request', { error: rateLimitError.message });
      } else if (count && count >= 10) {
        logger.warn('Rate limit exceeded', { user_id: userId, ip: clientIp });
        return errorResponse('Hourly voice session limit reached. Please try again later.', 429);
      }

      // Log this request
      await supabaseAdmin.from('embed_rate_limits').insert({
        user_id: userId || null,
        ip_address: userId ? null : clientIp,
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

    const elevenLabsApiKey = Deno.env.get('ELEVENLABS_API_KEY');
    if (!elevenLabsApiKey) {
      logger.error('ELEVENLABS_API_KEY not configured');
      return errorResponse('ElevenLabs API key not configured', 500);
    }

    // Job search agent ID
    const agentId = "agent_8401k6cbepnmfzp8ydqwszy1svmt";

    // Fetch active jobs with caching (5 minute cache)
    logger.info('Fetching active jobs for context');
    const jobs = await cache.getOrSet(
      'active_jobs_context',
      async () => {
        const { data, error } = await supabase
          .from('jobs')
          .select('id, title, company, location, description, requirements, job_type')
          .eq('status', 'active')
          .limit(20); // Reduced from 50 for better performance

        if (error) {
          logger.error('Error fetching jobs', { error });
          throw error;
        }

        return data;
      },
      300 // 5 minute cache
    );

    // Build job context
    const jobContext = jobs && jobs.length > 0 ? `
Available Positions (${jobs.length} active jobs):

${jobs.map((job, index) => `
${index + 1}. ${job.title} at ${job.company}
   Location: ${job.location}
   Type: ${job.job_type}
   Description: ${job.description?.substring(0, 150)}...
   Requirements: ${job.requirements?.slice(0, 2).join(', ')}
`).join('\n')}

Your role: Help candidates explore these opportunities through natural conversation. Ask about their experience, skills, and preferences to recommend the best matches. When you find a good fit, provide the job title and company name.
` : 'Currently loading job opportunities. Please help the candidate explore their career interests.';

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
      event_type: 'job_search_started',
      interaction_type: 'voice_job_search',
      language_code: 'en',
      voice_model: 'elevenlabs',
      processing_provider: 'elevenlabs',
      metadata: {
        job_count: jobs?.length || 0,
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
      job_context: jobContext,
      available_jobs: jobs?.length || 0,
      api_response_time_ms: apiResponseTime,
    };

    return widgetConfigResponse({
      signed_url: urlData.signed_url,
      agent_id: agentId,
      expires_at: urlData.expires_at,
      metadata,
      request_id: requestId,
    });

  } catch (error) {
    logger.error('Error in voice-job-search', { 
      error: error instanceof Error ? error.message : 'Unknown' 
    });
    return errorResponse(
      error instanceof Error ? error.message : 'Failed to initialize voice job search',
      500
    );
  }
});
