
// Analytics utilities for tracking user interactions and page views

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}

export const initializeAnalytics = () => {
  // Initialize analytics if needed
  console.log('Analytics initialized');
};

export const trackPageView = (path?: string) => {
  // Track page view
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('config', 'GA_MEASUREMENT_ID', {
      page_path: path || window.location.pathname,
    });
  }
};

export const trackEvent = (eventName: string, parameters?: Record<string, any>) => {
  // Track custom events
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', eventName, parameters);
  }
};

// Alias for trackEvent to maintain compatibility
export const track = trackEvent;
