const express = require('express');
const path = require('path');

/**
 * Optimized static file serving for images with caching headers
 * @param {string} directory - Directory to serve files from
 * @param {object} options - Configuration options
 * @returns {function} Express middleware
 */
const optimizedImageServing = (directory, options = {}) => {
  const {
    maxAge = 86400000, // 1 day in milliseconds
    immutable = false,
    etag = true,
    lastModified = true,
  } = options;

  // Create static middleware with optimizations
  const staticMiddleware = express.static(directory, {
    maxAge,
    etag,
    lastModified,
    immutable,
    // Set caching headers for better performance
    setHeaders: (res, filePath) => {
      // Get file extension
      const ext = path.extname(filePath).toLowerCase();

      // Image extensions
      const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg', '.ico'];

      if (imageExtensions.includes(ext)) {
        // Set cache control for images
        res.setHeader('Cache-Control', `public, max-age=${Math.floor(maxAge / 1000)}${immutable ? ', immutable' : ''}`);

        // Set vary header for better caching
        res.setHeader('Vary', 'Accept-Encoding');

        // Content type specific headers
        if (ext === '.svg') {
          res.setHeader('Content-Type', 'image/svg+xml');
        }

        // Add CORS headers for images (allows them to be used cross-origin)
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      }
    },
  });

  return staticMiddleware;
};

/**
 * Image caching middleware for API responses that include image URLs
 * This adds appropriate cache headers to API responses
 */
const imageResponseCache = (req, res, next) => {
  // Store original json method
  const originalJson = res.json.bind(res);

  // Override json method
  res.json = (data) => {
    // Only for successful responses with image data
    if (res.statusCode >= 200 && res.statusCode < 300) {
      // Set cache headers for responses containing images
      if (hasImages(data)) {
        res.setHeader('Cache-Control', 'public, max-age=300'); // 5 minutes
      }
    }

    return originalJson(data);
  };

  next();
};

/**
 * Check if response data contains image URLs
 * @param {*} data - Response data
 * @returns {boolean}
 */
function hasImages(data) {
  if (!data) return false;

  const dataStr = JSON.stringify(data);
  // Check for common image-related fields
  return (
    dataStr.includes('"images"') ||
    dataStr.includes('"image"') ||
    dataStr.includes('"profileImage"') ||
    dataStr.includes('/uploads/')
  );
}

/**
 * Compression helper for static files
 * This should be used alongside express compression middleware
 */
const staticCompressionOptions = {
  // Files that should be compressed
  filter: (req, res) => {
    const ext = path.extname(req.path).toLowerCase();

    // Don't compress images (they're already compressed)
    const noCompress = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
    if (noCompress.includes(ext)) {
      return false;
    }

    // Compress SVG and other text-based formats
    return true;
  },
};

module.exports = {
  optimizedImageServing,
  imageResponseCache,
  staticCompressionOptions,
};
