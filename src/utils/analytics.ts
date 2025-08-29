import { logger } from './logger';
import { supabase } from '@/integrations/supabase/client';
import type { AnalyticsEvent, DataLayerEvent } from '@/types/analytics';

// Session management
function getOrCreateSessionId(): string {
  try {
    const KEY = 'app_session_id';
    let sid = localStorage.getItem(KEY);
    if (!sid) {
      sid = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(KEY, sid);
    }
    return sid;
  } catch {
    // Fallback if localStorage unavailable
    return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  }
}

// Gather device/browser info
function getClientInfo() {
  if (typeof window === 'undefined') return {};
  const ua = navigator.userAgent || 'unknown';
  const screenRes = `${window.screen?.width || 0}x${window.screen?.height || 0}`;
  const language = navigator.language || (navigator as any).userLanguage;
  return {
    user_agent: ua,
    screen_resolution: screenRes,
    browser: parseBrowser(ua),
    os: parseOS(ua),
    device_type: /Mobi|Android/i.test(ua) ? 'mobile' : 'desktop',
    language,
  };
}

function parseBrowser(ua: string) {
  if (/chrome|crios|crmo/i.test(ua)) return 'Chrome';
  if (/firefox|fxios/i.test(ua)) return 'Firefox';
  if (/safari/i.test(ua) && !/chrome|crios|crmo/i.test(ua)) return 'Safari';
  if (/edg/i.test(ua)) return 'Edge';
  return 'Unknown';
}

function parseOS(ua: string) {
  if (/windows nt/i.test(ua)) return 'Windows';
  if (/android/i.test(ua)) return 'Android';
  if (/iphone|ipad|ipod/i.test(ua)) return 'iOS';
  if (/mac os x/i.test(ua)) return 'macOS';
  if (/linux/i.test(ua)) return 'Linux';
  return 'Unknown';
}

// Async get user id (no hooks here)
async function getCurrentUserId(): Promise<string | null> {
  try {
    const { data } = await supabase.auth.getUser();
    return data.user?.id ?? null;
  } catch {
    return null;
  }
}

// Insert analytics event to Supabase
async function insertAnalyticsEvent(payload: Record<string, unknown>) {
  try {
    const { error } = await supabase.from('analytics_events').insert(payload as any);
    if (error && import.meta.env.DEV) {
      console.warn('[analytics] insert error:', error.message);
    }
  } catch (e) {
    if (import.meta.env.DEV) console.warn('[analytics] insert exception:', e);
  }
}

// Insert performance metric
async function insertPerformanceMetric(payload: Record<string, unknown>) {
  try {
    const { error } = await supabase.from('performance_metrics').insert(payload as any);
    if (error && import.meta.env.DEV) {
      console.warn('[perf] insert error:', error.message);
    }
  } catch (e) {
    if (import.meta.env.DEV) console.warn('[perf] insert exception:', e);
  }
}

// Insert error log
async function insertErrorLog(payload: Record<string, unknown>) {
  try {
    const { error } = await supabase.from('error_logs').insert(payload as any);
    if (error && import.meta.env.DEV) {
      console.warn('[errors] insert error:', error.message);
    }
  } catch (e) {
    if (import.meta.env.DEV) console.warn('[errors] insert exception:', e);
  }
}

export function track(event: string, props?: Record<string, unknown>): void {
  try {
    if (typeof window !== "undefined") {
      // Basic dataLayer pattern
      window.dataLayer = window.dataLayer || [];
      const eventData: DataLayerEvent = { event, ...props, ts: Date.now() };
      window.dataLayer.push(eventData);
    }
    if (import.meta.env.DEV) {
      logger.debug("[analytics]", { event, props: props || {} });
    }

    // Also persist to Supabase
    const session_id = getOrCreateSessionId();
    const client = getClientInfo();
    // Fire-and-forget (no await)
    getCurrentUserId().then((user_id) => {
      insertAnalyticsEvent({
        session_id,
        user_id,
        event_type: event,
        event_category: (props?.category as string) || 'interaction',
        event_action: (props?.action as string) || undefined,
        event_label: (props?.label as string) || undefined,
        event_value: (props?.value as number) || undefined,
        page_url: typeof window !== 'undefined' ? window.location.href : undefined,
        referrer: typeof document !== 'undefined' ? document.referrer : undefined,
        ...client,
        properties: props || {},
        timestamp: new Date().toISOString(),
      });
    });
  } catch (error) {
    logger.error("Analytics tracking failed", { event, props, error });
  }
}

// Auto-initialize SPA analytics and performance metrics
function initHistoryListeners() {
  if (typeof window === 'undefined') return;
  const session_id = getOrCreateSessionId();

  // Patch pushState/replaceState to detect navigation
  const wrap = (type: 'pushState' | 'replaceState') => {
    const orig = history[type];
    return function (this: History) {
      const ret = (orig as any).apply(this, arguments as any);
      track('page_view', { category: 'navigation' });
      return ret;
    };
  };

  try {
    history.pushState = wrap('pushState') as any;
    history.replaceState = wrap('replaceState') as any;
  } catch {
    // ignore
  }

  window.addEventListener('popstate', () => {
    track('page_view', { category: 'navigation' });
  });

  // Initial pageview
  track('page_view', { category: 'navigation' });

  // Link click tracking (basic)
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const link = target?.closest?.('a');
    if (link && (link as HTMLAnchorElement).href) {
      track('link_click', {
        category: 'interaction',
        label: (link as HTMLAnchorElement).href,
      });
    }
  });

  if (import.meta.env.DEV) {
    console.log('[analytics] Initialized, session:', session_id);
  }
}

function observePerformance() {
  if (typeof window === 'undefined' || typeof PerformanceObserver === 'undefined') return;
  const session_id = getOrCreateSessionId();
  const page_url = typeof window !== 'undefined' ? window.location.href : undefined;
  const client = getClientInfo();

  // Helper to send metric
  const sendMetric = (metric_name: string, metric_value: number, unit?: string, metadata?: Record<string, unknown>) => {
    getCurrentUserId().then((user_id) => {
      insertPerformanceMetric({
        session_id,
        user_id,
        metric_name,
        metric_value,
        metric_unit: unit,
        page_url,
        ...client,
        metadata: metadata || {},
        timestamp: new Date().toISOString(),
      });
    });
  };

  // FCP
  try {
    const paintObserver = new PerformanceObserver((list) => {
      list.getEntries().forEach((entry) => {
        if (entry.name === 'first-contentful-paint') {
          sendMetric('FCP', entry.startTime, 'ms');
        }
      });
    });
    paintObserver.observe({ type: 'paint', buffered: true });
  } catch { /* not supported */ }

  // LCP
  try {
    const lcpObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const last = entries[entries.length - 1] as any;
      if (last) {
        sendMetric('LCP', last.startTime, 'ms');
      }
    });
    lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
  } catch { /* not supported */ }

  // CLS
  try {
    let cls = 0;
    const clsObserver = new PerformanceObserver((list) => {
      list.getEntries().forEach((entry: any) => {
        if (!entry.hadRecentInput) {
          cls += entry.value;
          sendMetric('CLS', cls);
        }
      });
    });
    clsObserver.observe({ type: 'layout-shift', buffered: true as any });
  } catch { /* not supported */ }

  // FID
  try {
    const fidObserver = new PerformanceObserver((list) => {
      const first = list.getEntries()[0] as any;
      if (first && first.processingStart) {
        const fid = first.processingStart - first.startTime;
        sendMetric('FID', fid, 'ms');
      }
    });
    fidObserver.observe({ type: 'first-input', buffered: true as any });
  } catch { /* not supported */ }

  // TTFB via navigation timing
  try {
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    if (nav) {
      const ttfb = nav.responseStart - nav.requestStart;
      sendMetric('TTFB', ttfb, 'ms', {
        transferSize: (nav as any).transferSize,
        encodedBodySize: (nav as any).encodedBodySize,
        decodedBodySize: (nav as any).decodedBodySize,
      });
    }
  } catch { /* ignore */ }

  if (import.meta.env.DEV) {
    console.log('[perf] Observers initialized');
  }
}

function initErrorReporting() {
  if (typeof window === 'undefined') return;
  const session_id = getOrCreateSessionId();

  window.addEventListener('error', (event) => {
    const client = getClientInfo();
    getCurrentUserId().then((user_id) => {
      insertErrorLog({
        user_id,
        session_id,
        error_type: 'window_error',
        error_message: (event.error?.message || event.message || 'Unknown error')?.toString().slice(0, 1000),
        error_stack: event.error?.stack?.toString().slice(0, 5000),
        page_url: window.location.href,
        ...client,
        severity: 'error',
        context: {
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
        },
      });
    });
  });

  window.addEventListener('unhandledrejection', (event) => {
    const client = getClientInfo();
    const reason = (event as PromiseRejectionEvent).reason;
    getCurrentUserId().then((user_id) => {
      insertErrorLog({
        user_id,
        session_id,
        error_type: 'unhandledrejection',
        error_message: (reason?.message || String(reason) || 'Unknown rejection')?.toString().slice(0, 1000),
        error_stack: reason?.stack?.toString().slice(0, 5000),
        page_url: window.location.href,
        ...client,
        severity: 'error',
        context: {},
      });
    });
  });

  if (import.meta.env.DEV) {
    console.log('[errors] Global handlers attached');
  }
}

// Public helper to manually record a performance metric
export function recordPerformanceMetric(name: string, value: number, unit?: string, metadata?: Record<string, unknown>) {
  const session_id = getOrCreateSessionId();
  const page_url = typeof window !== 'undefined' ? window.location.href : undefined;
  const client = getClientInfo();
  getCurrentUserId().then((user_id) => {
    insertPerformanceMetric({
      session_id,
      user_id,
      metric_name: name,
      metric_value: value,
      metric_unit: unit,
      page_url,
      ...client,
      metadata: metadata || {},
      timestamp: new Date().toISOString(),
    });
  });
}

// Export functions needed by App.tsx
export function trackPageView() {
  track('page_view', { category: 'navigation' });
}

export function initializeAnalytics() {
  try {
    if (typeof window === 'undefined') return;
    initHistoryListeners();
    observePerformance();
    initErrorReporting();
  } catch (e) {
    if (import.meta.env.DEV) console.warn('[analytics] init failed', e);
  }
}

// Initialize once on module load (keep this for backward compatibility)
(function init() {
  try {
    if (typeof window === 'undefined') return;
    initHistoryListeners();
    observePerformance();
    initErrorReporting();
  } catch (e) {
    if (import.meta.env.DEV) console.warn('[analytics] init failed', e);
  }
})();
