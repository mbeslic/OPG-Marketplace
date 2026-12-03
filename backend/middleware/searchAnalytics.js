const SearchAnalytics = require('../models/SearchAnalytics');

/**
 * Middleware to track search analytics
 * Should be used after the search query executes
 */
exports.trackSearch = (searchType) => {
  return async (req, res, next) => {
    // Store original send function
    const originalSend = res.send;

    // Override send function to capture response
    res.send = function (data) {
      // Restore original send
      res.send = originalSend;

      // Track analytics asynchronously (don't block response)
      setImmediate(async () => {
        try {
          const responseData = typeof data === 'string' ? JSON.parse(data) : data;

          // Only track successful searches
          if (res.statusCode === 200 && responseData.success) {
            const analyticsData = {
              query: req.query.q || '',
              type: searchType,
              filters: {},
              resultsCount: 0,
              responseTime: Date.now() - req.searchStartTime,
              userId: req.user ? req.user.id : null,
              ipAddress: req.ip || req.connection.remoteAddress,
              userAgent: req.get('user-agent'),
            };

            // Extract filters based on search type
            if (searchType === 'product') {
              analyticsData.filters = {
                category: req.query.category,
                minPrice: req.query.minPrice,
                maxPrice: req.query.maxPrice,
                location: req.query.location,
                inStock: req.query.inStock === 'true',
              };
              analyticsData.resultsCount = responseData.count || 0;
            } else if (searchType === 'farm') {
              analyticsData.filters = {
                city: req.query.city,
                county: req.query.county,
              };
              analyticsData.resultsCount = responseData.count || 0;
            } else if (searchType === 'global') {
              analyticsData.resultsCount =
                (responseData.results?.products?.count || 0) +
                (responseData.results?.farms?.count || 0);
            }

            // Save analytics (fire and forget)
            await SearchAnalytics.create(analyticsData);
          }
        } catch (error) {
          // Don't throw error, just log it
          console.error('Error tracking search analytics:', error.message);
        }
      });

      // Send response
      return originalSend.call(this, data);
    };

    next();
  };
};

/**
 * Middleware to mark search start time
 */
exports.markSearchStart = (req, res, next) => {
  req.searchStartTime = Date.now();
  next();
};
