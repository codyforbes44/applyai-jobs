// Analytics type definitions

export interface AnalyticsEvent {
  event: string;
  props?: Record<string, unknown>;
  timestamp?: number;
  userId?: string;
  sessionId?: string;
}

export interface AnalyticsProvider {
  track: (event: string, props?: Record<string, unknown>) => void;
  identify: (userId: string, traits?: Record<string, unknown>) => void;
  page: (name: string, props?: Record<string, unknown>) => void;
  reset: () => void;
}

export interface DataLayerEvent {
  event: string;
  ts: number;
  [key: string]: unknown;
}

declare global {
  interface Window {
    dataLayer?: DataLayerEvent[];
  }
}