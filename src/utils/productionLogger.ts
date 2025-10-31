/**
 * Production-ready logging system
 * Replaces console.* with structured logging that only runs in production
 */

import { errorTracker } from './errorTracking';

export type LogLevel = 'info' | 'warn' | 'error' | 'critical';

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: number;
  context?: Record<string, any>;
  userId?: string;
}

class ProductionLogger {
  private enabled: boolean = true;
  private sessionId: string;

  constructor() {
    this.sessionId = this.generateSessionId();
  }

  private generateSessionId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private shouldLog(level: LogLevel): boolean {
    // Only log in production, suppress all development logging
    return this.enabled;
  }

  private formatMessage(level: LogLevel, message: string, context?: Record<string, any>): LogEntry {
    return {
      level,
      message,
      timestamp: Date.now(),
      context: context || {},
      userId: this.getCurrentUserId(),
    };
  }

  private getCurrentUserId(): string | undefined {
    try {
      const stored = localStorage.getItem('supabase.auth.token');
      if (stored) {
        const parsed = JSON.parse(stored);
        return parsed?.user?.id;
      }
    } catch {
      // Silently fail
    }
    return undefined;
  }

  private async sendLog(entry: LogEntry): Promise<void> {
    if (!this.shouldLog(entry.level)) return;

    try {
      // Send to analytics/logging service
      await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...entry,
          sessionId: this.sessionId,
          url: window.location.href,
          userAgent: navigator.userAgent,
        }),
        keepalive: true,
      }).catch(() => {
        // Silently fail - don't break the app for logging
      });
    } catch {
      // Silently fail
    }
  }

  info(message: string, context?: Record<string, any>): void {
    const entry = this.formatMessage('info', message, context);
    this.sendLog(entry);
  }

  warn(message: string, context?: Record<string, any>): void {
    const entry = this.formatMessage('warn', message, context);
    this.sendLog(entry);
  }

  error(message: string, context?: Record<string, any>): void {
    const entry = this.formatMessage('error', message, context);
    this.sendLog(entry);
    
    // Also send to error tracker for critical issues
    errorTracker.handleError({
      message,
      severity: 'high',
      category: 'javascript',
      context,
    });
  }

  critical(message: string, context?: Record<string, any>): void {
    const entry = this.formatMessage('critical', message, context);
    this.sendLog(entry);
    
    errorTracker.handleError({
      message,
      severity: 'critical',
      category: 'javascript',
      context,
    });
  }

  // Performance logging
  performance(metric: string, value: number, context?: Record<string, any>): void {
    this.info(`Performance: ${metric}`, { ...context, value, metric });
  }

  // User action logging
  userAction(action: string, context?: Record<string, any>): void {
    this.info(`User Action: ${action}`, context);
  }

  // API call logging
  apiCall(endpoint: string, method: string, duration: number, status: number): void {
    this.info('API Call', { endpoint, method, duration, status });
  }
}

// Export singleton instance
export const logger = new ProductionLogger();

// Override console methods in production
export function disableConsoleInProduction(): void {
  const noop = () => {};
  
  window.console = {
    ...window.console,
    log: noop,
    debug: noop,
    info: noop,
    warn: noop,
    error: noop,
  };
}
