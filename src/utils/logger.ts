/**
 * Logger - Facade to Unified Monitoring System
 * 
 * This file maintains backward compatibility while delegating to the new
 * unified monitoring system. Gradually migrate to using @/utils/monitoring directly.
 * 
 * @deprecated Use @/utils/monitoring instead
 */

export type { LogLevel, LogEntry, LogContext } from './monitoring/types';
export { logger, createComponentLogger } from './monitoring/unifiedLogger';

// Default export for convenience
export { logger as default } from './monitoring/unifiedLogger';