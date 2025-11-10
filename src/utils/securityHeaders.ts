/**
 * Security headers configuration
 */

export const getSecurityHeaders = (origin?: string) => {
  const allowedOrigins = [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'https://shfmhmreawwfjbaeiogp.supabase.co'
    // Add your production domain here when deployed
  ];

  const isAllowedOrigin = origin && allowedOrigins.includes(origin);
  
  return {
    'Access-Control-Allow-Origin': isAllowedOrigin ? origin : 'null',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-real-ip, x-forwarded-for',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Credentials': 'true',
    'Content-Security-Policy': [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", 
      "img-src 'self' data: https: blob:",
      "font-src 'self' data: https://fonts.gstatic.com",
      // Allow HTTPS and WebSocket connections to required backends
      // Keep explicit hosts for HTTPS, and add explicit WSS endpoints
      "connect-src 'self' https://api.openai.com https://api.anthropic.com https://*.elevenlabs.io https://*.supabase.co wss://api.openai.com wss://*.elevenlabs.io wss://*.supabase.co",
      "media-src 'self' blob:",
      "worker-src 'self' blob: https://cdn.jsdelivr.net",
      "child-src 'self' blob:",
      "frame-src https://*.elevenlabs.io wss://*.elevenlabs.io",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "upgrade-insecure-requests"
    ].join('; '),
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(self), microphone=(self), geolocation=(), payment=(), usb=(), magnetometer=()',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
    'X-DNS-Prefetch-Control': 'off',
    'X-Download-Options': 'noopen',
    'X-Permitted-Cross-Domain-Policies': 'none',
    'Cross-Origin-Embedder-Policy': 'require-corp',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin'
  };
};

export const corsHeaders = getSecurityHeaders();
