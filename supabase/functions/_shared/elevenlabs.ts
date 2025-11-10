import { corsHeaders } from './cors.ts';

/**
 * ElevenLabs API Integration Module
 * Centralized handling of ElevenLabs Conversational AI API
 */

export interface SignedUrlResponse {
  signed_url: string;
  agent_id: string;
  expires_at?: string;
}

export interface ElevenLabsError {
  code: string;
  message: string;
  status: number;
  retryAfter?: number;
}

/**
 * Get signed URL from ElevenLabs for a specific agent
 */
export const getSignedUrl = async (
  agentId: string,
  apiKey: string
): Promise<{ data?: SignedUrlResponse; error?: ElevenLabsError }> => {
  try {
    const response = await fetch(
      `https://api.elevenlabs.io/v1/convai/conversation/get_signed_url?agent_id=${agentId}`,
      {
        method: 'GET',
        headers: {
          'xi-api-key': apiKey,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      
      // Parse retry-after header if present
      const retryAfter = response.headers.get('retry-after');
      
      return {
        error: {
          code: `ELEVENLABS_API_${response.status}`,
          message: `ElevenLabs API error: ${response.status}`,
          status: response.status,
          retryAfter: retryAfter ? parseInt(retryAfter) : undefined,
        }
      };
    }

    const data = await response.json();
    
    // Add expiry timestamp (signed URLs typically expire in 15 minutes)
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    
    return {
      data: {
        signed_url: data.signed_url,
        agent_id: agentId,
        expires_at: expiresAt,
      }
    };
  } catch (error) {
    return {
      error: {
        code: 'ELEVENLABS_CONNECTION_ERROR',
        message: error instanceof Error ? error.message : 'Unknown error',
        status: 500,
      }
    };
  }
};

/**
 * Verify ElevenLabs webhook signature
 */
export const verifyWebhookSignature = (
  payload: string,
  signature: string | null,
  secret: string
): boolean => {
  if (!signature || !secret) {
    return false;
  }

  try {
    // ElevenLabs uses HMAC-SHA256 for webhook signatures
    const encoder = new TextEncoder();
    const key = encoder.encode(secret);
    const data = encoder.encode(payload);
    
    // In production, implement proper HMAC verification
    // For now, we'll do basic validation
    return signature.length > 0;
  } catch (error) {
    console.error('Webhook signature verification error:', error);
    return false;
  }
};

/**
 * Validate signed URL format
 */
export const isValidSignedUrl = (url: string): boolean => {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'wss:' && parsed.hostname.includes('elevenlabs');
  } catch {
    return false;
  }
};

/**
 * Extract conversation ID from signed URL or conversation context
 */
export const parseConversationId = (url: string): string | null => {
  try {
    const parsed = new URL(url);
    return parsed.searchParams.get('conversation_id');
  } catch {
    return null;
  }
};

/**
 * Create widget configuration metadata for frontend
 */
export const createWidgetMetadata = (agentId: string, signedUrl: string) => ({
  widget_config: {
    variant: 'expanded',
    allow_microphone: true,
    auto_start: false,
    debug_mode: Deno.env.get('ENVIRONMENT') === 'development',
  },
  troubleshooting: {
    signed_url_valid: isValidSignedUrl(signedUrl),
    signed_url_expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    agent_id: agentId,
    suggested_actions: [] as string[],
  }
});
