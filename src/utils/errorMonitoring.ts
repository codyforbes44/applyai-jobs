/**
 * WEEK 2: Error Monitoring Service Integration
 * Production-ready error tracking and monitoring
 */

import { supabase } from "@/integrations/supabase/client";

interface ErrorDetails {
  errorType: string;
  errorMessage: string;
  errorStack?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  context?: Record<string, any>;
}

class ErrorMonitoringService {
  private sessionId: string;
  private errorQueue: ErrorDetails[] = [];
  private flushInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.sessionId = this.getSessionId();
    this.startFlushInterval();
    this.setupGlobalHandlers();
  }

  private getSessionId(): string {
    let sessionId = sessionStorage.getItem('error_session_id');
    if (!sessionId) {
      sessionId = `err_session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      sessionStorage.setItem('error_session_id', sessionId);
    }
    return sessionId;
  }

  private setupGlobalHandlers() {
    // Global error handler
    window.addEventListener('error', (event) => {
      this.captureError({
        errorType: 'uncaught_exception',
        errorMessage: event.message,
        errorStack: event.error?.stack,
        severity: 'high',
        context: {
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno
        }
      });
    });

    // Unhandled promise rejection handler
    window.addEventListener('unhandledrejection', (event) => {
      this.captureError({
        errorType: 'unhandled_rejection',
        errorMessage: String(event.reason),
        errorStack: event.reason?.stack,
        severity: 'high',
        context: {
          reason: event.reason
        }
      });
    });
  }

  private startFlushInterval() {
    // Flush errors every 10 seconds
    this.flushInterval = setInterval(() => {
      this.flush();
    }, 10000);
  }

  public async captureError(error: ErrorDetails) {
    // Add to queue
    this.errorQueue.push(error);

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.group(`🚨 Error Captured: ${error.errorType}`);
      console.error('Message:', error.errorMessage);
      console.error('Severity:', error.severity);
      if (error.errorStack) console.error('Stack:', error.errorStack);
      if (error.context) console.error('Context:', error.context);
      console.groupEnd();
    }

    // Critical errors are flushed immediately
    if (error.severity === 'critical') {
      await this.flush();
    }
  }

  private async flush() {
    if (this.errorQueue.length === 0) return;

    const errorsToFlush = [...this.errorQueue];
    this.errorQueue = [];

    try {
      const { data: { user } } = await supabase.auth.getUser();

      // Store in database
      const errorRecords = errorsToFlush.map(error => ({
        error_type: error.errorType,
        error_message: error.errorMessage,
        error_stack: error.errorStack,
        user_id: user?.id,
        session_id: this.sessionId,
        page_url: window.location.href,
        user_agent: navigator.userAgent,
        severity: error.severity,
        resolved: false
      }));

      await supabase.from('error_logs').insert(errorRecords);

      // In production, also send to external error monitoring service
      if (process.env.NODE_ENV === 'production') {
        // TODO: Add Sentry, Rollbar, or other error monitoring integration
        // Example for Sentry:
        // errorsToFlush.forEach(error => {
        //   Sentry.captureException(new Error(error.errorMessage), {
        //     level: error.severity,
        //     extra: error.context
        //   });
        // });
      }
    } catch (error) {
      console.warn('Failed to flush errors:', error);
      // Put errors back in queue if flush fails
      this.errorQueue.unshift(...errorsToFlush);
    }
  }

  // Convenience methods for different error types
  public captureUIError(message: string, context?: Record<string, any>) {
    this.captureError({
      errorType: 'ui_error',
      errorMessage: message,
      severity: 'low',
      context
    });
  }

  public captureAPIError(message: string, endpoint: string, statusCode?: number) {
    this.captureError({
      errorType: 'api_error',
      errorMessage: message,
      severity: statusCode && statusCode >= 500 ? 'high' : 'medium',
      context: {
        endpoint,
        status_code: statusCode
      }
    });
  }

  public captureAuthError(message: string, context?: Record<string, any>) {
    this.captureError({
      errorType: 'auth_error',
      errorMessage: message,
      severity: 'high',
      context
    });
  }

  public capturePerformanceIssue(message: string, metrics?: Record<string, number>) {
    this.captureError({
      errorType: 'performance_issue',
      errorMessage: message,
      severity: 'medium',
      context: { metrics }
    });
  }

  public cleanup() {
    if (this.flushInterval) {
      clearInterval(this.flushInterval);
    }
    this.flush();
  }
}

export const errorMonitoring = new ErrorMonitoringService();
export default errorMonitoring;
