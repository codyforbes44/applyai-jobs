import { corsHeaders } from './cors.ts';

/**
 * Secure headers for enhanced security
 */
export const secureHeaders = {
  ...corsHeaders,
  'Content-Security-Policy': "default-src 'self'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains'
};

/**
 * Success response with consistent format
 */
export const successResponse = (data: any, status: number = 200) => {
  return new Response(
    JSON.stringify({ success: true, ...data }),
    {
      status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    }
  );
};

/**
 * Error response with consistent format
 */
export const errorResponse = (error: string | Error, status: number = 500) => {
  const message = error instanceof Error ? error.message : error;
  
  console.error('Error response:', message);
  
  return new Response(
    JSON.stringify({ success: false, error: message }),
    {
      status,
      headers: { ...secureHeaders, 'Content-Type': 'application/json' }
    }
  );
};

/**
 * Validation error response with field-specific errors
 */
export const validationErrorResponse = (errors: Record<string, string>) => {
  return new Response(
    JSON.stringify({ success: false, errors, message: 'Validation failed' }),
    {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    }
  );
};

/**
 * Not found response
 */
export const notFoundResponse = (resource: string = 'Resource') => {
  return new Response(
    JSON.stringify({ success: false, error: `${resource} not found` }),
    {
      status: 404,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    }
  );
};

/**
 * Forbidden response
 */
export const forbiddenResponse = (message: string = 'Access denied') => {
  return new Response(
    JSON.stringify({ success: false, error: message }),
    {
      status: 403,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    }
  );
};

/**
 * ElevenLabs-specific error response with retry information
 */
export const elevenLabsErrorResponse = (
  error: { code: string; message: string; status?: number; retryAfter?: number },
  requestId?: string
) => {
  return new Response(
    JSON.stringify({
      success: false,
      error: {
        code: error.code,
        message: error.message,
        retry_after: error.retryAfter,
        troubleshooting_url: 'https://docs.elevenlabs.io/troubleshooting'
      },
      request_id: requestId || crypto.randomUUID(),
      timestamp: new Date().toISOString()
    }),
    {
      status: error.status || 500,
      headers: { 
        ...corsHeaders, 
        'Content-Type': 'application/json',
        ...(error.retryAfter ? { 'Retry-After': String(error.retryAfter) } : {})
      }
    }
  );
};

/**
 * Widget configuration response with metadata
 */
export const widgetConfigResponse = (data: {
  signed_url: string;
  agent_id: string;
  metadata?: any;
  [key: string]: any;
}) => {
  return new Response(
    JSON.stringify({
      success: true,
      ...data,
      timestamp: new Date().toISOString()
    }),
    {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    }
  );
};
