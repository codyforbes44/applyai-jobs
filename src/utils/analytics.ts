export type AnalyticsEvent = {
  event: string;
  props?: Record<string, any>;
};

export function track(event: string, props?: Record<string, any>) {
  try {
    if (typeof window !== "undefined") {
      // Basic dataLayer pattern
      (window as any).dataLayer = (window as any).dataLayer || [];
      (window as any).dataLayer.push({ event, ...props, ts: Date.now() });
    }
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.debug("[analytics]", event, props || {});
    }
  } catch (e) {
    // swallow
  }
}
