interface PerformanceMetrics {
  id: string;
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  timestamp: number;
}

interface WebVital {
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  delta: number;
  entries: PerformanceEntry[];
}

class PerformanceMonitor {
  private metrics: PerformanceMetrics[] = [];
  private isEnabled = true;
  private observer?: PerformanceObserver;

  constructor() {
    this.init();
  }

  private init() {
    if (typeof window === 'undefined') return;

    // Initialize Web Vitals monitoring
    this.initWebVitals();
    
    // Monitor long tasks
    this.initLongTaskObserver();
    
    // Monitor navigation
    this.initNavigationObserver();
    
    // Monitor resource loading
    this.initResourceObserver();
  }

  private initWebVitals() {
    // FCP - First Contentful Paint
    this.observePerformanceEntry('paint', (entries) => {
      const fcpEntry = entries.find(entry => entry.name === 'first-contentful-paint');
      if (fcpEntry) {
        this.recordMetric('FCP', fcpEntry.startTime, this.getRating('FCP', fcpEntry.startTime));
      }
    });

    // LCP - Largest Contentful Paint
    this.observePerformanceEntry('largest-contentful-paint', (entries) => {
      const lastEntry = entries[entries.length - 1];
      if (lastEntry) {
        this.recordMetric('LCP', lastEntry.startTime, this.getRating('LCP', lastEntry.startTime));
      }
    });

    // CLS - Cumulative Layout Shift
    this.observePerformanceEntry('layout-shift', (entries) => {
      let clsValue = 0;
      entries.forEach((entry: any) => {
        if (!entry.hadRecentInput) {
          clsValue += entry.value;
        }
      });
      this.recordMetric('CLS', clsValue, this.getRating('CLS', clsValue));
    });

    // FID - First Input Delay (via event timing)
    this.observePerformanceEntry('first-input', (entries) => {
      const firstInput = entries[0] as any;
      if (firstInput && firstInput.processingStart) {
        const fid = firstInput.processingStart - firstInput.startTime;
        this.recordMetric('FID', fid, this.getRating('FID', fid));
      }
    });
  }

  private initLongTaskObserver() {
    this.observePerformanceEntry('longtask', (entries) => {
      entries.forEach((entry) => {
        this.recordMetric('Long Task', entry.duration, 'poor');
        console.warn(`Long task detected: ${entry.duration}ms`);
      });
    });
  }

  private initNavigationObserver() {
    this.observePerformanceEntry('navigation', (entries) => {
      const nav = entries[0] as PerformanceNavigationTiming;
      if (nav) {
        const ttfb = nav.responseStart - nav.requestStart;
        this.recordMetric('TTFB', ttfb, this.getRating('TTFB', ttfb));
        
        const domContentLoaded = nav.domContentLoadedEventEnd - nav.fetchStart;
        this.recordMetric('DCL', domContentLoaded, this.getRating('DCL', domContentLoaded));
      }
    });
  }

  private initResourceObserver() {
    this.observePerformanceEntry('resource', (entries) => {
      entries.forEach((entry: PerformanceResourceTiming) => {
        if (entry.duration > 1000) { // Resources taking > 1s
          console.warn(`Slow resource: ${entry.name} (${entry.duration}ms)`);
        }
      });
    });
  }

  private observePerformanceEntry(type: string, callback: (entries: PerformanceEntry[]) => void) {
    try {
      if ('PerformanceObserver' in window) {
        const observer = new PerformanceObserver((list) => {
          callback(list.getEntries());
        });
        observer.observe({ type, buffered: true });
      }
    } catch (error) {
      console.warn(`Performance observer for ${type} not supported`);
    }
  }

  private getRating(metric: string, value: number): 'good' | 'needs-improvement' | 'poor' {
    const thresholds = {
      FCP: [1800, 3000],
      LCP: [2500, 4000],
      FID: [100, 300],
      CLS: [0.1, 0.25],
      TTFB: [800, 1800],
      DCL: [2000, 4000]
    };

    const threshold = thresholds[metric as keyof typeof thresholds];
    if (!threshold) return 'good';

    if (value <= threshold[0]) return 'good';
    if (value <= threshold[1]) return 'needs-improvement';
    return 'poor';
  }

  private recordMetric(name: string, value: number, rating: 'good' | 'needs-improvement' | 'poor') {
    const metric: PerformanceMetrics = {
      id: `${name}-${Date.now()}`,
      name,
      value: Math.round(value * 100) / 100,
      rating,
      timestamp: Date.now()
    };

    this.metrics.push(metric);
    this.sendMetric(metric);
  }

  private async sendMetric(metric: PerformanceMetrics) {
    if (!this.isEnabled) return;

    try {
      // Send to analytics endpoint or console log for development
      if (process.env.NODE_ENV === 'development') {
        console.log('Performance Metric:', metric);
      } else {
        // In production, send to your analytics service
        await fetch('/api/analytics/performance', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(metric)
        });
      }
    } catch (error) {
      console.warn('Failed to send performance metric:', error);
    }
  }

  public getMetrics(): PerformanceMetrics[] {
    return [...this.metrics];
  }

  public getMetricsByName(name: string): PerformanceMetrics[] {
    return this.metrics.filter(metric => metric.name === name);
  }

  public getSummary() {
    const summary = {
      total: this.metrics.length,
      good: this.metrics.filter(m => m.rating === 'good').length,
      needsImprovement: this.metrics.filter(m => m.rating === 'needs-improvement').length,
      poor: this.metrics.filter(m => m.rating === 'poor').length
    };

    return {
      ...summary,
      score: summary.total > 0 ? Math.round((summary.good / summary.total) * 100) : 0
    };
  }

  public disable() {
    this.isEnabled = false;
    if (this.observer) {
      this.observer.disconnect();
    }
  }

  public enable() {
    this.isEnabled = true;
    this.init();
  }

  // Memory usage monitoring
  public getMemoryInfo() {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      return {
        usedJSHeapSize: Math.round(memory.usedJSHeapSize / 1048576), // MB
        totalJSHeapSize: Math.round(memory.totalJSHeapSize / 1048576), // MB
        jsHeapSizeLimit: Math.round(memory.jsHeapSizeLimit / 1048576) // MB
      };
    }
    return null;
  }

  // Bundle size analysis
  public analyzeBundleSize() {
    const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    const scripts = resources.filter(r => r.name.includes('.js'));
    const styles = resources.filter(r => r.name.includes('.css'));

    return {
      scripts: {
        count: scripts.length,
        totalSize: scripts.reduce((sum, script) => sum + (script.transferSize || 0), 0),
        largestScript: scripts.reduce((largest, script) => 
          (script.transferSize || 0) > (largest?.transferSize || 0) ? script : largest, null)
      },
      styles: {
        count: styles.length,
        totalSize: styles.reduce((sum, style) => sum + (style.transferSize || 0), 0)
      }
    };
  }
}

export const performanceMonitor = new PerformanceMonitor();
export default performanceMonitor;