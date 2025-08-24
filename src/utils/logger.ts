/**
 * Production-ready logging utility
 * Replaces console.* statements with structured logging
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogEntry {
  level: LogLevel;
  message: string;
  context?: Record<string, any>;
  timestamp: string;
  component?: string;
  userId?: string;
}

class Logger {
  private isDevelopment = import.meta.env.DEV;
  private logQueue: LogEntry[] = [];
  private maxQueueSize = 100;

  private createLogEntry(
    level: LogLevel,
    message: string,
    context?: Record<string, any>,
    component?: string
  ): LogEntry {
    return {
      level,
      message,
      context,
      timestamp: new Date().toISOString(),
      component,
      userId: this.getCurrentUserId(),
    };
  }

  private getCurrentUserId(): string | undefined {
    // Extract user ID from current session if available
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
    if (this.isDevelopment) return true;
    
    // In production, only log warnings and errors
    return level === 'warn' || level === 'error';
  }

  private outputLog(entry: LogEntry): void {
    if (this.isDevelopment) {
      // Development: use console with colors
      const styles = {
        debug: 'color: #6B7280',
        info: 'color: #3B82F6', 
        warn: 'color: #F59E0B',
        error: 'color: #EF4444; font-weight: bold'
      };
      
      console.log(
        `%c[${entry.level.toUpperCase()}] ${entry.component ? `[${entry.component}] ` : ''}${entry.message}`,
        styles[entry.level],
        entry.context || ''
      );
    } else {
      // Production: structured logging for monitoring services
      this.addToQueue(entry);
    }
  }

  private addToQueue(entry: LogEntry): void {
    this.logQueue.push(entry);
    
    // Prevent memory leaks
    if (this.logQueue.length > this.maxQueueSize) {
      this.logQueue.shift();
    }
    
    // In a real app, send to logging service (DataDog, Sentry, etc.)
    this.flushToService(entry);
  }

  private async flushToService(entry: LogEntry): Promise<void> {
    // Only log errors and critical warnings in production
    if (entry.level !== 'error' && entry.level !== 'warn') return;
    
    try {
      // In a real implementation, send to your logging service
      // await fetch('/api/logs', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(entry)
      // });
      
      // For now, just store critically important logs
      if (entry.level === 'error') {
        localStorage.setItem(`error_log_${Date.now()}`, JSON.stringify(entry));
      }
    } catch {
      // Fail silently - logging shouldn't break the app
    }
  }

  debug(message: string, context?: Record<string, any>, component?: string): void {
    if (this.shouldLog('debug')) {
      this.outputLog(this.createLogEntry('debug', message, context, component));
    }
  }

  info(message: string, context?: Record<string, any>, component?: string): void {
    if (this.shouldLog('info')) {
      this.outputLog(this.createLogEntry('info', message, context, component));
    }
  }

  warn(message: string, context?: Record<string, any>, component?: string): void {
    if (this.shouldLog('warn')) {
      this.outputLog(this.createLogEntry('warn', message, context, component));
    }
  }

  error(message: string, context?: Record<string, any>, component?: string): void {
    if (this.shouldLog('error')) {
      this.outputLog(this.createLogEntry('error', message, context, component));
    }
  }

  // Get logs for debugging (development only)
  getLogs(): LogEntry[] {
    return this.isDevelopment ? this.logQueue : [];
  }

  // Clear logs
  clearLogs(): void {
    this.logQueue = [];
  }
}

// Export singleton instance
export const logger = new Logger();

// Helper for component-specific loggers
export const createComponentLogger = (componentName: string) => ({
  debug: (message: string, context?: Record<string, any>) => 
    logger.debug(message, context, componentName),
  info: (message: string, context?: Record<string, any>) => 
    logger.info(message, context, componentName),
  warn: (message: string, context?: Record<string, any>) => 
    logger.warn(message, context, componentName),
  error: (message: string, context?: Record<string, any>) => 
    logger.error(message, context, componentName),
});