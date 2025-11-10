/**
 * Common utility functions for Supabase Edge Functions
 * Centralized utilities to reduce code duplication
 */

/**
 * Extract client IP address from request headers
 */
export const getClientIP = (req: Request): string => {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 
         req.headers.get('x-real-ip') || 
         'unknown';
};

/**
 * Extract user agent from request headers
 */
export const getUserAgent = (req: Request): string => {
  return req.headers.get('user-agent') || 'unknown';
};

/**
 * Validate UUID format
 */
export const isValidUUID = (uuid: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
};

/**
 * Validate email format
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  return emailRegex.test(email.trim());
};

/**
 * Hash PII data for secure logging (one-way)
 */
export const hashPII = async (data: string): Promise<string> => {
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(data);
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

/**
 * Generate device fingerprint from user agent and IP
 */
export const generateFingerprint = async (userAgent: string, ip: string): Promise<string> => {
  const data = `${userAgent}:${ip}`;
  const hash = await hashPII(data);
  return hash.substring(0, 32);
};

/**
 * Sanitize text input by removing dangerous characters
 */
export const sanitizeText = (text: string, maxLength: number = 1000): string => {
  if (!text) return '';
  return text.trim().slice(0, maxLength).replace(/[<>]/g, '');
};

/**
 * Validate phone number (basic international format)
 */
export const isValidPhone = (phone: string): boolean => {
  const phoneRegex = /^\+?[1-9]\d{1,14}$/;
  return phoneRegex.test(phone.replace(/[\s()-]/g, ''));
};

/**
 * Safe JSON parse with error handling
 */
export const safeJsonParse = <T = any>(json: string, fallback: T): T => {
  try {
    return JSON.parse(json);
  } catch {
    return fallback;
  }
};

/**
 * Validate ElevenLabs signed URL format
 */
export const isValidElevenLabsSignedUrl = (url: string): boolean => {
  if (!url || typeof url !== 'string') return false;
  
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'wss:' && 
           (parsed.hostname.includes('elevenlabs') || parsed.hostname.includes('convai'));
  } catch {
    return false;
  }
};

/**
 * Extract conversation ID from ElevenLabs signed URL
 */
export const extractConversationId = (url: string): string | null => {
  try {
    const parsed = new URL(url);
    return parsed.searchParams.get('conversation_id') || 
           parsed.pathname.split('/').pop() || 
           null;
  } catch {
    return null;
  }
};
