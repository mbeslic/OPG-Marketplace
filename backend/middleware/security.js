const rateLimit = require('express-rate-limit');
// const mongoSanitize = require('express-mongo-sanitize'); // Disabled - Not compatible with Express 5
// const xss = require('xss-clean'); // Disabled - Not compatible with Express 5
const hpp = require('hpp');
const helmet = require('helmet');

/**
 * Enhanced Rate Limiters for different endpoints
 */

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// Strict rate limiter for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 login attempts per 15 minutes
  skipSuccessfulRequests: true, // Don't count successful requests
  message: 'Too many login attempts from this IP, please try again after 15 minutes.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Payment endpoint rate limiter
const paymentLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // Limit each IP to 20 payment attempts per hour
  message: 'Too many payment attempts, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Upload rate limiter
const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 30, // Limit each IP to 30 uploads per hour
  message: 'Too many file uploads, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Review/Feedback rate limiter
const reviewLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Limit each IP to 10 reviews per hour
  message: 'Too many reviews submitted, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Order creation rate limiter
const orderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 orders per 15 minutes
  message: 'Too many orders created, please slow down.',
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Security Middleware Configuration
 */

// Data sanitization against NoSQL query injection
// Custom implementation for Express 5 compatibility
const sanitizeData = (req, res, next) => {
  // Helper function to recursively sanitize objects
  const sanitize = (obj) => {
    if (!obj || typeof obj !== 'object') return obj;

    const sanitized = Array.isArray(obj) ? [] : {};

    for (const key in obj) {
      // Skip keys containing $ or . (potential NoSQL injection)
      if (key.includes('$') || key.includes('.')) {
        console.warn(`[Security] Data sanitization: Removed prohibited key "${key}"`);
        continue;
      }

      // Recursively sanitize nested objects
      if (typeof obj[key] === 'object' && obj[key] !== null) {
        sanitized[key] = sanitize(obj[key]);
      } else {
        sanitized[key] = obj[key];
      }
    }

    return sanitized;
  };

  // Sanitize req.body
  if (req.body && typeof req.body === 'object') {
    req.body = sanitize(req.body);
  }

  // Sanitize req.params
  if (req.params && typeof req.params === 'object') {
    req.params = sanitize(req.params);
  }

  // Sanitize req.query (Express 5 compatible)
  if (req.query && typeof req.query === 'object') {
    const sanitizedQuery = sanitize({ ...req.query });
    // Clear existing query and reassign
    for (const key in req.query) {
      delete req.query[key];
    }
    Object.assign(req.query, sanitizedQuery);
  }

  next();
};

// Data sanitization against XSS
// Custom implementation for Express 5 compatibility
const preventXSS = (req, res, next) => {
  // Helper function to sanitize strings from XSS
  const cleanXSS = (value) => {
    if (typeof value === 'string') {
      // Remove potentially dangerous HTML/script tags and attributes
      return value
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
        .replace(/javascript:/gi, '')
        .replace(/on\w+\s*=/gi, '')
        .replace(/<embed\b[^>]*>/gi, '')
        .replace(/<object\b[^>]*>/gi, '');
    }

    if (typeof value === 'object' && value !== null) {
      if (Array.isArray(value)) {
        return value.map(cleanXSS);
      }

      const cleaned = {};
      for (const key in value) {
        cleaned[key] = cleanXSS(value[key]);
      }
      return cleaned;
    }

    return value;
  };

  // Clean body
  if (req.body) {
    req.body = cleanXSS(req.body);
  }

  // Clean params
  if (req.params) {
    req.params = cleanXSS(req.params);
  }

  // Clean query (Express 5 compatible)
  if (req.query && typeof req.query === 'object') {
    const cleanedQuery = cleanXSS({ ...req.query });
    for (const key in req.query) {
      delete req.query[key];
    }
    Object.assign(req.query, cleanedQuery);
  }

  next();
};

// Prevent HTTP Parameter Pollution
const preventParamPollution = hpp({
  whitelist: [
    'price', // Allow multiple price filters
    'category', // Allow multiple category filters
    'rating', // Allow multiple rating filters
    'sort', // Allow sorting parameters
  ],
});

/**
 * Enhanced Helmet Configuration
 */
const helmetConfig = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      scriptSrc: ["'self'", "'unsafe-inline'", 'https://js.stripe.com'],
      frameSrc: ["'self'", 'https://js.stripe.com'],
      imgSrc: ["'self'", 'data:', 'https:', 'blob:'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      connectSrc: ["'self'", 'https://api.stripe.com'],
    },
  },
  crossOriginEmbedderPolicy: false, // Required for some Stripe features
  crossOriginResourcePolicy: { policy: 'cross-origin' }, // Allow loading external resources
});

/**
 * CORS Configuration
 */
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);

    const allowedOrigins = [
      'http://localhost:5173', // Vite dev server
      'http://localhost:3000', // React dev server (alternative)
      'http://localhost:5000', // Same origin
      process.env.FRONTEND_URL, // Production frontend URL
    ].filter(Boolean);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.warn(`Blocked CORS request from origin: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true, // Allow cookies
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  maxAge: 86400, // 24 hours
};

/**
 * Request logging for security events
 */
const securityLogger = (req, res, next) => {
  const sensitiveRoutes = ['/api/auth', '/api/payments'];

  if (sensitiveRoutes.some(route => req.path.startsWith(route))) {
    console.log(`[SECURITY] ${req.method} ${req.path} from IP: ${req.ip} at ${new Date().toISOString()}`);
  }

  next();
};

/**
 * Detect and prevent suspicious activity
 */
const suspiciousActivityDetector = (req, res, next) => {
  const suspiciousPatterns = [
    /(<script[\s\S]*?>[\s\S]*?<\/script>)/gi, // Script tags
    /(javascript:)/gi, // JavaScript protocol
    /(onload=|onerror=|onclick=)/gi, // Event handlers
    /(\$\{|\$\()/g, // Template injection
    /(union.*select|insert.*into|delete.*from)/gi, // SQL injection attempts
    /(\.\.|\/etc\/passwd|\/proc\/)/g, // Path traversal
  ];

  const checkString = JSON.stringify(req.body) + JSON.stringify(req.query) + JSON.stringify(req.params);

  for (const pattern of suspiciousPatterns) {
    if (pattern.test(checkString)) {
      console.error(`[SECURITY ALERT] Suspicious activity detected from IP: ${req.ip}`);
      console.error(`Pattern matched: ${pattern}`);
      console.error(`Request: ${req.method} ${req.path}`);
      console.error(`Body: ${JSON.stringify(req.body)}`);

      return res.status(400).json({
        success: false,
        message: 'Invalid request detected. This incident has been logged.',
      });
    }
  }

  next();
};

/**
 * IP-based blocking (example - integrate with Redis for production)
 */
const blockedIPs = new Set();

const ipBlocker = (req, res, next) => {
  const clientIP = req.ip || req.connection.remoteAddress;

  if (blockedIPs.has(clientIP)) {
    console.error(`[SECURITY] Blocked request from banned IP: ${clientIP}`);
    return res.status(403).json({
      success: false,
      message: 'Access denied.',
    });
  }

  next();
};

/**
 * Block common attack patterns in User-Agent
 */
const userAgentFilter = (req, res, next) => {
  const userAgent = req.get('User-Agent') || '';

  const suspiciousAgents = [
    /sqlmap/i,
    /nikto/i,
    /nmap/i,
    /masscan/i,
    /nessus/i,
    /burp/i,
    /havij/i,
  ];

  if (suspiciousAgents.some(pattern => pattern.test(userAgent))) {
    console.error(`[SECURITY ALERT] Suspicious User-Agent detected: ${userAgent} from IP: ${req.ip}`);
    return res.status(403).json({
      success: false,
      message: 'Access denied.',
    });
  }

  next();
};

/**
 * Request size limiter to prevent DoS
 */
const requestSizeLimiter = (maxSize = '10mb') => {
  return (req, res, next) => {
    const contentLength = req.get('content-length');

    if (contentLength && parseInt(contentLength) > parseInt(maxSize) * 1024 * 1024) {
      console.error(`[SECURITY] Request too large: ${contentLength} bytes from IP: ${req.ip}`);
      return res.status(413).json({
        success: false,
        message: 'Request entity too large.',
      });
    }

    next();
  };
};

/**
 * Validate JSON payloads
 */
const jsonValidator = (err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    console.error(`[SECURITY] Invalid JSON from IP: ${req.ip}`);
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload.',
    });
  }
  next(err);
};

module.exports = {
  // Rate limiters
  apiLimiter,
  authLimiter,
  paymentLimiter,
  uploadLimiter,
  reviewLimiter,
  orderLimiter,

  // Security middleware
  sanitizeData,
  preventXSS,
  preventParamPollution,
  helmetConfig,
  corsOptions,
  securityLogger,
  suspiciousActivityDetector,
  ipBlocker,
  userAgentFilter,
  requestSizeLimiter,
  jsonValidator,

  // Utility function to block IP
  blockIP: (ip) => blockedIPs.add(ip),
  unblockIP: (ip) => blockedIPs.delete(ip),
  isIPBlocked: (ip) => blockedIPs.has(ip),
};
