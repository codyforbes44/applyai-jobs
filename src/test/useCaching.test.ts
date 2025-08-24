import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCaching } from '@/hooks/useCaching';

describe('useCaching', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('cacheData', () => {
    it('should cache and retrieve data with cache-first strategy', async () => {
      const { result } = renderHook(() => useCaching());

      const mockData = { id: 1, name: 'Test Data' };
      const fetchFn = vi.fn().mockResolvedValue(mockData);

      // First call should fetch and cache
      const firstResult = await act(async () => {
        return result.current.cacheData('test-key', fetchFn, { strategy: 'cache-first' });
      });

      expect(firstResult).toEqual(mockData);
      expect(fetchFn).toHaveBeenCalledTimes(1);

      // Second call should use cache
      const secondResult = await act(async () => {
        return result.current.cacheData('test-key', fetchFn, { strategy: 'cache-first' });
      });

      expect(secondResult).toEqual(mockData);
      expect(fetchFn).toHaveBeenCalledTimes(1); // Still only called once
    });

    it('should always fetch with network-first strategy', async () => {
      const { result } = renderHook(() => useCaching());

      const mockData = { id: 1, name: 'Test Data' };
      const fetchFn = vi.fn().mockResolvedValue(mockData);

      await act(async () => {
        await result.current.cacheData('test-key', fetchFn, { strategy: 'network-first' });
      });

      await act(async () => {
        await result.current.cacheData('test-key', fetchFn, { strategy: 'network-first' });
      });

      expect(fetchFn).toHaveBeenCalledTimes(2);
    });

    it('should fallback to cache when network fails with network-first', async () => {
      const { result } = renderHook(() => useCaching());

      const mockData = { id: 1, name: 'Test Data' };
      let fetchFn = vi.fn().mockResolvedValue(mockData);

      // First call succeeds and caches data
      await act(async () => {
        await result.current.cacheData('test-key', fetchFn, { strategy: 'network-first' });
      });

      // Second call fails, should return cached data
      fetchFn = vi.fn().mockRejectedValue(new Error('Network error'));

      const result2 = await act(async () => {
        return result.current.cacheData('test-key', fetchFn, { strategy: 'network-first' });
      });

      expect(result2).toEqual(mockData);
    });

    it('should only use cache with cache-only strategy', async () => {
      const { result } = renderHook(() => useCaching());

      const fetchFn = vi.fn().mockResolvedValue({ data: 'test' });

      // Should throw error when no cache exists
      await expect(
        act(async () => {
          return result.current.cacheData('test-key', fetchFn, { strategy: 'cache-only' });
        })
      ).rejects.toThrow('Cache miss for key: test-key');

      expect(fetchFn).not.toHaveBeenCalled();
    });

    it('should always fetch with network-only strategy', async () => {
      const { result } = renderHook(() => useCaching());

      const mockData = { id: 1, name: 'Test Data' };
      const fetchFn = vi.fn().mockResolvedValue(mockData);

      // Cache some data first
      await act(async () => {
        await result.current.cacheData('test-key', fetchFn, { strategy: 'cache-first' });
      });

      // Network-only should ignore cache and fetch
      const fetchFn2 = vi.fn().mockResolvedValue({ id: 2, name: 'New Data' });
      const result2 = await act(async () => {
        return result.current.cacheData('test-key', fetchFn2, { strategy: 'network-only' });
      });

      expect(result2).toEqual({ id: 2, name: 'New Data' });
      expect(fetchFn2).toHaveBeenCalledTimes(1);
    });

    it('should respect custom TTL', async () => {
      const { result } = renderHook(() => useCaching());

      const mockData = { id: 1, name: 'Test Data' };
      const fetchFn = vi.fn().mockResolvedValue(mockData);

      await act(async () => {
        await result.current.cacheData('test-key', fetchFn, { 
          strategy: 'cache-first',
          ttl: 0 // Immediate expiry
        });
      });

      // Should fetch again due to expired cache
      const result2 = await act(async () => {
        return result.current.cacheData('test-key', fetchFn, { strategy: 'cache-first' });
      });

      expect(fetchFn).toHaveBeenCalledTimes(2);
    });
  });

  describe('invalidateCache', () => {
    it('should invalidate specific cache key', async () => {
      const { result } = renderHook(() => useCaching());

      const mockData = { id: 1, name: 'Test Data' };
      const fetchFn = vi.fn().mockResolvedValue(mockData);

      // Cache data
      await act(async () => {
        await result.current.cacheData('test-key', fetchFn, { strategy: 'cache-first' });
      });

      // Invalidate cache
      act(() => {
        result.current.invalidateCache('test-key');
      });

      // Should fetch again
      await act(async () => {
        await result.current.cacheData('test-key', fetchFn, { strategy: 'cache-first' });
      });

      expect(fetchFn).toHaveBeenCalledTimes(2);
    });

    it('should invalidate by tag', async () => {
      const { result } = renderHook(() => useCaching());

      const mockData = { id: 1, name: 'Test Data' };
      const fetchFn = vi.fn().mockResolvedValue(mockData);

      // Cache data with tags
      await act(async () => {
        await result.current.cacheData('test-key-1', fetchFn, { 
          strategy: 'cache-first',
          tags: ['user-data']
        });
      });

      await act(async () => {
        await result.current.cacheData('test-key-2', fetchFn, { 
          strategy: 'cache-first',
          tags: ['user-data']
        });
      });

      // Invalidate by tag
      act(() => {
        result.current.invalidateCache(undefined, 'user-data');
      });

      // Both should need to fetch again
      await act(async () => {
        await result.current.cacheData('test-key-1', fetchFn, { strategy: 'cache-first' });
      });

      await act(async () => {
        await result.current.cacheData('test-key-2', fetchFn, { strategy: 'cache-first' });
      });

      expect(fetchFn).toHaveBeenCalledTimes(4); // 2 initial + 2 after invalidation
    });
  });

  describe('preloadCache', () => {
    it('should preload multiple cache entries', async () => {
      const { result } = renderHook(() => useCaching());

      const fetchFn1 = vi.fn().mockResolvedValue({ id: 1 });
      const fetchFn2 = vi.fn().mockResolvedValue({ id: 2 });

      await act(async () => {
        await result.current.preloadCache([
          { key: 'key-1', fetchFn: fetchFn1 },
          { key: 'key-2', fetchFn: fetchFn2 },
        ]);
      });

      expect(fetchFn1).toHaveBeenCalledTimes(1);
      expect(fetchFn2).toHaveBeenCalledTimes(1);

      // Should use cache now
      await act(async () => {
        await result.current.cacheData('key-1', fetchFn1, { strategy: 'cache-first' });
      });

      expect(fetchFn1).toHaveBeenCalledTimes(1); // Still only called once
    });

    it('should handle preload failures gracefully', async () => {
      const { result } = renderHook(() => useCaching());

      const successFn = vi.fn().mockResolvedValue({ id: 1 });
      const failFn = vi.fn().mockRejectedValue(new Error('Preload failed'));

      await expect(
        act(async () => {
          await result.current.preloadCache([
            { key: 'success-key', fetchFn: successFn },
            { key: 'fail-key', fetchFn: failFn },
          ]);
        })
      ).resolves.not.toThrow();

      expect(successFn).toHaveBeenCalledTimes(1);
      expect(failFn).toHaveBeenCalledTimes(1);
    });
  });

  describe('getCacheStats', () => {
    it('should return cache statistics', () => {
      const { result } = renderHook(() => useCaching());

      const stats = result.current.getCacheStats();

      expect(stats).toHaveProperty('jobs');
      expect(stats).toHaveProperty('profiles');
      expect(stats).toHaveProperty('recommendations');
      expect(stats).toHaveProperty('search');
      expect(stats).toHaveProperty('operations');

      expect(stats.operations).toHaveProperty('hits');
      expect(stats.operations).toHaveProperty('misses');
      expect(stats.operations).toHaveProperty('errors');
    });
  });
});