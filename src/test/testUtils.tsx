import { render } from '@testing-library/react';
import { screen, fireEvent, waitFor } from '@testing-library/dom';
import { renderHook, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/components/theme-provider';
import { EnhancedApplicationProvider } from '@/context/EnhancedApplicationContext';
import { AnonymousUserProvider } from '@/components/AnonymousUserProvider';
import { ReactNode } from 'react';

// Enhanced test utilities for consistent testing patterns

// Test wrapper with all providers
export function TestWrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: Infinity,
      },
    },
  });

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <EnhancedApplicationProvider>
          <AnonymousUserProvider>
            {children}
          </AnonymousUserProvider>
        </EnhancedApplicationProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

// Custom render function with providers
export function renderWithProviders(ui: React.ReactElement, options = {}) {
  return render(ui, { wrapper: TestWrapper, ...options });
}

// Hook testing utility
export function renderHookWithProviders<T>(hook: () => T) {
  return renderHook(hook, { wrapper: TestWrapper });
}

// Mock factories
export const mockUser = {
  id: 'user-123',
  email: 'test@example.com',
  role: 'jobseeker',
  profile: {
    full_name: 'Test User',
    skills: ['JavaScript', 'React'],
    experience_level: 'senior',
  },
};

export const mockJob = {
  id: 'job-123',
  title: 'Senior Developer',
  company: 'Test Company',
  location: 'Remote',
  description: 'Test job description',
  requirements: ['React', 'TypeScript'],
  benefits: ['Health Insurance', 'Remote Work'],
  salary_range: '$80k-$120k',
  job_type: 'full-time',
  status: 'active',
  created_at: new Date().toISOString(),
  application_count: 5,
};

export const mockRecommendation = {
  id: 'rec-123',
  match_score: 85,
  reasons: ['Strong React skills', 'Experience level match'],
  jobs: mockJob,
};

// Assertion helpers
export const assertions = {
  // Check if element exists and is visible
  expectVisible: (element: HTMLElement | null) => {
    expect(element).toBeInTheDocument();
    expect(element).toBeVisible();
  },

  // Check if loading state is properly displayed
  expectLoading: () => {
    const loadingElement = screen.getByRole('status') || 
                          screen.getByText(/loading/i) ||
                          screen.getByTestId('loading-spinner');
    assertions.expectVisible(loadingElement);
  },

  // Check if error state is properly displayed
  expectError: (message?: string) => {
    const errorElement = screen.getByRole('alert') || screen.getByText(/error/i);
    assertions.expectVisible(errorElement);
    if (message) {
      expect(errorElement).toHaveTextContent(message);
    }
  },

  // Check if empty state is properly displayed
  expectEmpty: (message?: string) => {
    const emptyElement = screen.getByText(/no.*found/i) || 
                        screen.getByText(/empty/i) ||
                        screen.getByText(/nothing/i);
    assertions.expectVisible(emptyElement);
    if (message) {
      expect(emptyElement).toHaveTextContent(message);
    }
  },

  // Check if form validation works
  expectFormValidation: async (submitButton: HTMLElement, expectedError: string) => {
    await userEvent.click(submitButton);
    await waitFor(() => {
      const errorElement = screen.getByText(expectedError);
      assertions.expectVisible(errorElement);
    });
  },

  // Check accessibility
  expectAccessible: (element: HTMLElement) => {
    expect(element).toHaveAttribute('aria-label');
    expect(element).not.toHaveAttribute('aria-hidden', 'true');
  },
};

// Interaction helpers
export const interactions = {
  // Fill form field
  fillField: async (labelText: string, value: string) => {
    const field = screen.getByLabelText(labelText);
    await userEvent.clear(field);
    await userEvent.type(field, value);
  },

  // Click button and wait for action
  clickAndWait: async (buttonText: string, waitForText?: string) => {
    const button = screen.getByRole('button', { name: buttonText });
    await userEvent.click(button);
    
    if (waitForText) {
      await waitFor(() => {
        expect(screen.getByText(waitForText)).toBeInTheDocument();
      });
    }
  },

  // Select from dropdown
  selectOption: async (labelText: string, optionText: string) => {
    const select = screen.getByLabelText(labelText);
    await userEvent.click(select);
    
    const option = screen.getByText(optionText);
    await userEvent.click(option);
  },

  // Upload file
  uploadFile: async (inputLabelText: string, file: File) => {
    const input = screen.getByLabelText(inputLabelText) as HTMLInputElement;
    await userEvent.upload(input, file);
  },

  // Toggle checkbox/switch
  toggle: async (labelText: string) => {
    const checkbox = screen.getByLabelText(labelText);
    await userEvent.click(checkbox);
  },
};

// Mock handlers
export const mockHandlers = {
  // Mock localStorage
  mockLocalStorage: () => {
    const store: Record<string, string> = {};
    
    return {
      getItem: vi.fn((key: string) => store[key] || null),
      setItem: vi.fn((key: string, value: string) => {
        store[key] = value;
      }),
      removeItem: vi.fn((key: string) => {
        delete store[key];
      }),
      clear: vi.fn(() => {
        Object.keys(store).forEach(key => delete store[key]);
      }),
    };
  },

  // Mock fetch responses
  mockFetch: (responses: Record<string, any>) => {
    global.fetch = vi.fn((url: string) => {
      const response = responses[url] || responses['default'];
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(response),
        text: () => Promise.resolve(JSON.stringify(response)),
      } as Response);
    });
  },

  // Mock Supabase client
  mockSupabase: () => ({
    from: vi.fn(() => ({
      select: vi.fn().mockResolvedValue({ data: [], error: null }),
      insert: vi.fn().mockResolvedValue({ data: {}, error: null }),
      update: vi.fn().mockResolvedValue({ data: {}, error: null }),
      delete: vi.fn().mockResolvedValue({ data: {}, error: null }),
      eq: vi.fn().mockReturnThis(),
      in: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
    })),
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: mockUser }, error: null }),
      signInWithPassword: vi.fn().mockResolvedValue({ data: { user: mockUser }, error: null }),
      signUp: vi.fn().mockResolvedValue({ data: { user: mockUser }, error: null }),
      signOut: vi.fn().mockResolvedValue({ error: null }),
    },
    functions: {
      invoke: vi.fn().mockResolvedValue({ data: {}, error: null }),
    },
  }),

  // Mock console methods for testing
  mockConsole: () => {
    const originalConsole = { ...console };
    
    beforeEach(() => {
      console.log = vi.fn();
      console.warn = vi.fn();
      console.error = vi.fn();
    });
    
    afterEach(() => {
      Object.assign(console, originalConsole);
    });
  },
};

// Test data generators
export const generators = {
  // Generate random user
  user: (overrides: Partial<typeof mockUser> = {}) => ({
    ...mockUser,
    id: `user-${Math.random().toString(36).substr(2, 9)}`,
    ...overrides,
  }),

  // Generate random job
  job: (overrides: Partial<typeof mockJob> = {}) => ({
    ...mockJob,
    id: `job-${Math.random().toString(36).substr(2, 9)}`,
    ...overrides,
  }),

  // Generate multiple items
  jobs: (count: number, overrides: Partial<typeof mockJob> = {}) =>
    Array.from({ length: count }, (_, i) => generators.job({ 
      title: `Job ${i + 1}`,
      ...overrides 
    })),

  // Generate form data
  formData: (fields: Record<string, any> = {}) => ({
    name: 'Test User',
    email: 'test@example.com',
    message: 'Test message',
    ...fields,
  }),

  // Generate file for upload testing
  file: (name = 'test.pdf', type = 'application/pdf', size = 1024) => {
    const content = 'Test file content';
    return new File([content], name, { type, lastModified: Date.now() });
  },
};

// Snapshot testing helpers
export const snapshots = {
  // Compare component snapshot
  expectSnapshot: (component: React.ReactElement, name?: string) => {
    const { container } = renderWithProviders(component);
    expect(container.firstChild).toMatchSnapshot(name);
  },

  // Compare HTML snapshot
  expectHTMLSnapshot: (html: string, name?: string) => {
    expect(html).toMatchSnapshot(name);
  },
};

// Performance testing utilities
export const testPerformance = {
  // Measure component render time
  measureRender: async (component: React.ReactElement): Promise<number> => {
    const start = globalThis.performance.now();
    renderWithProviders(component);
    const end = globalThis.performance.now();
    return end - start;
  },

  // Measure hook execution time
  measureHook: async (hook: () => any): Promise<number> => {
    const start = globalThis.performance.now();
    renderHookWithProviders(hook);
    const end = globalThis.performance.now();
    return end - start;
  },

  // Check if render time is within acceptable range
  expectFastRender: async (component: React.ReactElement, maxTime = 100): Promise<void> => {
    const renderTime = await testPerformance.measureRender(component);
    expect(renderTime).toBeLessThan(maxTime);
  },
};

// Accessibility testing
export const a11y = {
  // Check basic accessibility requirements
  expectAccessible: (element: HTMLElement) => {
    // Check for ARIA labels
    if (element.tagName === 'BUTTON' || element.tagName === 'INPUT') {
      expect(
        element.hasAttribute('aria-label') || 
        element.hasAttribute('aria-labelledby') ||
        element.textContent
      ).toBeTruthy();
    }

    // Check for proper heading hierarchy
    if (element.tagName.match(/^H[1-6]$/)) {
      expect(element).toBeVisible();
    }

    // Check for focus management
    if (element.hasAttribute('tabindex')) {
      const tabIndex = element.getAttribute('tabindex');
      expect(parseInt(tabIndex!)).toBeGreaterThanOrEqual(-1);
    }
  },

  // Check color contrast (simplified)
  expectGoodContrast: (element: HTMLElement) => {
    const styles = window.getComputedStyle(element);
    const color = styles.color;
    const backgroundColor = styles.backgroundColor;
    
    // This is a simplified check - in practice, you'd use a proper contrast checker
    expect(color).not.toBe(backgroundColor);
  },
};

// Export everything for easy importing
export {
  render,
  screen,
  fireEvent,
  waitFor,
  renderHook,
  act,
  userEvent,
  vi,
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
};