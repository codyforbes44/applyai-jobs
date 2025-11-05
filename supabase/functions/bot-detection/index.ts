import { handleCORS, corsHeaders } from '../_shared/cors.ts';
import { createSupabaseClient } from '../_shared/supabase-client.ts';
import { getClientIP, getUserAgent, generateFingerprint } from '../_shared/utils.ts';
import { successResponse, errorResponse, forbiddenResponse } from '../_shared/responses.ts';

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

/**
 * Detect if request is from a bot based on multiple indicators
 */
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

  // Check 3: Suspicious Accept header (FIXED BUG)
  const accept = headers.get('accept') || '';
  if (suspiciousPatterns.suspiciousAcceptValues.includes(accept)) {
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
  const corsResponse = handleCORS(req);
  if (corsResponse) return corsResponse;

  try {
    // Extract request info
    const ip = getClientIP(req);
    const userAgent = getUserAgent(req);
    
    // Perform bot detection
    const botCheck = detectBot(req);
    
    console.log(`Bot check for ${ip}: ${botCheck.isBot ? 'BLOCKED' : 'ALLOWED'} (confidence: ${botCheck.confidence}%)`);

    if (botCheck.isBot) {
      const supabase = createSupabaseClient();
      
      // Log bot detection
      await supabase.rpc('log_suspicious_activity', {
        p_event_type: 'bot_detected',
        p_identifier: ip,
        p_details: {
          reason: botCheck.reason,
          confidence: botCheck.confidence,
          user_agent: userAgent,
          path: new URL(req.url).pathname,
          timestamp: new Date().toISOString()
        }
      });

      // Generate and track fingerprint
      const fingerprintHex = await generateFingerprint(userAgent, ip);

      await supabase.from('request_fingerprints').upsert({
        fingerprint: fingerprintHex,
        ip_address: ip,
        user_agent: userAgent,
        is_blocked: true,
        block_reason: `Bot detected: ${botCheck.reason} (${botCheck.confidence}% confidence)`,
        last_seen: new Date().toISOString(),
        request_count: 1
      }, {
        onConflict: 'fingerprint'
      });

      return forbiddenResponse('Automated access detected');
    }

    return successResponse({ 
      allowed: true,
      confidence: botCheck.confidence
    });
    
  } catch (error) {
    console.error('Bot detection error:', error);
    return errorResponse(error);
  }
});
