/**
 * Input sanitization utilities for security
 */

export const sanitizeString = (input: any, maxLength: number = 1000): string => {
  if (typeof input !== 'string') return '';
  
  // Remove HTML tags and limit length
  return input
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/[<>]/g, '') // Remove angle brackets
    .slice(0, maxLength)
    .trim();
};

export const sanitizeEmail = (email: any): string => {
  if (typeof email !== 'string') return '';
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const sanitized = email.slice(0, 254).toLowerCase().trim();
  
  return emailRegex.test(sanitized) ? sanitized : '';
};

export const sanitizeArray = (input: any, maxItems: number = 20, maxItemLength: number = 100): string[] => {
  if (!Array.isArray(input)) return [];
  
  return input
    .slice(0, maxItems)
    .map(item => sanitizeString(item, maxItemLength))
    .filter(item => item.length > 0);
};

export const sanitizeNumber = (input: any, min: number = 0, max: number = Number.MAX_SAFE_INTEGER): number => {
  const num = Number(input);
  if (isNaN(num)) return 0;
  return Math.max(min, Math.min(max, num));
};

export const sanitizeBoolean = (input: any): boolean => {
  return Boolean(input);
};

/**
 * Rate limiting helper
 */
export const createRateLimiter = (requests: number, windowMs: number) => {
  const requests_map = new Map();
  
  return (identifier: string): boolean => {
    const now = Date.now();
    const windowStart = now - windowMs;
    
    if (!requests_map.has(identifier)) {
      requests_map.set(identifier, []);
    }
    
    const userRequests = requests_map.get(identifier);
    
    // Remove old requests outside the window
    const validRequests = userRequests.filter((timestamp: number) => timestamp > windowStart);
    
    if (validRequests.length >= requests) {
      return false; // Rate limit exceeded
    }
    
    validRequests.push(now);
    requests_map.set(identifier, validRequests);
    
    return true; // Request allowed
  };
};