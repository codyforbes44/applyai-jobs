import { createSupabaseClient } from './supabase-client.ts';
import { corsHeaders } from './cors.ts';

export interface RateLimitResult {
  allowed: boolean;
  error?: Response;
}

/**
 * Check rate limit using enhanced rate limiting function
 */
export const checkRateLimit = async (
  identifier: string,
  endpoint: string,
  maxRequests: number = 10,
  windowMinutes: number = 60
): Promise<RateLimitResult> => {
  try {
    const supabase = createSupabaseClient();
    
    const { data, error } = await supabase.rpc('check_enhanced_rate_limit', {
      p_identifier: identifier,
      p_endpoint: endpoint,
      p_max_requests: maxRequests,
      p_window_minutes: windowMinutes,
    });
    
    if (error) {
      console.error('Rate limit check error:', error);
      return {
        allowed: false,
        error: new Response(
          JSON.stringify({ error: 'Rate limit check failed' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      };
    }
    
    if (!data) {
      return {
        allowed: false,
        error: new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      };
    }
    
    return { allowed: true };
  } catch (error) {
    console.error('Rate limit exception:', error);
    return {
      allowed: false,
      error: new Response(
        JSON.stringify({ error: 'Rate limit check failed' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    };
  }
};
