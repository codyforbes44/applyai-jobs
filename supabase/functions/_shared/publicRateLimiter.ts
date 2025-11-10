import { corsHeaders } from './cors.ts';

/**
 * Rate limiter for public API endpoints
 * Prevents abuse by limiting requests per IP address
 */
export async function checkPublicRateLimit(
  supabase: any,
  request: Request,
  maxRequests: number = 10,
  windowMinutes: number = 60
): Promise<{ allowed: boolean; remaining: number; error?: Response }> {
  try {
    // Get client IP address
    const clientIp = request.headers.get('x-forwarded-for')?.split(',')[0] || 
                     request.headers.get('x-real-ip') || 
                     'unknown';

    // Check rate limit using enhanced rate limiting function
    const { data, error } = await supabase.rpc('check_enhanced_rate_limit', {
      p_identifier: clientIp,
      p_endpoint: new URL(request.url).pathname,
      p_max_requests: maxRequests,
      p_window_minutes: windowMinutes,
    });

    if (error) {
      console.error('Rate limit check error:', error);
      // Fail open - allow request but log the error
      return { allowed: true, remaining: maxRequests };
    }

    if (!data) {
      return {
        allowed: false,
        remaining: 0,
        error: new Response(
          JSON.stringify({ 
            error: 'Rate limit exceeded. Please try again later.',
            retryAfter: windowMinutes * 60
          }),
          { 
            status: 429, 
            headers: { 
              ...corsHeaders, 
              'Content-Type': 'application/json',
              'Retry-After': String(windowMinutes * 60)
            } 
          }
        )
      };
    }

    return { allowed: true, remaining: maxRequests };
  } catch (error) {
    console.error('Rate limit exception:', error);
    // Fail open on unexpected errors
    return { allowed: true, remaining: maxRequests };
  }
}
