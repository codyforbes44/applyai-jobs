import { useCallback, useRef, useEffect } from 'react';
import { logger } from '@/utils/logger';

interface PerformanceMetric {
  name: string;
  value: number;
  timestamp: number;
  tags?: Record<string, string>;
}

interface ComponentMetrics {
  renderCount: number;
  averageRenderTime: number;
  lastRenderTime: number;
  mountTime: number;
  unmountTime?: number;
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private componentMetrics = new Map<string, ComponentMetrics>();
  private observers: PerformanceObserver[] = [];

  constructor() {
    this.initializeObservers();
  }

  private initializeObservers() {
    // Monitor navigation timing
    if ('PerformanceObserver' in window) {
      const navigationObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach(entry => {
          if (entry.entryType === 'navigation') {
            const navEntry = entry as any;
            this.recordMetric('navigation.domContentLoaded', navEntry.domContentLoadedEventEnd - navEntry.domContentLoadedEventStart);
            this.recordMetric('navigation.loadComplete', navEntry.loadEventEnd - navEntry.loadEventStart);
            this.recordMetric('navigation.domInteractive', navEntry.domInteractive - navEntry.navigationStart);
          }
        });
      });

      try {
        navigationObserver.observe({ entryTypes: ['navigation'] });
        this.observers.push(navigationObserver);
      } catch (error) {
        logger.warn('Navigation observer not supported', { error });
      }

      // Monitor resource loading
      const resourceObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach(entry => {
          if (entry.entryType === 'resource') {
            const resourceType = (entry as PerformanceResourceTiming).initiatorType;
            this.recordMetric(`resource.${resourceType}`, entry.duration, {
              name: entry.name,
              size: (entry as PerformanceResourceTiming).transferSize?.toString() || '0'
            });
          }
        });
      });

      try {
        resourceObserver.observe({ entryTypes: ['resource'] });
        this.observers.push(resourceObserver);
      } catch (error) {
        logger.warn('Resource observer not supported', { error });
      }

      // Monitor largest contentful paint
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        if (lastEntry) {
          this.recordMetric('performance.lcp', lastEntry.startTime);
        }
      });

      try {
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
        this.observers.push(lcpObserver);
      } catch (error) {
        logger.warn('LCP observer not supported', { error });
      }

      // Monitor first input delay
      const fidObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach(entry => {
          this.recordMetric('performance.fid', (entry as any).processingStart - entry.startTime);
        });
      });

      try {
        fidObserver.observe({ entryTypes: ['first-input'] });
        this.observers.push(fidObserver);
      } catch (error) {
        logger.warn('FID observer not supported', { error });
      }
    }
  }

  recordMetric(name: string, value: number, tags?: Record<string, string>) {
    const metric: PerformanceMetric = {
      name,
      value,
      timestamp: Date.now(),
      tags,
    };

    this.metrics.push(metric);

    // Keep only recent metrics (last 1000)
    if (this.metrics.length > 1000) {
      this.metrics = this.metrics.slice(-1000);
    }

    logger.debug('Performance metric recorded', metric);
  }

  recordComponentMetric(componentName: string, renderTime: number) {
    const existing = this.componentMetrics.get(componentName);
    
    if (existing) {
      const newRenderCount = existing.renderCount + 1;
      const newAverageRenderTime = (existing.averageRenderTime * existing.renderCount + renderTime) / newRenderCount;
      
      this.componentMetrics.set(componentName, {
        ...existing,
        renderCount: newRenderCount,
        averageRenderTime: newAverageRenderTime,
        lastRenderTime: renderTime,
      });
    } else {
      this.componentMetrics.set(componentName, {
        renderCount: 1,
        averageRenderTime: renderTime,
        lastRenderTime: renderTime,
        mountTime: Date.now(),
      });
    }
  }

  getMetrics(name?: string, timeRange?: number): PerformanceMetric[] {
    let filtered = this.metrics;

    if (name) {
      filtered = filtered.filter(metric => metric.name.includes(name));
    }

    if (timeRange) {
      const cutoff = Date.now() - timeRange;
      filtered = filtered.filter(metric => metric.timestamp > cutoff);
    }

    return filtered;
  }

  getComponentMetrics(componentName?: string): Map<string, ComponentMetrics> | ComponentMetrics | undefined {
    if (componentName) {
      return this.componentMetrics.get(componentName);
    }
    return this.componentMetrics;
  }

  getPerformanceReport() {
    const now = Date.now();
    const last5Minutes = now - 5 * 60 * 1000;

    return {
      totalMetrics: this.metrics.length,
      recentMetrics: this.metrics.filter(m => m.timestamp > last5Minutes).length,
      componentCount: this.componentMetrics.size,
      averageMetricValue: this.metrics.length ? 
        this.metrics.reduce((sum, m) => sum + m.value, 0) / this.metrics.length : 0,
      topComponents: Array.from(this.componentMetrics.entries())
        .sort(([,a], [,b]) => b.renderCount - a.renderCount)
        .slice(0, 10),
      recentMetrics: this.getMetrics(undefined, 5 * 60 * 1000),
    };
  }

  cleanup() {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
    this.metrics = [];
    this.componentMetrics.clear();
  }
}

// Global performance monitor instance
const performanceMonitor = new PerformanceMonitor();

// Performance tracking hook
export function usePerformanceTracking(componentName?: string) {
  const renderStartTime = useRef<number>(0);
  const renderCount = useRef<number>(0);

  useEffect(() => {
    if (componentName) {
      renderStartTime.current = performance.now();
      renderCount.current++;

      return () => {
        const renderTime = performance.now() - renderStartTime.current;
        performanceMonitor.recordComponentMetric(componentName, renderTime);
      };
    }
  });

  const measureAsync = useCallback(async <T>(
    operation: () => Promise<T>,
    operationName: string,
    tags?: Record<string, string>
  ): Promise<T> => {
    const startTime = performance.now();
    
    try {
      const result = await operation();
      const duration = performance.now() - startTime;
      performanceMonitor.recordMetric(`async.${operationName}`, duration, tags);
      return result;
    } catch (error) {
      const duration = performance.now() - startTime;
      performanceMonitor.recordMetric(`async.${operationName}.error`, duration, {
        ...tags,
        error: error instanceof Error ? error.message : 'unknown'
      });
      throw error;
    }
  }, []);

  const measureSync = useCallback(<T>(
    operation: () => T,
    operationName: string,
    tags?: Record<string, string>
  ): T => {
    const startTime = performance.now();
    
    try {
      const result = operation();
      const duration = performance.now() - startTime;
      performanceMonitor.recordMetric(`sync.${operationName}`, duration, tags);
      return result;
    } catch (error) {
      const duration = performance.now() - startTime;
      performanceMonitor.recordMetric(`sync.${operationName}.error`, duration, {
        ...tags,
        error: error instanceof Error ? error.message : 'unknown'
      });
      throw error;
    }
  }, []);

  const recordCustomMetric = useCallback((name: string, value: number, tags?: Record<string, string>) => {
    performanceMonitor.recordMetric(`custom.${name}`, value, tags);
  }, []);

  const getComponentStats = useCallback(() => {
    if (!componentName) return null;
    return performanceMonitor.getComponentMetrics(componentName) as ComponentMetrics | undefined;
  }, [componentName]);

  return {
    measureAsync,
    measureSync,
    recordCustomMetric,
    getComponentStats,
    renderCount: renderCount.current,
  };
}

// Core Web Vitals monitoring
export function useCoreWebVitals() {
  const vitals = useRef({
    fcp: 0, // First Contentful Paint
    lcp: 0, // Largest Contentful Paint
    fid: 0, // First Input Delay
    cls: 0, // Cumulative Layout Shift
  });

  useEffect(() => {
    // Monitor FCP
    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach(entry => {
        if (entry.name === 'first-contentful-paint') {
          vitals.current.fcp = entry.startTime;
          performanceMonitor.recordMetric('vitals.fcp', entry.startTime);
        }
      });
    });

    if ('PerformanceObserver' in window) {
      try {
        observer.observe({ entryTypes: ['paint'] });
      } catch (error) {
        logger.warn('Paint observer not supported', { error });
      }
    }

    return () => observer.disconnect();
  }, []);

  const getVitals = useCallback(() => vitals.current, []);

  const getVitalsReport = useCallback(() => {
    const current = vitals.current;
    return {
      fcp: {
        value: current.fcp,
        rating: current.fcp <= 1800 ? 'good' : current.fcp <= 3000 ? 'needs-improvement' : 'poor'
      },
      lcp: {
        value: current.lcp,
        rating: current.lcp <= 2500 ? 'good' : current.lcp <= 4000 ? 'needs-improvement' : 'poor'
      },
      fid: {
        value: current.fid,
        rating: current.fid <= 100 ? 'good' : current.fid <= 300 ? 'needs-improvement' : 'poor'
      },
      cls: {
        value: current.cls,
        rating: current.cls <= 0.1 ? 'good' : current.cls <= 0.25 ? 'needs-improvement' : 'poor'
      },
    };
  }, []);

  return {
    getVitals,
    getVitalsReport,
  };
}

// Bundle analysis utilities
export function useBundleAnalysis() {
  const analyzeChunkSizes = useCallback(() => {
    const scripts = document.querySelectorAll('script[src]');
    const styles = document.querySelectorAll('link[rel="stylesheet"]');
    
    const analysis = {
      scriptCount: scripts.length,
      styleCount: styles.length,
      scripts: Array.from(scripts).map(script => ({
        src: (script as HTMLScriptElement).src,
        async: (script as HTMLScriptElement).async,
        defer: (script as HTMLScriptElement).defer,
      })),
      styles: Array.from(styles).map(style => ({
        href: (style as HTMLLinkElement).href,
        media: (style as HTMLLinkElement).media,
      })),
    };

    logger.info('Bundle analysis completed', analysis);
    return analysis;
  }, []);

  const checkUnusedAssets = useCallback(() => {
    // This is a simplified check - in practice, you'd want more sophisticated analysis
    const images = document.querySelectorAll('img');
    const unusedImages = Array.from(images).filter(img => {
      const rect = img.getBoundingClientRect();
      return rect.width === 0 || rect.height === 0;
    });

    return {
      totalImages: images.length,
      unusedImages: unusedImages.length,
      unusedImageSources: unusedImages.map(img => img.src),
    };
  }, []);

  return {
    analyzeChunkSizes,
    checkUnusedAssets,
  };
}

// Export global performance monitor for advanced usage
export { performanceMonitor };
