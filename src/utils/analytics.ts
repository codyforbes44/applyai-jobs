/**
 * Analytics - Facade to Unified Monitoring System
 * 
 * @deprecated Use @/utils/monitoring directly
 */

import { logger, monitoring } from './monitoring';

export const initializeAnalytics = () => {
  monitoring.initialize();
  logger.info('Analytics initialized');
};

export const trackPageView = (page?: string) => {
  monitoring.trackEvent({
    event: 'page_view',
    properties: {
      page_path: page || window.location.pathname,
      page_title: document.title
    }
  });
};

export const trackEvent = (eventName: string, properties?: Record<string, any>) => {
  // Map legacy event names to new interview-focused names
  const eventMap: Record<string, string> = {
    'apply_start': 'interview_start',
    'apply_submit': 'interview_complete',
    'apply_abandoned': 'interview_abandoned',
  };
  
  const mappedEventName = eventMap[eventName] || eventName;
  monitoring.trackEvent({
    event: mappedEventName,
    properties
  });
};

// Alias for trackEvent to maintain compatibility
export const track = trackEvent;
