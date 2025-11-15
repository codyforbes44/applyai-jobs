/**
 * Unified Logger
 * Single source of truth for all logging in the application
 * Replaces: logger.ts, productionLogger.ts, and console statements
 */

import { 
  LogLevel, 
  LogContext, 
  LogEntry, 
  MonitoringConfig,
  MonitoringEnvironment 
} from './types';

class UnifiedLogger {
  private config: MonitoringConfig;
  private logQueue: LogEntry[] = [];
  private sessionId: string;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.config = this.getDefaultConfig();
  }

  private getDefaultConfig(): MonitoringConfig {
    const isDev = import.meta.env.DEV;
    return {
      environment: isDev ? 'development' : 'production',
      enableConsole: isDev,
      enableRemote: !isDev,
      enablePerformance: true,
      batchSize: 50,
      flushInterval: 10000, // 10 seconds
      maxQueueSize: 500,
      logLevels: isDev 
        ? ['debug', 'info', 'warn', 'error', 'critical']
        : ['warn', 'error', 'critical'] // Production: only warnings and errors
    };
  }

  private generateSessionId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private getCurrentUserId(): string | undefined {
    try {
      const authKey = Object.keys(localStorage).find(key => 
        key.startsWith('supabase.auth.') && key.includes('token')
      );
      if (authKey) {
        const authData = JSON.parse(localStorage.getItem(authKey) || '{}');
        return authData?.user?.id;
      }
    } catch {
      // Silently fail
    }
    return undefined;
  }

  private shouldLog(level: LogLevel): boolean {
    return this.config.logLevels.includes(level);
  }

  private createLogEntry(
    level: LogLevel,
    message: string,
    context?: LogContext
  ): LogEntry {
    return {
      level,
      message,
      timestamp: new Date().toISOString(),
      context: {
        ...context,
        userId: context?.userId || this.getCurrentUserId(),
        sessionId: this.sessionId,
      }
    };
  }

  private outputToConsole(entry: LogEntry): void {
    if (!this.config.enableConsole) return;

    const styles = {
      debug: 'color: #6B7280',
      info: 'color: #3B82F6',
      warn: 'color: #F59E0B',
      error: 'color: #EF4444; font-weight: bold',
      critical: 'color: #DC2626; font-weight: bold; font-size: 14px'
    };

    const prefix = entry.context?.component 
      ? `[${entry.level.toUpperCase()}] [${entry.context.component}]`
      : `[${entry.level.toUpperCase()}]`;

    console.log(
      `%c${prefix} ${entry.message}`,
      styles[entry.level],
      entry.context || ''
    );
  }

  private addToQueue(entry: LogEntry): void {
    this.logQueue.push(entry);

    // Prevent memory leaks
    if (this.logQueue.length > this.config.maxQueueSize) {
      this.logQueue.shift();
    }

    // Auto-flush for critical errors
    if (entry.level === 'critical' || entry.level === 'error') {
      this.flush();
    }
  }

  private async flush(): Promise<void> {
    if (!this.config.enableRemote || this.logQueue.length === 0) return;

    const batch = this.logQueue.splice(0, this.config.batchSize);

    try {
      // Send to remote logging service
      await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          logs: batch,
          sessionId: this.sessionId,
          environment: this.config.environment,
          timestamp: Date.now()
        }),
        keepalive: true
      }).catch(() => {
        // Silently fail - don't break the app for logging
      });
    } catch {
      // Silently fail
    }
  }

  /**
   * Log debug information (development only)
   */
  debug(message: string, context?: LogContext): void {
    if (!this.shouldLog('debug')) return;
    const entry = this.createLogEntry('debug', message, context);
    this.outputToConsole(entry);
    this.addToQueue(entry);
  }

  /**
   * Log informational messages
   */
  info(message: string, context?: LogContext): void {
    if (!this.shouldLog('info')) return;
    const entry = this.createLogEntry('info', message, context);
    this.outputToConsole(entry);
    this.addToQueue(entry);
  }

  /**
   * Log warnings
   */
  warn(message: string, context?: LogContext): void {
    if (!this.shouldLog('warn')) return;
    const entry = this.createLogEntry('warn', message, context);
    this.outputToConsole(entry);
    this.addToQueue(entry);
  }

  /**
   * Log errors
   */
  error(message: string, context?: LogContext): void {
    if (!this.shouldLog('error')) return;
    const entry = this.createLogEntry('error', message, context);
    this.outputToConsole(entry);
    this.addToQueue(entry);
  }

  /**
   * Log critical errors that require immediate attention
   */
  critical(message: string, context?: LogContext): void {
    if (!this.shouldLog('critical')) return;
    const entry = this.createLogEntry('critical', message, context);
    this.outputToConsole(entry);
    this.addToQueue(entry);
  }

  /**
   * Time an async operation
   */
  async time<T>(
    label: string, 
    fn: () => Promise<T>,
    context?: LogContext
  ): Promise<T> {
    const start = performance.now();
    try {
      const result = await fn();
      const duration = performance.now() - start;
      this.debug(`${label} completed`, {
        ...context,
        performance: { metric: label, value: Math.round(duration), unit: 'ms' }
      });
      return result;
    } catch (error) {
      const duration = performance.now() - start;
      this.error(`${label} failed`, {
        ...context,
        performance: { metric: label, value: Math.round(duration), unit: 'ms' },
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      throw error;
    }
  }

  /**
   * Create a component-specific logger
   */
  forComponent(componentName: string) {
    return {
      debug: (message: string, context?: LogContext) => 
        this.debug(message, { ...context, component: componentName }),
      info: (message: string, context?: LogContext) => 
        this.info(message, { ...context, component: componentName }),
      warn: (message: string, context?: LogContext) => 
        this.warn(message, { ...context, component: componentName }),
      error: (message: string, context?: LogContext) => 
        this.error(message, { ...context, component: componentName }),
      critical: (message: string, context?: LogContext) => 
        this.critical(message, { ...context, component: componentName }),
    };
  }

  /**
   * Get current session ID
   */
  getSessionId(): string {
    return this.sessionId;
  }

  /**
   * Update configuration
   */
  configure(config: Partial<MonitoringConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Get all queued logs (development only)
   */
  getLogs(): LogEntry[] {
    return this.config.environment === 'development' ? [...this.logQueue] : [];
  }

  /**
   * Clear all queued logs
   */
  clearLogs(): void {
    this.logQueue = [];
  }

  /**
   * Manually flush logs
   */
  flushLogs(): Promise<void> {
    return this.flush();
  }
}

// Export singleton instance
export const logger = new UnifiedLogger();

// Helper for component-specific loggers
export const createComponentLogger = (componentName: string) => 
  logger.forComponent(componentName);
