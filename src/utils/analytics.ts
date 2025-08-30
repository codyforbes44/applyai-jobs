
// Analytics utility functions
export const initializeAnalytics = () => {
  // Initialize analytics tracking
  console.log('Analytics initialized');
};

export const trackPageView = (page?: string) => {
  // Track page view
  console.log('Page view tracked:', page || window.location.pathname);
};

export const trackEvent = (eventName: string, properties?: Record<string, any>) => {
  // Track custom event
  console.log('Event tracked:', eventName, properties);
};

// Alias for trackEvent to maintain compatibility
export const track = trackEvent;
