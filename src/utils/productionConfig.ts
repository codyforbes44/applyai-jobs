/**
 * Production configuration and initialization
 */

import { performanceMonitor } from './performanceMonitor';
import { errorTracker } from './errorTracking';
import { logger, monitoring } from './monitoring';

export interface ProductionConfig {
  analytics: {
    enabled: boolean;
    trackPerformance: boolean;
    trackErrors: boolean;
    trackUserInteractions: boolean;
  };
  security: {
    enableCSP: boolean;
    enableHSTS: boolean;
    enableFrameOptions: boolean;
  };
  performance: {
    enableServiceWorker: boolean;
    enablePrefetch: boolean;
    enableCompression: boolean;
  };
  features: {
    enablePWA: boolean;
    enableOfflineMode: boolean;
    enableNotifications: boolean;
  };
}

const defaultConfig: ProductionConfig = {
  analytics: {
    enabled: process.env.NODE_ENV === 'production',
    trackPerformance: true,
    trackErrors: true,
    trackUserInteractions: true
  },
  security: {
    enableCSP: true,
    enableHSTS: true,
    enableFrameOptions: true
  },
  performance: {
    enableServiceWorker: true,
    enablePrefetch: true,
    enableCompression: true
  },
  features: {
    enablePWA: true,
    enableOfflineMode: true,
    enableNotifications: false // Disabled by default until user consent
  }
};

class ProductionManager {
  private config: ProductionConfig;
  private initialized = false;

  constructor(config: ProductionConfig = defaultConfig) {
    this.config = config;
  }

  public async initialize() {
    if (this.initialized) return;

    try {
      // Initialize performance monitoring
      if (this.config.analytics.trackPerformance) {
        this.initializePerformanceMonitoring();
      }

      // Initialize error tracking
      if (this.config.analytics.trackErrors) {
        this.initializeErrorTracking();
      }

      // Initialize PWA features
      if (this.config.features.enablePWA) {
        await this.initializePWA();
      }

      // Initialize security features
      this.initializeSecurity();

      // Initialize user interaction tracking
      if (this.config.analytics.trackUserInteractions) {
        this.initializeUserTracking();
      }

      this.initialized = true;
      logger.info('Production manager initialized', { 
        environment: this.config.analytics.enabled ? 'production' : 'development' 
      });

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      logger.critical('Production initialization failed', { 
        error: errorMessage,
        config: this.config 
      });
      errorTracker.handleError({
        message: `Production initialization failed: ${errorMessage}`,
        severity: 'critical',
        category: 'javascript',
        context: { config: this.config }
      });
    }
  }

  private initializePerformanceMonitoring() {
    // Initialize unified monitoring hub
    monitoring.initialize();
    
    // Monitor Core Web Vitals and send to analytics
    setTimeout(() => {
      const summary = performanceMonitor.getSummary();
      this.sendAnalytics('performance_summary', summary);
      logger.info('Performance summary generated', { summary });
    }, 5000);
  }

  private initializeErrorTracking() {
    window.addEventListener('unhandledrejection', (event) => {
      errorTracker.handleError({
        message: `Unhandled Promise Rejection: ${event.reason}`,
        severity: 'high',
        category: 'javascript',
        context: { reason: event.reason }
      });
    });
  }

  private async initializePWA() {
    this.setupInstallPrompt();
    this.setupOfflineDetection();
  }

  private setupInstallPrompt() {
    let deferredPrompt: any;

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
    });

    window.addEventListener('appinstalled', () => {
      this.sendAnalytics('app_installed', { timestamp: Date.now() });
    });
  }

  private setupOfflineDetection() {
    const updateOnlineStatus = () => {
      const status = navigator.onLine ? 'online' : 'offline';
      this.sendAnalytics('network_status', { status, timestamp: Date.now() });
    };

    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
  }

  private initializeSecurity() {
    // Security headers are configured in _headers file
  }

  private initializeUserTracking() {
    this.trackPageView();
    this.trackUserEngagement();
  }

  private trackPageView() {
    const pageData = {
      url: window.location.href,
      title: document.title,
      referrer: document.referrer,
      timestamp: Date.now(),
      userAgent: navigator.userAgent,
      screenResolution: `${screen.width}x${screen.height}`,
      viewport: `${window.innerWidth}x${window.innerHeight}`
    };

    this.sendAnalytics('page_view', pageData);
  }

  private trackUserEngagement() {
    let startTime = Date.now();
    let isActive = true;

    // Track time on page
    window.addEventListener('beforeunload', () => {
      const timeOnPage = Date.now() - startTime;
      this.sendAnalytics('session_duration', { duration: timeOnPage });
    });

    // Track user activity
    ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'].forEach(event => {
      document.addEventListener(event, () => {
        if (!isActive) {
          isActive = true;
          startTime = Date.now();
        }
      }, { passive: true });
    });

    // Detect inactivity
    setInterval(() => {
      if (isActive) {
        isActive = false;
      }
    }, 30000); // 30 seconds of inactivity
  }

  private sendAnalytics(event: string, data: any) {
    if (!this.config.analytics.enabled) return;

    try {
      fetch('/api/analytics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          event,
          data,
          timestamp: Date.now(),
          sessionId: this.getSessionId()
        })
      }).catch(() => {
        // Fail silently for analytics
      });
    } catch {
      // Fail silently for analytics
    }
  }

  private getSessionId(): string {
    let sessionId = sessionStorage.getItem('analytics_session_id');
    if (!sessionId) {
      sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      sessionStorage.setItem('analytics_session_id', sessionId);
    }
    return sessionId;
  }

  public getConfig(): ProductionConfig {
    return { ...this.config };
  }

  public updateConfig(updates: Partial<ProductionConfig>) {
    this.config = { ...this.config, ...updates };
  }

  public getSystemInfo() {
    return {
      userAgent: navigator.userAgent,
      language: navigator.language,
      platform: navigator.platform,
      cookieEnabled: navigator.cookieEnabled,
      onlineStatus: navigator.onLine,
      screenResolution: `${screen.width}x${screen.height}`,
      viewport: `${window.innerWidth}x${window.innerHeight}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      memory: performanceMonitor.getMemoryInfo(),
      performance: performanceMonitor.getSummary(),
      errors: errorTracker.getErrorSummary()
    };
  }
}

// Initialize production manager
export const productionManager = new ProductionManager();

// Auto-initialize on load
if (typeof window !== 'undefined') {
  window.addEventListener('load', () => {
    productionManager.initialize();
  });
}

export default productionManager;