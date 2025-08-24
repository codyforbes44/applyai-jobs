import { useCallback, useMemo, useRef } from 'react';
import { logger } from '@/utils/logger';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  key: string;
  tags?: string[];
}

interface CacheConfig {
  maxSize?: number;
  defaultTTL?: number;
  enableLogging?: boolean;
}

class AdvancedCache<T = any> {
  private cache = new Map<string, CacheEntry<T>>();
  private accessTimes = new Map<string, number>();
  private readonly maxSize: number;
  private readonly defaultTTL: number;
  private readonly enableLogging: boolean;

  constructor(config: CacheConfig = {}) {
    this.maxSize = config.maxSize || 100;
    this.defaultTTL = config.defaultTTL || 5 * 60 * 1000; // 5 minutes
    this.enableLogging = config.enableLogging || false;
  }

  set(key: string, data: T, ttl?: number, tags?: string[]): void {
    // Evict oldest entries if cache is full
    if (this.cache.size >= this.maxSize && !this.cache.has(key)) {
      this.evictLRU();
    }

    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      key,
      tags,
    };

    this.cache.set(key, entry);
    this.accessTimes.set(key, Date.now());

    if (this.enableLogging) {
      logger.debug('Cache set', { key, size: this.cache.size, tags });
    }
  }

  get(key: string, customTTL?: number): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    const ttl = customTTL || this.defaultTTL;
    const isExpired = Date.now() - entry.timestamp > ttl;

    if (isExpired) {
      this.delete(key);
      return null;
    }

    // Update access time for LRU
    this.accessTimes.set(key, Date.now());

    if (this.enableLogging) {
      const age = Date.now() - entry.timestamp;
      logger.debug('Cache hit', { key, age, remainingTTL: ttl - age });
    }

    return entry.data;
  }

  delete(key: string): boolean {
    const deleted = this.cache.delete(key);
    this.accessTimes.delete(key);

    if (this.enableLogging && deleted) {
      logger.debug('Cache delete', { key });
    }

    return deleted;
  }

  clear(): void {
    const size = this.cache.size;
    this.cache.clear();
    this.accessTimes.clear();

    if (this.enableLogging) {
      logger.debug('Cache cleared', { entriesCleared: size });
    }
  }

  invalidateByTag(tag: string): number {
    let invalidated = 0;
    const keysToDelete: string[] = [];

    for (const [key, entry] of this.cache.entries()) {
      if (entry.tags?.includes(tag)) {
        keysToDelete.push(key);
      }
    }

    keysToDelete.forEach(key => {
      this.delete(key);
      invalidated++;
    });

    if (this.enableLogging) {
      logger.debug('Cache invalidated by tag', { tag, invalidated });
    }

    return invalidated;
  }

  has(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;

    const isExpired = Date.now() - entry.timestamp > this.defaultTTL;
    if (isExpired) {
      this.delete(key);
      return false;
    }

    return true;
  }

  size(): number {
    return this.cache.size;
  }

  keys(): string[] {
    return Array.from(this.cache.keys());
  }

  stats() {
    const now = Date.now();
    let totalAge = 0;
    let expiredCount = 0;

    for (const entry of this.cache.values()) {
      const age = now - entry.timestamp;
      totalAge += age;
      if (age > this.defaultTTL) {
        expiredCount++;
      }
    }

    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      averageAge: this.cache.size ? totalAge / this.cache.size : 0,
      expiredEntries: expiredCount,
      hitRate: this.calculateHitRate(),
    };
  }

  private evictLRU(): void {
    let oldestKey = '';
    let oldestTime = Date.now();

    for (const [key, time] of this.accessTimes.entries()) {
      if (time < oldestTime) {
        oldestTime = time;
        oldestKey = key;
      }
    }

    if (oldestKey) {
      this.delete(oldestKey);
      if (this.enableLogging) {
        logger.debug('LRU eviction', { evictedKey: oldestKey });
      }
    }
  }

  private hitCount = 0;
  private missCount = 0;

  private calculateHitRate(): number {
    const total = this.hitCount + this.missCount;
    return total ? (this.hitCount / total) * 100 : 0;
  }
}

// Global cache instances
const jobsCache = new AdvancedCache({ maxSize: 200, defaultTTL: 10 * 60 * 1000 }); // 10 minutes
const profilesCache = new AdvancedCache({ maxSize: 100, defaultTTL: 15 * 60 * 1000 }); // 15 minutes
const recommendationsCache = new AdvancedCache({ maxSize: 50, defaultTTL: 5 * 60 * 1000 }); // 5 minutes
const searchCache = new AdvancedCache({ maxSize: 100, defaultTTL: 3 * 60 * 1000 }); // 3 minutes

// Cache strategies
export type CacheStrategy = 'cache-first' | 'network-first' | 'cache-only' | 'network-only';

export interface CacheOptions {
  strategy?: CacheStrategy;
  ttl?: number;
  tags?: string[];
  key?: string;
}

export function useCaching() {
  const cacheStats = useRef({ hits: 0, misses: 0, errors: 0 });

  const cacheData = useCallback(async <T>(
    cacheKey: string,
    fetchFn: () => Promise<T>,
    options: CacheOptions = {}
  ): Promise<T> => {
    const { strategy = 'cache-first', ttl, tags } = options;
    const cache = getCacheByType(getCacheType(cacheKey));

    try {
      switch (strategy) {
        case 'cache-only':
          const cachedOnly = cache.get(cacheKey, ttl);
          if (cachedOnly === null) {
            throw new Error(`Cache miss for key: ${cacheKey}`);
          }
          cacheStats.current.hits++;
          return cachedOnly;

        case 'network-only':
          const networkData = await fetchFn();
          cache.set(cacheKey, networkData, ttl, tags);
          return networkData;

        case 'network-first':
          try {
            const networkData = await fetchFn();
            cache.set(cacheKey, networkData, ttl, tags);
            return networkData;
          } catch (networkError) {
            const fallbackData = cache.get(cacheKey, ttl);
            if (fallbackData !== null) {
              cacheStats.current.hits++;
              return fallbackData;
            }
            throw networkError;
          }

        case 'cache-first':
        default:
          const cached = cache.get(cacheKey, ttl);
          if (cached !== null) {
            cacheStats.current.hits++;
            return cached;
          }

          cacheStats.current.misses++;
          const data = await fetchFn();
          cache.set(cacheKey, data, ttl, tags);
          return data;
      }
    } catch (error) {
      cacheStats.current.errors++;
      logger.error('Cache operation failed', { cacheKey, strategy, error });
      throw error;
    }
  }, []);

  const invalidateCache = useCallback((key?: string, tag?: string) => {
    if (tag) {
      [jobsCache, profilesCache, recommendationsCache, searchCache].forEach(cache => {
        cache.invalidateByTag(tag);
      });
    } else if (key) {
      const cache = getCacheByType(getCacheType(key));
      cache.delete(key);
    } else {
      [jobsCache, profilesCache, recommendationsCache, searchCache].forEach(cache => {
        cache.clear();
      });
    }
  }, []);

  const getCacheStats = useCallback(() => {
    return {
      jobs: jobsCache.stats(),
      profiles: profilesCache.stats(),
      recommendations: recommendationsCache.stats(),
      search: searchCache.stats(),
      operations: { ...cacheStats.current },
    };
  }, []);

  const preloadCache = useCallback(async (keys: Array<{ key: string; fetchFn: () => Promise<any>; options?: CacheOptions }>) => {
    const promises = keys.map(({ key, fetchFn, options }) =>
      cacheData(key, fetchFn, { ...options, strategy: 'network-first' }).catch(error => {
        logger.warn('Preload failed', { key, error });
        return null;
      })
    );

    await Promise.allSettled(promises);
    logger.info('Cache preload completed', { keysCount: keys.length });
  }, [cacheData]);

  return {
    cacheData,
    invalidateCache,
    getCacheStats,
    preloadCache,
  };
}

// Helper functions
function getCacheType(key: string): 'jobs' | 'profiles' | 'recommendations' | 'search' {
  if (key.startsWith('job_') || key.includes('jobs')) return 'jobs';
  if (key.startsWith('profile_') || key.includes('profile')) return 'profiles';
  if (key.startsWith('rec_') || key.includes('recommendations')) return 'recommendations';
  return 'search';
}

function getCacheByType(type: 'jobs' | 'profiles' | 'recommendations' | 'search'): AdvancedCache {
  switch (type) {
    case 'jobs': return jobsCache;
    case 'profiles': return profilesCache;
    case 'recommendations': return recommendationsCache;
    case 'search': return searchCache;
    default: return jobsCache;
  }
}

// Memory usage monitoring
export function useMemoryMonitoring() {
  const getMemoryUsage = useCallback(() => {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      return {
        usedJSHeapSize: memory.usedJSHeapSize,
        totalJSHeapSize: memory.totalJSHeapSize,
        jsHeapSizeLimit: memory.jsHeapSizeLimit,
        usagePercentage: (memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100,
      };
    }
    return null;
  }, []);

  const monitorMemory = useCallback((threshold = 80) => {
    const usage = getMemoryUsage();
    if (usage && usage.usagePercentage > threshold) {
      logger.warn('High memory usage detected', usage);
      // Auto-clear caches if memory usage is high
      [jobsCache, profilesCache, recommendationsCache, searchCache].forEach(cache => {
        const stats = cache.stats();
        if (stats.expiredEntries > 0 || stats.size > stats.maxSize * 0.8) {
          cache.clear();
        }
      });
    }
    return usage;
  }, [getMemoryUsage]);

  return { getMemoryUsage, monitorMemory };
}