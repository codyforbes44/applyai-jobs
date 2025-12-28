interface ErrorDetails {
  id: string;
  message: string;
  stack?: string;
  url: string;
  line?: number;
  column?: number;
  timestamp: number;
  userAgent: string;
  userId?: string;
  context?: Record<string, any>;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: 'javascript' | 'network' | 'ui' | 'auth' | 'api' | 'performance';
}

interface NetworkError {
  url: string;
  status: number;
  statusText: string;
  method: string;
  timestamp: number;
}

class ErrorTracker {
  private errors: ErrorDetails[] = [];
  private networkErrors: NetworkError[] = [];
  private isEnabled = true;
  private maxErrors = 100;

  constructor() {
    this.init();
  }

  private init() {
    if (typeof window === 'undefined') return;

    // Global error handler
    window.addEventListener('error', (event) => {
      this.handleError({
        message: event.message,
        stack: event.error?.stack,
        url: event.filename,
        line: event.lineno,
        column: event.colno,
        severity: 'high',
        category: 'javascript'
      });
    });

    // Unhandled promise rejection handler
    window.addEventListener('unhandledrejection', (event) => {
      this.handleError({
        message: `Unhandled Promise Rejection: ${event.reason}`,
        stack: event.reason?.stack,
        url: window.location.href,
        severity: 'high',
        category: 'javascript',
        context: { reason: event.reason }
      });
    });

    // Console error override
    this.interceptConsoleErrors();

    // Network error monitoring
    this.monitorNetworkErrors();
  }

  private interceptConsoleErrors() {
    const originalError = console.error;
    console.error = (...args) => {
      // Call original console.error
      originalError.apply(console, args);
      
      // Track the error
      this.handleError({
        message: args.join(' '),
        url: window.location.href,
        severity: 'medium',
        category: 'javascript',
        context: { consoleArgs: args }
      });
    };
  }

  private monitorNetworkErrors() {
    // Override fetch to monitor network errors
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      try {
        const response = await originalFetch(...args);
        
        // Track failed responses
        if (!response.ok) {
          this.trackNetworkError({
            url: args[0].toString(),
            status: response.status,
            statusText: response.statusText,
            method: (args[1]?.method || 'GET').toUpperCase(),
            timestamp: Date.now()
          });
        }
        
        return response;
      } catch (error) {
        // Track network failures
        this.trackNetworkError({
          url: args[0].toString(),
          status: 0,
          statusText: 'Network Error',
          method: (args[1]?.method || 'GET').toUpperCase(),
          timestamp: Date.now()
        });
        
        this.handleError({
          message: `Network request failed: ${error}`,
          url: args[0].toString(),
          severity: 'high',
          category: 'network',
          context: { error: error }
        });
        
        throw error;
      }
    };
  }

  public handleError(errorInfo: Partial<ErrorDetails>) {
    if (!this.isEnabled) return;

    const error: ErrorDetails = {
      id: this.generateId(),
      message: errorInfo.message || 'Unknown error',
      stack: errorInfo.stack,
      url: errorInfo.url || window.location.href,
      line: errorInfo.line,
      column: errorInfo.column,
      timestamp: Date.now(),
      userAgent: navigator.userAgent,
      userId: this.getCurrentUserId(),
      context: errorInfo.context,
      severity: errorInfo.severity || 'medium',
      category: errorInfo.category || 'javascript'
    };

    this.errors.push(error);
    this.trimErrors();
    this.sendError(error);
  }

  private trackNetworkError(networkError: NetworkError) {
    this.networkErrors.push(networkError);
    if (this.networkErrors.length > this.maxErrors) {
      this.networkErrors = this.networkErrors.slice(-this.maxErrors);
    }
  }

  private getCurrentUserId(): string | undefined {
    // For privacy and security, we only retrieve anonymized session identifiers
    // We don't read full user objects from localStorage to avoid exposing PII
    // The Supabase auth session is handled securely by the SDK
    try {
      // Only get an anonymized session ID if available (not sensitive PII)
      const sessionId = sessionStorage.getItem('analytics_session_id');
      if (sessionId && typeof sessionId === 'string' && sessionId.length < 100) {
        // Return a hashed/anonymized identifier, not the actual user ID
        return `anon_${sessionId.substring(0, 8)}`;
      }
    } catch (e) {
      // Ignore errors silently for security
    }
    
    // Don't read user objects from localStorage - this is a security risk
    // User authentication should be handled by Supabase auth, not localStorage parsing
    return undefined;
  }

  private generateId(): string {
    return `err_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private trimErrors() {
    if (this.errors.length > this.maxErrors) {
      this.errors = this.errors.slice(-this.maxErrors);
    }
  }

  private async sendError(error: ErrorDetails) {
    try {
      if (process.env.NODE_ENV === 'development') {
        console.group(`🚨 Error Tracked: ${error.category.toUpperCase()}`);
        console.error('Message:', error.message);
        console.error('URL:', error.url);
        if (error.stack) console.error('Stack:', error.stack);
        if (error.context) console.error('Context:', error.context);
        console.groupEnd();
      } else {
        // In production, send to your error tracking service
        await fetch('/api/errors', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(error)
        }).catch(() => {
          // Fail silently to avoid recursive errors
        });
      }
    } catch (e) {
      // Prevent recursive error tracking
    }
  }

  // Public API methods
  public trackUIError(message: string, context?: Record<string, any>) {
    this.handleError({
      message,
      severity: 'low',
      category: 'ui',
      context
    });
  }

  public trackAuthError(message: string, context?: Record<string, any>) {
    this.handleError({
      message,
      severity: 'high',
      category: 'auth',
      context
    });
  }

  public trackAPIError(message: string, url: string, context?: Record<string, any>) {
    this.handleError({
      message,
      url,
      severity: 'high',
      category: 'api',
      context
    });
  }

  public trackPerformanceError(message: string, context?: Record<string, any>) {
    this.handleError({
      message,
      severity: 'medium',
      category: 'performance',
      context
    });
  }

  public getErrors(): ErrorDetails[] {
    return [...this.errors];
  }

  public getNetworkErrors(): NetworkError[] {
    return [...this.networkErrors];
  }

  public getErrorsByCategory(category: ErrorDetails['category']): ErrorDetails[] {
    return this.errors.filter(error => error.category === category);
  }

  public getErrorsBySeverity(severity: ErrorDetails['severity']): ErrorDetails[] {
    return this.errors.filter(error => error.severity === severity);
  }

  public clearErrors() {
    this.errors = [];
    this.networkErrors = [];
  }

  public disable() {
    this.isEnabled = false;
  }

  public enable() {
    this.isEnabled = true;
  }

  public getErrorSummary() {
    const summary = {
      total: this.errors.length,
      bySeverity: {
        critical: this.errors.filter(e => e.severity === 'critical').length,
        high: this.errors.filter(e => e.severity === 'high').length,
        medium: this.errors.filter(e => e.severity === 'medium').length,
        low: this.errors.filter(e => e.severity === 'low').length
      },
      byCategory: {
        javascript: this.errors.filter(e => e.category === 'javascript').length,
        network: this.errors.filter(e => e.category === 'network').length,
        ui: this.errors.filter(e => e.category === 'ui').length,
        auth: this.errors.filter(e => e.category === 'auth').length,
        api: this.errors.filter(e => e.category === 'api').length,
        performance: this.errors.filter(e => e.category === 'performance').length
      },
      networkErrors: this.networkErrors.length
    };

    return summary;
  }
}

export const errorTracker = new ErrorTracker();
export default errorTracker;