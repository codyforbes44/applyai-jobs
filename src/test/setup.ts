import '@testing-library/jest-dom';
import { beforeAll, afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Mock global objects
beforeAll(() => {
  // Mock IntersectionObserver
  global.IntersectionObserver = vi.fn().mockImplementation(() => ({
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn(),
  }));

  // Mock ResizeObserver
  global.ResizeObserver = vi.fn().mockImplementation(() => ({
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn(),
  }));

  // Mock PerformanceObserver
  const MockPerformanceObserver = vi.fn().mockImplementation(() => ({
    observe: vi.fn(),
    disconnect: vi.fn(),
    takeRecords: vi.fn(() => []),
  }));
  Object.defineProperty(MockPerformanceObserver, 'supportedEntryTypes', {
    value: ['navigation', 'resource', 'paint'],
    writable: false
  });
  global.PerformanceObserver = MockPerformanceObserver as any;

  // Mock matchMedia
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(), // deprecated
      removeListener: vi.fn(), // deprecated
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });

  // Mock localStorage
  const localStorageMock = {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
    clear: vi.fn(),
    length: 0,
    key: vi.fn(),
  };
  Object.defineProperty(window, 'localStorage', {
    value: localStorageMock,
  });

  // Mock sessionStorage
  Object.defineProperty(window, 'sessionStorage', {
    value: localStorageMock,
  });

  // Mock HTMLMediaElement
  Object.defineProperty(HTMLMediaElement.prototype, 'play', {
    writable: true,
    value: vi.fn().mockImplementation(() => Promise.resolve()),
  });

  Object.defineProperty(HTMLMediaElement.prototype, 'pause', {
    writable: true,
    value: vi.fn(),
  });

  // Mock URL.createObjectURL
  Object.defineProperty(URL, 'createObjectURL', {
    writable: true,
    value: vi.fn(() => 'mocked-url'),
  });

  Object.defineProperty(URL, 'revokeObjectURL', {
    writable: true,
    value: vi.fn(),
  });

  // Mock fetch
  global.fetch = vi.fn();

  // Mock console methods for cleaner test output
  const originalError = console.error;
  console.error = (...args: any[]) => {
    // Ignore React warnings in tests
    if (
      typeof args[0] === 'string' &&
      args[0].includes('Warning: ReactDOM.render is no longer supported')
    ) {
      return;
    }
    originalError(...args);
  };

  // Mock performance.now for consistent testing
  const originalNow = performance.now;
  performance.now = vi.fn(() => Date.now());

  // Mock crypto for random ID generation
  Object.defineProperty(global, 'crypto', {
    value: {
      randomUUID: vi.fn(() => 'test-uuid-123'),
      getRandomValues: vi.fn((arr: any) => {
        for (let i = 0; i < arr.length; i++) {
          arr[i] = Math.floor(Math.random() * 256);
        }
        return arr;
      }),
    },
  });
});

// Add custom matchers
const { expect } = await import('vitest');

expect.extend({
  toBeAccessible(received) {
    const pass = received && (
      received.hasAttribute('aria-label') ||
      received.hasAttribute('aria-labelledby') ||
      received.hasAttribute('role') ||
      received.textContent
    );

    if (pass) {
      return {
        message: () => `expected element not to be accessible`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected element to be accessible (have aria-label, aria-labelledby, role, or text content)`,
        pass: false,
      };
    }
  },

  toHaveLoadingState(received) {
    const hasLoadingIndicator = 
      received.querySelector('[role="status"]') ||
      received.querySelector('[data-testid="loading-spinner"]') ||
      received.textContent?.includes('Loading') ||
      received.textContent?.includes('loading');

    if (hasLoadingIndicator) {
      return {
        message: () => `expected element not to have loading state`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected element to have loading state indicator`,
        pass: false,
      };
    }
  },

  toHaveErrorState(received, expectedMessage?: string) {
    const errorElement = 
      received.querySelector('[role="alert"]') ||
      received.querySelector('[data-testid="error-message"]');

    const hasErrorState = errorElement || 
      received.textContent?.includes('Error') ||
      received.textContent?.includes('error');

    if (hasErrorState) {
      if (expectedMessage && !received.textContent?.includes(expectedMessage)) {
        return {
          message: () => `expected error message to include "${expectedMessage}"`,
          pass: false,
        };
      }
      return {
        message: () => `expected element not to have error state`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected element to have error state indicator`,
        pass: false,
      };
    }
  },
});

// Declare custom matchers for TypeScript
declare global {
  namespace Vi {
    interface AsymmetricMatchersContaining {
      toBeAccessible(): any;
      toHaveLoadingState(): any;
      toHaveErrorState(expectedMessage?: string): any;
    }
  }
}