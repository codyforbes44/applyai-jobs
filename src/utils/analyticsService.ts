/**
 * Analytics Service - Facade to Unified Monitoring System
 * 
 * @deprecated Use @/utils/monitoring directly for better integration
 */

import { supabase } from "@/integrations/supabase/client";
import { logger, monitoring } from './monitoring';

interface AnalyticsEvent {
  eventName: string;
  properties?: Record<string, any>;
  userProperties?: Record<string, any>;
}

interface ConsentState {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
}

class AnalyticsService {
  private consent: ConsentState = {
    necessary: true,
    analytics: false,
    marketing: false
  };

  private sessionId: string;
  private initialized = false;

  constructor() {
    this.sessionId = this.getOrCreateSessionId();
    this.loadConsent();
  }

  private getOrCreateSessionId(): string {
    let sessionId = sessionStorage.getItem('analytics_session_id');
    if (!sessionId) {
      sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      sessionStorage.setItem('analytics_session_id', sessionId);
    }
    return sessionId;
  }

  private async loadConsent() {
    try {
      const storedConsent = localStorage.getItem('cookie_consent');
      if (storedConsent) {
        this.consent = JSON.parse(storedConsent);
      }
    } catch (error) {
      console.warn('Failed to load consent preferences:', error);
    }
  }

  public async updateConsent(consent: Partial<ConsentState>) {
    this.consent = { ...this.consent, ...consent };
    localStorage.setItem('cookie_consent', JSON.stringify(this.consent));

    // Store consent in database
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      await supabase.from('cookie_consent' as any).insert({
        user_id: user?.id,
        session_id: this.sessionId,
        necessary: this.consent.necessary,
        analytics: this.consent.analytics,
        marketing: this.consent.marketing,
        consent_version: '1.0'
      });
    } catch (error) {
      console.warn('Failed to store consent:', error);
    }
  }

  public getConsent(): ConsentState {
    return { ...this.consent };
  }

  public async trackEvent(event: AnalyticsEvent) {
    // Only track if analytics consent is given
    if (!this.consent.analytics) {
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();

      // Use unified monitoring system
      monitoring.trackEvent({
        event: event.eventName,
        properties: {
          ...event.properties,
          ...event.userProperties,
          user_id: user?.id,
          session_id: this.sessionId
        }
      });

      // Store in our database
      await supabase.from('analytics_events' as any).insert({
        event_type: event.eventName,
        event_category: event.eventName,
        user_id: user?.id,
        session_id: this.sessionId,
        event_properties: event.properties || {},
        user_properties: event.userProperties || {},
        page_url: window.location.href,
        referrer: document.referrer,
        user_agent: navigator.userAgent
      });

      logger.debug(`Analytics event tracked: ${event.eventName}`, {
        event: event.eventName,
        properties: event.properties
      });
    } catch (error) {
      logger.error('Failed to track event', { 
        error: error instanceof Error ? error.message : 'Unknown error',
        event: event.eventName 
      });
      monitoring.captureError({
        name: 'AnalyticsError',
        message: `Failed to track event: ${event.eventName}`,
        severity: 'low',
        category: 'analytics'
      });
    }
  }

  // Convenience methods for common events
  public trackPageView(pagePath?: string) {
    this.trackEvent({
      eventName: 'page_view',
      properties: {
        page_path: pagePath || window.location.pathname,
        page_title: document.title
      }
    });
  }

  public trackUserAction(action: string, properties?: Record<string, any>) {
    this.trackEvent({
      eventName: 'user_action',
      properties: {
        action,
        ...properties
      }
    });
  }

  public trackConversion(type: string, value?: number) {
    this.trackEvent({
      eventName: 'conversion',
      properties: {
        conversion_type: type,
        value
      }
    });
  }

  public trackError(errorType: string, errorMessage: string) {
    // Always track errors regardless of consent (legitimate interest)
    monitoring.captureError({
      name: errorType,
      message: errorMessage,
      severity: 'medium',
      category: 'application'
    });
  }

  public async identify(userId: string, properties?: Record<string, any>) {
    if (!this.consent.analytics) return;

    this.trackEvent({
      eventName: 'user_identified',
      userProperties: {
        user_id: userId,
        ...properties
      }
    });
  }
}

export const analyticsService = new AnalyticsService();
export default analyticsService;
