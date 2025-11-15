/**
 * Monitoring System - Unified Export
 * 
 * This module provides a complete monitoring solution:
 * - Unified logging (replaces all console statements)
 * - Error tracking and reporting
 * - Performance monitoring
 * - User analytics
 * 
 * Usage:
 * ```typescript
 * import { logger, monitoring, createComponentLogger } from '@/utils/monitoring';
 * 
 * // Basic logging
 * logger.info('User signed in', { userId: '123' });
 * logger.error('API call failed', { endpoint: '/api/users' });
 * 
 * // Component-specific logging
 * const componentLogger = createComponentLogger('Header');
 * componentLogger.debug('Component mounted');
 * 
 * // Error tracking
 * monitoring.captureError({
 *   name: 'ValidationError',
 *   message: 'Invalid email format',
 *   severity: 'medium',
 *   category: 'validation'
 * });
 * 
 * // Performance tracking
 * const result = await logger.time('fetchUsers', () => fetchUsers());
 * ```
 */

export * from './types';
export { logger, createComponentLogger } from './unifiedLogger';
export { monitoring } from './monitoringHub';

// Convenience re-exports for common use cases
export { logger as default } from './unifiedLogger';
