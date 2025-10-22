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
  // Map legacy event names to new interview-focused names
  const eventMap: Record<string, string> = {
    'apply_start': 'interview_start',
    'apply_submit': 'interview_complete',
    'apply_abandoned': 'interview_abandoned',
  };
  
  const mappedEventName = eventMap[eventName] || eventName;
  console.log('Event tracked:', mappedEventName, properties);
};

// Alias for trackEvent to maintain compatibility
export const track = trackEvent;
