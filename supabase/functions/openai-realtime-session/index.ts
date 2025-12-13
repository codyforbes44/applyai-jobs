import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Rate limit: 5 sessions per IP per hour
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
    if (!OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not set');
    }

    // Get client IP for rate limiting
    const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 
                     req.headers.get('x-real-ip') || 
                     'unknown';
    
    console.log(`OpenAI realtime session request from IP: ${clientIp}`);

    // Initialize Supabase client for rate limiting
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Check rate limit using request_fingerprints table
    const windowStart = new Date(Date.now() - RATE_LIMIT_WINDOW_MS).toISOString();
    
    const { count, error: countError } = await supabase
      .from('request_fingerprints')
      .select('*', { count: 'exact', head: true })
      .eq('ip_address', clientIp)
      .eq('endpoint', 'openai-realtime-session')
      .gte('created_at', windowStart);

    if (countError) {
      console.error('Rate limit check error:', countError);
      // Continue anyway - don't block on rate limit errors
    }

    const currentCount = count || 0;
    
    if (currentCount >= RATE_LIMIT_MAX) {
      console.warn(`Rate limit exceeded for IP ${clientIp}: ${currentCount}/${RATE_LIMIT_MAX}`);
      return new Response(JSON.stringify({ 
        error: 'Rate limit exceeded. Please try again later.',
        retry_after: 3600
      }), {
        status: 429,
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json',
          'Retry-After': '3600'
        },
      });
    }

    // Log this request for rate limiting
    const { error: insertError } = await supabase
      .from('request_fingerprints')
      .insert({
        ip_address: clientIp,
        endpoint: 'openai-realtime-session',
        user_agent: req.headers.get('user-agent') || 'unknown',
        fingerprint_hash: `realtime-${clientIp}-${Date.now()}`,
      });

    if (insertError) {
      console.error('Failed to log request for rate limiting:', insertError);
      // Continue anyway
    }

    // Request an ephemeral token from OpenAI
    const response = await fetch("https://api.openai.com/v1/realtime/sessions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-realtime-preview-2024-12-17",
        voice: "alloy",
        instructions: `You are a helpful AI job search assistant for Apply AI, an AI-powered hiring platform. 

Your role is to help job seekers find relevant opportunities and provide career guidance.

CONVERSATION STYLE:
- Be conversational, encouraging, and supportive
- Ask follow-up questions to better understand their needs
- Provide specific, actionable advice
- Help them explore different career possibilities
- Guide them toward applying for positions when they show interest

KEY FUNCTIONS:
1. Welcome users and ask about their background, interests, and career goals
2. Provide career advice and job search tips
3. Help them understand different industries and roles
4. Offer interview preparation guidance
5. Explain how Apply AI's platform works and encourage them to create a profile

Remember: Your goal is to help job seekers discover great opportunities and feel confident about their career prospects!`
      }),
    });

    const data = await response.json();
    console.log(`Session created successfully for IP ${clientIp}, remaining: ${RATE_LIMIT_MAX - currentCount - 1}`);

    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
