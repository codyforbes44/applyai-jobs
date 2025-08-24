import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHookWithProviders, mockHandlers } from '@/test/testUtils';
import { useApplicationState, ApplicationProvider } from '@/context/ApplicationContext';
import { act } from '@testing-library/react';

const { mockLocalStorage } = mockHandlers;

describe('ApplicationContext', () => {
  beforeEach(() => {
    // Reset any mocks
    vi.clearAllMocks();
    
    // Mock localStorage
    Object.defineProperty(window, 'localStorage', {
      value: mockLocalStorage(),
      writable: true,
    });
  });

  describe('useApplicationState', () => {
    it('should provide initial state', () => {
      const { result } = renderHookWithProviders(() => useApplicationState());

      expect(result.current.state.user).toBeNull();
      expect(result.current.state.jobs).toEqual([]);
      expect(result.current.state.bookmarkedJobs).toEqual([]);
      expect(result.current.state.loading.user).toBe(false);
      expect(result.current.state.ui.theme).toBe('system');
    });

    it('should update user state', () => {
      const { result } = renderHookWithProviders(() => useApplicationState());

      const testUser = {
        id: 'user-123',
        email: 'test@example.com',
        role: 'jobseeker',
      };

      act(() => {
        result.current.actions.setUser(testUser);
      });

      expect(result.current.state.user).toEqual(testUser);
    });

    it('should manage bookmarks', () => {
      const { result } = renderHookWithProviders(() => useApplicationState());

      act(() => {
        result.current.actions.toggleBookmark('job-123');
      });

      expect(result.current.state.bookmarkedJobs).toContain('job-123');

      act(() => {
        result.current.actions.toggleBookmark('job-123');
      });

      expect(result.current.state.bookmarkedJobs).not.toContain('job-123');
    });

    it('should handle loading states', () => {
      const { result } = renderHookWithProviders(() => useApplicationState());

      act(() => {
        result.current.actions.setLoading('jobs', true);
      });

      expect(result.current.state.loading.jobs).toBe(true);

      act(() => {
        result.current.actions.setLoading('jobs', false);
      });

      expect(result.current.state.loading.jobs).toBe(false);
    });

    it('should manage cache data', () => {
      const { result } = renderHookWithProviders(() => useApplicationState());

      const testData = { id: 'test', name: 'Test Job' };

      act(() => {
        result.current.actions.cacheData('jobs', 'test-key', testData);
      });

      const cachedData = result.current.actions.getCachedData('jobs', 'test-key');
      expect(cachedData).toEqual(testData);
    });

    it('should clear cache when data expires', () => {
      const { result } = renderHookWithProviders(() => useApplicationState());

      const testData = { id: 'test', name: 'Test Job' };

      act(() => {
        result.current.actions.cacheData('jobs', 'test-key', testData);
      });

      // Check with very short TTL
      const cachedData = result.current.actions.getCachedData('jobs', 'test-key', 0);
      expect(cachedData).toBeNull();
    });

    it('should reset state', () => {
      const { result } = renderHookWithProviders(() => useApplicationState());

      const testUser = {
        id: 'user-123',
        email: 'test@example.com',
        role: 'jobseeker',
      };

      act(() => {
        result.current.actions.setUser(testUser);
        result.current.actions.toggleBookmark('job-123');
        result.current.actions.setLoading('jobs', true);
      });

      expect(result.current.state.user).toEqual(testUser);
      expect(result.current.state.bookmarkedJobs).toContain('job-123');
      expect(result.current.state.loading.jobs).toBe(true);

      act(() => {
        result.current.actions.resetState();
      });

      expect(result.current.state.user).toBeNull();
      expect(result.current.state.bookmarkedJobs).toEqual([]);
      expect(result.current.state.loading.jobs).toBe(false);
    });

    it('should manage jobs', () => {
      const { result } = renderHookWithProviders(() => useApplicationState());

      const testJob = {
        id: 'job-123',
        title: 'Test Job',
        company: 'Test Company',
        location: 'Remote',
        description: 'Test description',
        requirements: ['React'],
        benefits: ['Health'],
        job_type: 'full-time',
        status: 'active',
        created_at: '2023-01-01',
      };

      act(() => {
        result.current.actions.addJob(testJob);
      });

      expect(result.current.state.jobs).toContain(testJob);

      act(() => {
        result.current.actions.updateJob('job-123', { title: 'Updated Job' });
      });

      const updatedJob = result.current.state.jobs.find(job => job.id === 'job-123');
      expect(updatedJob?.title).toBe('Updated Job');
    });

    it('should handle UI state changes', () => {
      const { result } = renderHookWithProviders(() => useApplicationState());

      act(() => {
        result.current.actions.setUI({ theme: 'dark', viewMode: 'list' });
      });

      expect(result.current.state.ui.theme).toBe('dark');
      expect(result.current.state.ui.viewMode).toBe('list');
      expect(result.current.state.ui.sidebarOpen).toBe(true); // Should preserve existing values
    });
  });
});