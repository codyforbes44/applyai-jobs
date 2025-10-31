import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.54.0';
import { corsHeaders } from '../_shared/cors.ts';

interface BotCheckResult {
  isBot: boolean;
  reason: string;
  confidence: number;
}

const suspiciousPatterns = {
  userAgents: [
    /python-requests/i,
    /scrapy/i,
    /curl/i,
    /wget/i,
    /spider/i,
    /crawler/i,
    /scraper/i,
    /bot(?!omation)/i, // Match 'bot' but not 'automation'
    /headless/i,
    /phantom/i,
    /selenium/i,
    /^$/
  ],
  missingHeaders: ['accept', 'accept-language', 'accept-encoding'],
  suspiciousAcceptValues: ['*/*', ''],
};

const detectBot = (req: Request): BotCheckResult => {
  const headers = req.headers;
  const userAgent = headers.get('user-agent') || '';
  let confidence = 0;

  // Check 1: Suspicious user agent
  for (const pattern of suspiciousPatterns.userAgents) {
    if (pattern.test(userAgent)) {
      confidence += 40;
      return { 
        isBot: true, 
        reason: 'suspicious_user_agent',
        confidence: Math.min(confidence, 100)
      };
    }
  }

  // Check 2: Missing common browser headers
  for (const header of suspiciousPatterns.missingHeaders) {
    if (!headers.get(header)) {
      confidence += 20;
    }
  }

  // Check 3: Suspicious Accept header
  const accept = headers.get('accept') || '';
  if (suspiciousAcceptValues.includes(accept)) {
    confidence += 15;
  }

  // Check 4: Missing Referer (optional but suspicious)
  if (!headers.get('referer') && !headers.get('referrer')) {
    confidence += 10;
  }

  // Check 5: JavaScript execution test (client must set this)
  const jsToken = headers.get('x-js-token');
  if (!jsToken) {
    confidence += 25;
  }

  const isBot = confidence >= 50;

  return { 
    isBot, 
    reason: isBot ? 'multiple_suspicious_indicators' : 'legitimate',
    confidence
  };
};

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const botCheck = detectBot(req);
    const ip = req.headers.get('x-forwarded-for') || 
               req.headers.get('x-real-ip') || 
               'unknown';
    const userAgent = req.headers.get('user-agent') || 'unknown';

    if (botCheck.isBot) {
      // Log bot detection
      await supabase.rpc('log_suspicious_activity', {
        p_event_type: 'bot_detected',
        p_identifier: ip,
        p_details: {
          reason: botCheck.reason,
          confidence: botCheck.confidence,
          user_agent: userAgent,
          path: new URL(req.url).pathname
        }
      });

      // Track in fingerprints table
      const fingerprint = await crypto.subtle.digest(
        'SHA-256',
        new TextEncoder().encode(ip + userAgent)
      );
      const fingerprintHex = Array.from(new Uint8Array(fingerprint))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');

      await supabase.from('request_fingerprints').upsert({
        fingerprint: fingerprintHex,
        ip_address: ip,
        user_agent: userAgent,
        is_blocked: true,
        block_reason: `Bot detected: ${botCheck.reason}`,
        last_seen: new Date().toISOString(),
        request_count: 1
      }, {
        onConflict: 'fingerprint'
      });

      return new Response(
        JSON.stringify({ 
          error: 'Access denied',
          reason: 'Automated access detected'
        }),
        { 
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    return new Response(
      JSON.stringify({ 
        allowed: true,
        confidence: botCheck.confidence
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  } catch (error) {
    console.error('Bot detection error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
