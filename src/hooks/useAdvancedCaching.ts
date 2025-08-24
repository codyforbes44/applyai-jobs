import { useState, useCallback, useRef, useEffect } from 'react';
import { useLoadingState } from './useLoadingState';

// Enhanced cache interface with compression and persistence
interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
  tags: string[];
  compressed?: boolean;
  version: number;
  accessCount: number;
  lastAccess: number;
}

interface CacheConfig {
  maxSize: number;
  defaultTTL: number;
  enableCompression: boolean;
  enablePersistence: boolean;
  persistenceKey: string;
  compressionThreshold: number; // Size in bytes
}

interface CacheMetrics {
  hits: number;
  misses: number;
  evictions: number;
  compressions: number;
  decompressions: number;
  totalSize: number;
  avgAccessTime: number;
}

type CacheStrategy = 
  | 'cache-first' 
  | 'network-first' 
  | 'cache-only' 
  | 'network-only' 
  | 'stale-while-revalidate';

class AdvancedCacheManager<T = any> {
  private cache = new Map<string, CacheEntry<T>>();
  private config: CacheConfig;
  private metrics: CacheMetrics = {
    hits: 0,
    misses: 0,
    evictions: 0,
    compressions: 0,
    decompressions: 0,
    totalSize: 0,
    avgAccessTime: 0
  };
  private accessTimes: number[] = [];

  constructor(config: Partial<CacheConfig> = {}) {
    this.config = {
      maxSize: 100,
      defaultTTL: 5 * 60 * 1000, // 5 minutes
      enableCompression: false,
      enablePersistence: false,
      persistenceKey: 'cache',
      compressionThreshold: 1024, // 1KB
      ...config
    };

    if (this.config.enablePersistence) {
      this.loadFromStorage();
    }

    // Cleanup interval
    setInterval(() => this.cleanup(), 60000); // Every minute
  }

  private compress(data: T): string {
    try {
      const json = JSON.stringify(data);
      if (json.length < this.config.compressionThreshold) {
        return json;
      }
      // Simple compression using basic encoding
      const compressed = btoa(encodeURIComponent(json));
      this.metrics.compressions++;
      return compressed;
    } catch {
      return JSON.stringify(data);
    }
  }

  private decompress(data: string, compressed: boolean): T {
    try {
      if (!compressed) {
        return JSON.parse(data);
      }
      this.metrics.decompressions++;
      const decompressed = decodeURIComponent(atob(data));
      return JSON.parse(decompressed);
    } catch {
      return data as T;
    }
  }

  private loadFromStorage(): void {
    if (typeof window === 'undefined') return;
    
    try {
      const stored = localStorage.getItem(this.config.persistenceKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        this.cache = new Map(parsed.entries);
        this.metrics = { ...this.metrics, ...parsed.metrics };
      }
    } catch (error) {
      console.warn('Failed to load cache from storage:', error);
    }
  }

  private saveToStorage(): void {
    if (typeof window === 'undefined' || !this.config.enablePersistence) return;

    try {
      const data = {
        entries: Array.from(this.cache.entries()),
        metrics: this.metrics,
        timestamp: Date.now()
      };
      localStorage.setItem(this.config.persistenceKey, JSON.stringify(data));
    } catch (error) {
      console.warn('Failed to save cache to storage:', error);
    }
  }

  private updateAccessMetrics(accessTime: number): void {
    this.accessTimes.push(accessTime);
    if (this.accessTimes.length > 100) {
      this.accessTimes = this.accessTimes.slice(-50);
    }
    this.metrics.avgAccessTime = this.accessTimes.reduce((a, b) => a + b, 0) / this.accessTimes.length;
  }

  private evictLRU(): void {
    if (this.cache.size === 0) return;

    let oldestKey: string | null = null;
    let oldestAccess = Infinity;

    for (const [key, entry] of this.cache) {
      if (entry.lastAccess < oldestAccess) {
        oldestAccess = entry.lastAccess;
        oldestKey = key;
      }
    }

    if (oldestKey) {
      this.cache.delete(oldestKey);
      this.metrics.evictions++;
    }
  }

  private cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache) {
      if (now - entry.timestamp > entry.ttl) {
        this.cache.delete(key);
      }
    }
    this.saveToStorage();
  }

  set(key: string, data: T, options: {
    ttl?: number;
    tags?: string[];
    compress?: boolean;
  } = {}): void {
    const startTime = performance.now();

    // Evict if at capacity
    if (this.cache.size >= this.config.maxSize) {
      this.evictLRU();
    }

    const ttl = options.ttl || this.config.defaultTTL;
    const shouldCompress = options.compress ?? this.config.enableCompression;
    
    let processedData: any = data;
    let compressed = false;

    if (shouldCompress) {
      processedData = this.compress(data);
      compressed = true;
    }

    const entry: CacheEntry<T> = {
      data: processedData,
      timestamp: Date.now(),
      ttl,
      tags: options.tags || [],
      compressed,
      version: 1,
      accessCount: 0,
      lastAccess: Date.now()
    };

    this.cache.set(key, entry);
    this.updateAccessMetrics(performance.now() - startTime);
    this.saveToStorage();
  }

  get(key: string): T | null {
    const startTime = performance.now();
    const entry = this.cache.get(key);

    if (!entry) {
      this.metrics.misses++;
      return null;
    }

    const now = Date.now();
    if (now - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      this.metrics.misses++;
      return null;
    }

    // Update access statistics
    entry.accessCount++;
    entry.lastAccess = now;
    this.metrics.hits++;

    const result = this.decompress(entry.data as any, entry.compressed || false);
    this.updateAccessMetrics(performance.now() - startTime);
    
    return result;
  }

  invalidate(key: string): boolean {
    return this.cache.delete(key);
  }

  invalidateByTag(tag: string): number {
    let count = 0;
    for (const [key, entry] of this.cache) {
      if (entry.tags.includes(tag)) {
        this.cache.delete(key);
        count++;
      }
    }
    return count;
  }

  clear(): void {
    this.cache.clear();
    this.metrics = {
      hits: 0,
      misses: 0,
      evictions: 0,
      compressions: 0,
      decompressions: 0,
      totalSize: 0,
      avgAccessTime: 0
    };
    this.accessTimes = [];
    this.saveToStorage();
  }

  getMetrics(): CacheMetrics & { 
    size: number; 
    hitRate: number; 
    entries: Array<{ key: string; size: number; accessCount: number; age: number }> 
  } {
    const size = this.cache.size;
    const hitRate = this.metrics.hits + this.metrics.misses > 0 
      ? this.metrics.hits / (this.metrics.hits + this.metrics.misses) 
      : 0;

    const entries = Array.from(this.cache.entries()).map(([key, entry]) => ({
      key,
      size: JSON.stringify(entry.data).length,
      accessCount: entry.accessCount,
      age: Date.now() - entry.timestamp
    }));

    return {
      ...this.metrics,
      size,
      hitRate,
      entries
    };
  }

  prefetch(keys: Array<{ key: string; fetchFn: () => Promise<T>; options?: any }>): Promise<void[]> {
    return Promise.all(
      keys.map(async ({ key, fetchFn, options }) => {
        if (!this.get(key)) {
          try {
            const data = await fetchFn();
            this.set(key, data, options);
          } catch (error) {
            console.warn(`Prefetch failed for key ${key}:`, error);
          }
        }
      })
    );
  }
}

// Enhanced caching hook with multiple strategies
export const useAdvancedCaching = <T = any>(namespace: string = 'default') => {
  const cacheRef = useRef<AdvancedCacheManager<T>>();
  const { executeAsync, isLoading, error } = useLoadingState();

  if (!cacheRef.current) {
    cacheRef.current = new AdvancedCacheManager<T>({
      maxSize: 200,
      defaultTTL: 10 * 60 * 1000, // 10 minutes
      enableCompression: true,
      enablePersistence: true,
      persistenceKey: `advanced-cache-${namespace}`,
      compressionThreshold: 512
    });
  }

  const cache = cacheRef.current;

  const cacheData = useCallback(async <K extends T>(
    key: string,
    fetchFn: () => Promise<K>,
    strategy: CacheStrategy = 'cache-first',
    options: {
      ttl?: number;
      tags?: string[];
      forceRefresh?: boolean;
    } = {}
  ): Promise<K | null> => {
    const { forceRefresh, ...cacheOptions } = options;

    return executeAsync(async () => {
      // Handle force refresh
      if (forceRefresh) {
        const data = await fetchFn();
        cache.set(key, data, cacheOptions);
        return data;
      }

      switch (strategy) {
        case 'cache-only': {
          return cache.get(key) as K;
        }

        case 'network-only': {
          const data = await fetchFn();
          cache.set(key, data, cacheOptions);
          return data;
        }

        case 'cache-first': {
          const cached = cache.get(key) as K;
          if (cached) return cached;
          
          const data = await fetchFn();
          cache.set(key, data, cacheOptions);
          return data;
        }

        case 'network-first': {
          try {
            const data = await fetchFn();
            cache.set(key, data, cacheOptions);
            return data;
          } catch (networkError) {
            const cached = cache.get(key) as K;
            if (cached) return cached;
            throw networkError;
          }
        }

        case 'stale-while-revalidate': {
          const cached = cache.get(key) as K;
          
          // Return cached data immediately if available
          if (cached) {
            // Revalidate in background
            fetchFn()
              .then(data => cache.set(key, data, cacheOptions))
              .catch(console.warn);
            return cached;
          }
          
          // No cached data, fetch fresh
          const data = await fetchFn();
          cache.set(key, data, cacheOptions);
          return data;
        }

        default:
          throw new Error(`Unknown cache strategy: ${strategy}`);
      }
    });
  }, [cache, executeAsync]);

  const invalidateCache = useCallback((key?: string, tag?: string) => {
    if (key) {
      return cache.invalidate(key);
    }
    if (tag) {
      return cache.invalidateByTag(tag);
    }
    cache.clear();
    return true;
  }, [cache]);

  const preloadCache = useCallback((
    keys: Array<{ key: string; fetchFn: () => Promise<T>; options?: any }>
  ) => {
    return cache.prefetch(keys);
  }, [cache]);

  const getCacheMetrics = useCallback(() => {
    return cache.getMetrics();
  }, [cache]);

  const warmCache = useCallback(async (
    entries: Array<{ key: string; data: T; options?: any }>
  ) => {
    entries.forEach(({ key, data, options }) => {
      cache.set(key, data, options);
    });
  }, [cache]);

  return {
    cacheData,
    invalidateCache,
    preloadCache,
    getCacheMetrics,
    warmCache,
    isLoading,
    error
  };
};

// Global cache instances for different domains
export const jobsCache = new AdvancedCacheManager({
  maxSize: 500,
  defaultTTL: 15 * 60 * 1000, // 15 minutes
  enablePersistence: true,
  persistenceKey: 'jobs-cache'
});

export const userCache = new AdvancedCacheManager({
  maxSize: 100,
  defaultTTL: 30 * 60 * 1000, // 30 minutes
  enablePersistence: true,
  persistenceKey: 'user-cache'
});

export const searchCache = new AdvancedCacheManager({
  maxSize: 200,
  defaultTTL: 5 * 60 * 1000, // 5 minutes
  enablePersistence: false,
  persistenceKey: 'search-cache'
});