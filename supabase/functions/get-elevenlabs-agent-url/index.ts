
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// Secure origin allowlist
const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'https://shfmhmreawwfjbaeiogp.supabase.co',
  // Lovable preview and sandbox domains
  'https://c0d5057c-7049-4b5c-9591-da32aadaf3c4.lovableproject.com',
  'https://c0d5057c-7049-4b5c-9591-da32aadaf3c4.sandbox.lovable.dev',
  'https://preview--applyai-jobs.lovable.app'
];

const getSecureHeaders = (origin?: string) => {
  const isAllowedOrigin = !!origin && (
    allowedOrigins.includes(origin) ||
    /^(https:\/\/)[a-z0-9-]+\.lovableproject\.com$/.test(origin) ||
    /^(https:\/\/)[a-z0-9-]+\.lovable\.app$/.test(origin) ||
    /^(https:\/\/)[a-z0-9-]+\.sandbox\.lovable\.dev$/.test(origin)
  );
  return {
    'Access-Control-Allow-Origin': isAllowedOrigin ? origin : 'null',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-real-ip, x-forwarded-for',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Credentials': 'true',
    'Content-Security-Policy': "default-src 'self'",
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY'
  };
};

serve(async (req) => {
  const origin = req.headers.get('origin');
  const secureHeaders = getSecureHeaders(origin || undefined);
  
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: secureHeaders });
  }

  // Rate limiting check - increased to 20 requests per hour for better UX
  const clientIP = req.headers.get('x-forwarded-for') || 
                   req.headers.get('x-real-ip') || 
                   '127.0.0.1';
  
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  );

  // Temporarily disable rate limiting for testing
  console.log('Rate limiting disabled for testing - IP:', clientIP);
  
  // TODO: Re-enable rate limiting after testing
  // const { data: rateLimitOk } = await supabase.rpc('check_public_api_rate_limit', {
  //   p_ip_address: clientIP,
  //   p_endpoint: 'get-elevenlabs-agent-url',
  //   p_max_requests: 20, // Increased from 5 to 20 requests per hour
  //   p_window_minutes: 60
  // });

  // if (!rateLimitOk) {
  //   return new Response(JSON.stringify({ 
  //     error: 'Rate limit exceeded. Please try again later.' 
  //   }), {
  //     status: 429,
  //     headers: { ...secureHeaders, 'Content-Type': 'application/json' }
  //   });
  // }

  try {
    const elevenLabsApiKey = Deno.env.get('ELEVENLABS_API_KEY');
    
    if (!elevenLabsApiKey) {
      return new Response(JSON.stringify({ 
        error: 'ElevenLabs API key not configured' 
      }), {
        status: 500,
        headers: { ...secureHeaders, 'Content-Type': 'application/json' }
      });
    }

    const { currentProfile } = await req.json().catch(() => ({}));
    
    console.log('Fetching ElevenLabs conversational agents...');
    
    const response = await fetch('https://api.elevenlabs.io/v1/convai/agents', {
      method: 'GET',
      headers: {
        'xi-api-key': elevenLabsApiKey,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('ElevenLabs API error:', response.status, errorText);
      return new Response(JSON.stringify({ 
        error: 'Failed to fetch agents from ElevenLabs API',
        details: response.status === 401 ? 'Invalid API key' : 'API request failed'
      }), {
        status: response.status,
        headers: { ...secureHeaders, 'Content-Type': 'application/json' }
      });
    }

    const data = await response.json();
    console.log('ElevenLabs API response:', data);

    if (data.agents && data.agents.length > 0) {
      return new Response(JSON.stringify({ success: true, agent_id: data.agents[0].agent_id }), {
        headers: { ...secureHeaders, 'Content-Type': 'application/json' },
      });
    } else {
      return new Response(JSON.stringify({
        success: false,
        error: "No conversational AI agents found. Please create an agent first at https://elevenlabs.io/app/conversational-ai"
      }), {
        status: 404,
        headers: { ...secureHeaders, 'Content-Type': 'application/json' },
      });
    }

  } catch (error) {
    console.error('Error fetching ElevenLabs agents:', error);
    return new Response(JSON.stringify({ 
      error: 'Failed to fetch conversational agents' 
    }), {
      status: 500,
      headers: { ...secureHeaders, 'Content-Type': 'application/json' },
    });
  }
});
