/**
 * Monitoring Hub
 * Central hub for all monitoring activities:
 * - Error tracking
 * - Performance monitoring
 * - User analytics
 * - Network monitoring
 */

import { logger } from './unifiedLogger';
import { 
  ErrorDetails, 
  ErrorSeverity, 
  ErrorCategory,
  PerformanceMetrics,
  NetworkRequest,
  UserAction,
  AnalyticsEvent 
} from './types';

class MonitoringHub {
  private errorQueue: ErrorDetails[] = [];
  private performanceQueue: PerformanceMetrics[] = [];
  private analyticsQueue: AnalyticsEvent[] = [];
  private isInitialized = false;

  /**
   * Initialize monitoring hub
   */
  initialize(): void {
    if (this.isInitialized) return;

    this.setupErrorHandlers();
    this.setupPerformanceObserver();
    this.setupNetworkMonitoring();
    
    this.isInitialized = true;
    logger.info('Monitoring hub initialized');
  }

  /**
   * Setup global error handlers
   */
  private setupErrorHandlers(): void {
    // Catch unhandled errors
    window.addEventListener('error', (event) => {
      this.captureError({
        name: event.error?.name || 'Error',
        message: event.message,
        stack: event.error?.stack,
        severity: 'high',
        category: 'javascript'
      });
    });

    // Catch unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.captureError({
        name: 'UnhandledPromiseRejection',
        message: event.reason?.message || String(event.reason),
        stack: event.reason?.stack,
        severity: 'high',
        category: 'javascript'
      });
    });
  }

  /**
   * Setup performance observer for Core Web Vitals
   */
  private setupPerformanceObserver(): void {
    if (!('PerformanceObserver' in window)) return;

    try {
      // Largest Contentful Paint (LCP)
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1] as any;
        this.capturePerformance({
          metric: 'LCP',
          value: lastEntry.renderTime || lastEntry.loadTime,
          unit: 'ms',
          threshold: 2500,
          exceeded: (lastEntry.renderTime || lastEntry.loadTime) > 2500
        });
      });
      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });

      // First Input Delay (FID)
      const fidObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          this.capturePerformance({
            metric: 'FID',
            value: entry.processingStart - entry.startTime,
            unit: 'ms',
            threshold: 100,
            exceeded: (entry.processingStart - entry.startTime) > 100
          });
        });
      });
      fidObserver.observe({ entryTypes: ['first-input'] });

      // Cumulative Layout Shift (CLS)
      let clsValue = 0;
      const clsObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
          }
        });
        this.capturePerformance({
          metric: 'CLS',
          value: clsValue,
          unit: 'count',
          threshold: 0.1,
          exceeded: clsValue > 0.1
        });
      });
      clsObserver.observe({ entryTypes: ['layout-shift'] });
    } catch (error) {
      logger.warn('Failed to setup performance observer', { 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }

  /**
   * Setup network request monitoring
   */
  private setupNetworkMonitoring(): void {
    if (!('PerformanceObserver' in window)) return;

    try {
      const networkObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          if (entry.initiatorType === 'fetch' || entry.initiatorType === 'xmlhttprequest') {
            this.captureNetworkRequest({
              url: entry.name,
              method: 'GET', // Note: PerformanceResourceTiming doesn't include method
              status: 0, // Note: Status not available in PerformanceResourceTiming
              duration: entry.duration,
              timestamp: new Date(entry.startTime).toISOString()
            });
          }
        });
      });
      networkObserver.observe({ entryTypes: ['resource'] });
    } catch (error) {
      logger.warn('Failed to setup network monitoring', { 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }

  /**
   * Capture error with context
   */
  captureError(error: ErrorDetails): void {
    this.errorQueue.push(error);
    
    logger.error(error.message, {
      error: error.name,
      severity: error.severity,
      category: error.category,
      stack: error.stack
    });

    // Send critical errors immediately
    if (error.severity === 'critical') {
      this.flushErrors();
    }
  }

  /**
   * Capture UI error
   */
  captureUIError(message: string, componentName?: string): void {
    this.captureError({
      name: 'UIError',
      message,
      severity: 'medium',
      category: 'ui',
      userMessage: 'Something went wrong. Please try again.'
    });
    logger.error(message, { component: componentName, category: 'ui' });
  }

  /**
   * Capture API error
   */
  captureAPIError(
    endpoint: string, 
    status: number, 
    message: string
  ): void {
    const severity: ErrorSeverity = status >= 500 ? 'high' : 'medium';
    this.captureError({
      name: 'APIError',
      message: `API Error: ${endpoint} - ${message}`,
      code: String(status),
      severity,
      category: 'api'
    });
  }

  /**
   * Capture authentication error
   */
  captureAuthError(message: string): void {
    this.captureError({
      name: 'AuthenticationError',
      message,
      severity: 'high',
      category: 'authentication',
      userMessage: 'Authentication failed. Please sign in again.'
    });
  }

  /**
   * Capture network error
   */
  captureNetworkError(url: string, error: string): void {
    this.captureError({
      name: 'NetworkError',
      message: `Network request failed: ${url}`,
      severity: 'medium',
      category: 'network',
      userMessage: 'Network error. Please check your connection.'
    });
  }

  /**
   * Capture performance metric
   */
  capturePerformance(metric: PerformanceMetrics): void {
    this.performanceQueue.push(metric);
    
    if (metric.exceeded) {
      logger.warn(`Performance threshold exceeded: ${metric.metric}`, {
        metric: metric.metric,
        value: metric.value,
        threshold: metric.threshold
      });
    } else {
      logger.debug(`Performance metric: ${metric.metric}`, {
        metric: metric.metric,
        value: metric.value
      });
    }
  }

  /**
   * Capture network request
   */
  captureNetworkRequest(request: NetworkRequest): void {
    if (request.duration > 3000) {
      logger.warn('Slow network request detected', {
        url: request.url,
        duration: request.duration
      });
    }
  }

  /**
   * Capture user action
   */
  captureUserAction(action: UserAction): void {
    logger.info(`User action: ${action.action}`, {
      component: action.component,
      action: action.action,
      metadata: action.metadata
    });
  }

  /**
   * Track analytics event
   */
  trackEvent(event: AnalyticsEvent): void {
    this.analyticsQueue.push(event);
    logger.debug(`Analytics event: ${event.event}`, {
      event: event.event,
      properties: event.properties
    });
  }

  /**
   * Flush errors to remote service
   */
  private async flushErrors(): Promise<void> {
    if (this.errorQueue.length === 0) return;

    const errors = this.errorQueue.splice(0, 50);
    
    try {
      await fetch('/api/errors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ errors }),
        keepalive: true
      }).catch(() => {
        // Silently fail
      });
    } catch {
      // Silently fail
    }
  }

  /**
   * Get error summary
   */
  getErrorSummary(): { total: number; critical: number; high: number } {
    return {
      total: this.errorQueue.length,
      critical: this.errorQueue.filter(e => e.severity === 'critical').length,
      high: this.errorQueue.filter(e => e.severity === 'high').length
    };
  }

  /**
   * Get performance summary
   */
  getPerformanceSummary(): PerformanceMetrics[] {
    return [...this.performanceQueue];
  }

  /**
   * Clear all queues
   */
  clear(): void {
    this.errorQueue = [];
    this.performanceQueue = [];
    this.analyticsQueue = [];
  }
}

// Export singleton instance
export const monitoring = new MonitoringHub();

// Auto-initialize on module load
if (typeof window !== 'undefined') {
  window.addEventListener('load', () => {
    monitoring.initialize();
  });
}
