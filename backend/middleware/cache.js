// Simple in-memory cache middleware for API responses
// For production, consider using Redis for distributed caching

const cache = new Map();
const DEFAULT_EXPIRATION = 300000; // 5 minutes in milliseconds

/**
 * Cache middleware factory
 * @param {number} duration - Cache duration in seconds (default 300 = 5 minutes)
 * @param {function} keyGenerator - Optional function to generate custom cache keys
 * @returns {function} Express middleware
 */
const cacheMiddleware = (duration = 300, keyGenerator = null) => {
  const expirationTime = duration * 1000; // Convert to milliseconds

  return (req, res, next) => {
    // Skip caching for non-GET requests
    if (req.method !== 'GET') {
      return next();
    }

    // Generate cache key
    const cacheKey = keyGenerator
      ? keyGenerator(req)
      : `${req.originalUrl || req.url}`;

    // Check if we have cached response
    const cachedResponse = cache.get(cacheKey);

    if (cachedResponse) {
      const { data, timestamp } = cachedResponse;
      const age = Date.now() - timestamp;

      // Check if cache is still valid
      if (age < expirationTime) {
        // Add cache headers
        res.setHeader('X-Cache', 'HIT');
        res.setHeader('X-Cache-Age', Math.floor(age / 1000));
        return res.json(data);
      } else {
        // Cache expired, remove it
        cache.delete(cacheKey);
      }
    }

    // Cache miss - intercept res.json to cache the response
    const originalJson = res.json.bind(res);
    res.json = (data) => {
      // Only cache successful responses (2xx status codes)
      if (res.statusCode >= 200 && res.statusCode < 300) {
        cache.set(cacheKey, {
          data,
          timestamp: Date.now(),
        });

        // Set cache expiration cleanup
        setTimeout(() => {
          cache.delete(cacheKey);
        }, expirationTime);
      }

      // Add cache headers
      res.setHeader('X-Cache', 'MISS');
      return originalJson(data);
    };

    next();
  };
};

/**
 * Clear cache entries matching a pattern
 * @param {string|RegExp} pattern - Pattern to match cache keys
 */
const clearCache = (pattern) => {
  if (!pattern) {
    // Clear all cache
    cache.clear();
    return;
  }

  const regex = pattern instanceof RegExp ? pattern : new RegExp(pattern);
  const keysToDelete = [];

  for (const key of cache.keys()) {
    if (regex.test(key)) {
      keysToDelete.push(key);
    }
  }

  keysToDelete.forEach((key) => cache.delete(key));
};

/**
 * Middleware to clear cache on data modification
 * Use this on POST, PUT, PATCH, DELETE routes
 */
const clearCacheMiddleware = (pattern) => {
  return (req, res, next) => {
    // Store original json method
    const originalJson = res.json.bind(res);

    // Override json method
    res.json = (data) => {
      // If response is successful, clear cache
      if (res.statusCode >= 200 && res.statusCode < 300) {
        clearCache(pattern);
      }
      return originalJson(data);
    };

    next();
  };
};

/**
 * Get cache statistics
 * @returns {object} Cache stats
 */
const getCacheStats = () => {
  return {
    size: cache.size,
    keys: Array.from(cache.keys()),
  };
};

module.exports = {
  cacheMiddleware,
  clearCache,
  clearCacheMiddleware,
  getCacheStats,
};
