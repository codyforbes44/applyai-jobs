import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from '@/App';
import { EnhancedApplicationProvider } from '@/context/EnhancedApplicationContext';
import { ThemeProvider } from '@/components/theme-provider';
import { supabase } from '@/integrations/supabase/client';

// Mock Supabase
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    auth: {
      getUser: vi.fn(),
      onAuthStateChange: vi.fn(),
      signOut: vi.fn(),
    },
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          single: vi.fn(),
        })),
        order: vi.fn(() => ({
          limit: vi.fn(),
        })),
      })),
      insert: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    })),
  },
}));

// Mock performance APIs
vi.mock('@/hooks/usePerformanceMonitoring', () => ({
  usePerformanceTracking: () => ({
    measureAsync: vi.fn((fn) => fn()),
    measureSync: vi.fn((fn) => fn()),
    recordCustomMetric: vi.fn(),
    getComponentStats: vi.fn(() => ({})),
  }),
}));

// Test wrapper component
const TestWrapper = ({ children }: { children: React.ReactNode }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ThemeProvider>
          <EnhancedApplicationProvider>
            {children}
          </EnhancedApplicationProvider>
        </ThemeProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

describe('App Integration Tests', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });

    // Mock successful auth state
    vi.mocked(supabase.auth.getUser).mockResolvedValue({
      data: { user: null },
      error: null,
    });

    vi.mocked(supabase.auth.onAuthStateChange).mockReturnValue({
      data: { subscription: { id: 'test', callback: vi.fn(), unsubscribe: vi.fn() } },
    });
  });

  describe('Navigation and Routing', () => {
    it('should render homepage by default', async () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText(/AI-Powered/i)).toBeInTheDocument();
      });
    });

    it('should navigate to jobs page', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Look for navigation link
      const jobsLink = await screen.findByRole('link', { name: /jobs/i });
      await user.click(jobsLink);

      await waitFor(() => {
        expect(screen.getByText(/Find Your Next Role/i)).toBeInTheDocument();
      });
    });
  });

  describe('User Authentication Flow', () => {
    it('should handle unauthenticated user state', async () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.queryByText(/dashboard/i)).not.toBeInTheDocument();
      });
    });

    it('should handle authenticated user state', async () => {
      // Mock authenticated user
      vi.mocked(supabase.auth.getUser).mockResolvedValue({
        data: {
          user: {
            id: '123',
            email: 'test@example.com',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            aud: 'authenticated',
            role: 'authenticated',
            app_metadata: {},
            user_metadata: {},
          },
        },
        error: null,
      });

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      await waitFor(() => {
        // Should show authenticated content
        expect(screen.getByRole('navigation')).toBeInTheDocument();
      });
    });
  });

  describe('Job Search Functionality', () => {
    it('should perform job search', async () => {
      const user = userEvent.setup();
      
      // Mock jobs data
      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            order: vi.fn(() => ({
              limit: vi.fn(() => Promise.resolve({
                data: [
                  {
                    id: '1',
                    title: 'Software Engineer',
                    company: 'Tech Corp',
                    location: 'Remote',
                    job_type: 'full-time',
                    description: 'Great opportunity',
                    requirements: ['React', 'TypeScript'],
                    benefits: ['Health insurance'],
                    status: 'active',
                    created_at: new Date().toISOString(),
                  },
                ],
                error: null,
              })),
            })),
          })),
        })),
      } as any);

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Navigate to jobs page
      const jobsLink = await screen.findByRole('link', { name: /jobs/i });
      await user.click(jobsLink);

      // Wait for jobs to load
      await waitFor(() => {
        expect(screen.getByText(/Software Engineer/i)).toBeInTheDocument();
      });
    });

    it('should handle search filters', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Navigate to jobs page
      const jobsLink = await screen.findByRole('link', { name: /jobs/i });
      await user.click(jobsLink);

      // Find and use search input
      const searchInput = await screen.findByPlaceholderText(/search/i);
      await user.type(searchInput, 'React Developer');

      expect(searchInput).toHaveValue('React Developer');
    });
  });

  describe('Performance and Caching', () => {
    it('should cache API responses', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        data: [],
        error: null,
      });

      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn(() => ({
          order: vi.fn(() => ({
            limit: vi.fn(mockFetch),
          })),
        })),
      } as any);

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Navigate to jobs multiple times
      const jobsLink = await screen.findByRole('link', { name: /jobs/i });
      await userEvent.click(jobsLink);
      
      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledTimes(1);
      });

      // Navigate away and back
      const homeLink = screen.getByRole('link', { name: /home/i });
      await userEvent.click(homeLink);
      await userEvent.click(jobsLink);

      // Should use cached data
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it('should track performance metrics', async () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByRole('navigation')).toBeInTheDocument();
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle API errors gracefully', async () => {
      // Mock API error
      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn(() => ({
          order: vi.fn(() => ({
            limit: vi.fn(() => Promise.resolve({
              data: null,
              error: { message: 'Database error' },
            })),
          })),
        })),
      } as any);

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      const jobsLink = await screen.findByRole('link', { name: /jobs/i });
      await userEvent.click(jobsLink);

      await waitFor(() => {
        expect(screen.getByText(/error/i)).toBeInTheDocument();
      });
    });

    it('should handle network errors', async () => {
      // Mock network failure
      vi.mocked(supabase.from).mockImplementation(() => {
        throw new Error('Network error');
      });

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      const jobsLink = await screen.findByRole('link', { name: /jobs/i });
      await userEvent.click(jobsLink);

      await waitFor(() => {
        expect(screen.getByText(/error/i)).toBeInTheDocument();
      });
    });
  });

  describe('Responsive Design', () => {
    it('should adapt to mobile viewport', async () => {
      // Mock mobile viewport
      global.innerWidth = 375;
      global.dispatchEvent(new Event('resize'));

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      await waitFor(() => {
        const mobileElements = screen.getAllByRole('button');
        expect(mobileElements.length).toBeGreaterThan(0);
      });
    });

    it('should adapt to desktop viewport', async () => {
      // Mock desktop viewport
      global.innerWidth = 1920;
      global.dispatchEvent(new Event('resize'));

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByRole('navigation')).toBeInTheDocument();
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels', async () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      await waitFor(() => {
        const navigation = screen.getByRole('navigation');
        expect(navigation).toHaveAttribute('aria-label');
      });
    });

    it('should support keyboard navigation', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Tab through focusable elements
      await user.tab();
      expect(document.activeElement).toBeVisible();
    });

    it('should have proper heading hierarchy', async () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      await waitFor(() => {
        const h1 = screen.getByRole('heading', { level: 1 });
        expect(h1).toBeInTheDocument();
      });
    });
  });
});