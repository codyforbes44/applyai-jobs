/**
 * Event Optimization Utilities
 * Provides debounced, throttled, and optimized event handlers
 */

/**
 * Debounce function - Execute after delay of inactivity
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number = 300
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  
  return function(this: any, ...args: Parameters<T>) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
}

/**
 * Throttle function - Execute at most once per interval
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number = 100
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  
  return function(this: any, ...args: Parameters<T>) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * Request Animation Frame throttle
 */
export function rafThrottle<T extends (...args: any[]) => any>(
  func: T
): (...args: Parameters<T>) => void {
  let rafId: number | null = null;
  
  return function(this: any, ...args: Parameters<T>) {
    if (rafId !== null) return;
    
    rafId = requestAnimationFrame(() => {
      func.apply(this, args);
      rafId = null;
    });
  };
}

/**
 * Passive event listener options
 */
export const passiveEventOptions: AddEventListenerOptions = {
  passive: true,
  capture: false
};

/**
 * Add optimized scroll listener
 */
export function addScrollListener(
  callback: EventListener,
  options: { throttle?: boolean; passive?: boolean } = {}
): () => void {
  const { throttle: shouldThrottle = true, passive = true } = options;
  
  const optimizedCallback = shouldThrottle 
    ? rafThrottle(callback as any) 
    : callback;
  
  const eventOptions: AddEventListenerOptions = {
    passive,
    capture: false
  };
  
  window.addEventListener('scroll', optimizedCallback, eventOptions);
  
  return () => window.removeEventListener('scroll', optimizedCallback);
}

/**
 * Add optimized resize listener
 */
export function addResizeListener(
  callback: EventListener,
  debounceDelay: number = 150
): () => void {
  const debouncedCallback = debounce(callback as any, debounceDelay);
  
  window.addEventListener('resize', debouncedCallback, passiveEventOptions);
  
  return () => window.removeEventListener('resize', debouncedCallback);
}

/**
 * Request Idle Callback with fallback
 */
export function requestIdleCallbackPolyfill(
  callback: IdleRequestCallback,
  options?: IdleRequestOptions
): number {
  if ('requestIdleCallback' in window) {
    return window.requestIdleCallback(callback, options);
  }
  
  // Fallback for browsers without requestIdleCallback
  return setTimeout(() => {
    const start = Date.now();
    callback({
      didTimeout: false,
      timeRemaining: () => Math.max(0, 50 - (Date.now() - start))
    });
  }, 1) as unknown as number;
}

/**
 * Cancel Idle Callback with fallback
 */
export function cancelIdleCallbackPolyfill(id: number): void {
  if ('cancelIdleCallback' in window) {
    window.cancelIdleCallback(id);
  } else {
    clearTimeout(id);
  }
}

/**
 * Execute function during idle time
 */
export function runWhenIdle<T extends (...args: any[]) => any>(
  func: T,
  timeout: number = 2000
): void {
  requestIdleCallbackPolyfill(
    () => func(),
    { timeout }
  );
}
