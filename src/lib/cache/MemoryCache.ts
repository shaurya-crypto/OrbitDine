/**
 * Server-side in-memory cache with TTL.
 * Zero dependencies. Stores dashboard snapshots to avoid repeated MongoDB reads.
 * Automatically evicts expired entries.
 */

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

class MemoryCacheStore {
  private store = new Map<string, CacheEntry<any>>();
  private cleanupInterval: ReturnType<typeof setInterval> | null = null;

  constructor() {
    // Periodic cleanup every 2 minutes to prevent memory leaks
    if (typeof setInterval !== "undefined") {
      this.cleanupInterval = setInterval(() => this.cleanup(), 120_000);
      this.cleanupInterval?.unref?.();
    }
  }

  /**
   * Get a cached value. Returns null if expired or missing.
   */
  get<T>(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.data as T;
  }

  /**
   * Set a cached value with TTL in seconds.
   */
  set<T>(key: string, data: T, ttlSeconds: number = 60): void {
    this.store.set(key, {
      data,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }

  /**
   * Invalidate a specific key or all keys matching a prefix.
   */
  invalidate(keyOrPrefix: string): void {
    // Exact match
    if (this.store.has(keyOrPrefix)) {
      this.store.delete(keyOrPrefix);
      return;
    }
    // Prefix match (e.g., invalidate all keys for a restaurant)
    for (const key of this.store.keys()) {
      if (key.startsWith(keyOrPrefix)) {
        this.store.delete(key);
      }
    }
  }

  /**
   * Clear all cached entries.
   */
  clear(): void {
    this.store.clear();
  }

  /**
   * Remove all expired entries.
   */
  private cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.store.entries()) {
      if (now > entry.expiresAt) {
        this.store.delete(key);
      }
    }
  }

  get size(): number {
    return this.store.size;
  }
}

// Singleton — survives hot-reloads in development
const globalForCache = globalThis as unknown as { __memoryCache?: MemoryCacheStore };
export const memoryCache: MemoryCacheStore = globalForCache.__memoryCache || new MemoryCacheStore();
globalForCache.__memoryCache = memoryCache;
