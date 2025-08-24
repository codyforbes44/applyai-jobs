import { logger } from './logger';
import type { AnalyticsEvent, DataLayerEvent } from '@/types/analytics';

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
  } catch (error) {
    logger.error("Analytics tracking failed", { event, props, error });
  }
}
