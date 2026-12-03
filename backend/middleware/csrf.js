const crypto = require('crypto');

/**
 * CSRF Protection Middleware
 *
 * For API-based applications using JWT, traditional CSRF tokens may not be necessary
 * since JWTs in Authorization headers are not automatically sent by browsers.
 * However, we implement CSRF protection for additional security layers.
 *
 * This uses a double-submit cookie pattern for stateless CSRF protection.
 */

// Store for CSRF tokens (in production, use Redis)
const tokenStore = new Map();

// Token expiration time (15 minutes)
const TOKEN_EXPIRY = 15 * 60 * 1000;

/**
 * Generate CSRF token
 */
const generateToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

/**
 * Middleware to generate and set CSRF token
 * Use this on routes that render forms or need CSRF protection
 */
const csrfTokenGenerator = (req, res, next) => {
  // Generate token
  const token = generateToken();
  const expiresAt = Date.now() + TOKEN_EXPIRY;

  // Store token with expiration
  tokenStore.set(token, { expiresAt, ip: req.ip });

  // Clean up expired tokens (simple garbage collection)
  if (tokenStore.size > 1000) {
    const now = Date.now();
    for (const [key, value] of tokenStore.entries()) {
      if (value.expiresAt < now) {
        tokenStore.delete(key);
      }
    }
  }

  // Set token in response header and attach to request
  res.set('X-CSRF-Token', token);
  req.csrfToken = token;

  next();
};

/**
 * Middleware to validate CSRF token
 * Use this on state-changing operations (POST, PUT, DELETE, PATCH)
 */
const csrfProtection = (req, res, next) => {
  // Skip CSRF check for safe methods
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  // Get token from header or body
  const token = req.get('X-CSRF-Token') || req.body._csrf || req.query._csrf;

  // Check if token exists
  if (!token) {
    console.warn(`[CSRF] Missing CSRF token from IP: ${req.ip}`);
    return res.status(403).json({
      success: false,
      message: 'CSRF token missing.',
      code: 'CSRF_TOKEN_MISSING',
    });
  }

  // Validate token
  const tokenData = tokenStore.get(token);

  if (!tokenData) {
    console.warn(`[CSRF] Invalid CSRF token from IP: ${req.ip}`);
    return res.status(403).json({
      success: false,
      message: 'Invalid CSRF token.',
      code: 'CSRF_TOKEN_INVALID',
    });
  }

  // Check if token is expired
  if (tokenData.expiresAt < Date.now()) {
    tokenStore.delete(token);
    console.warn(`[CSRF] Expired CSRF token from IP: ${req.ip}`);
    return res.status(403).json({
      success: false,
      message: 'CSRF token expired.',
      code: 'CSRF_TOKEN_EXPIRED',
    });
  }

  // Optionally verify IP (stricter security, may cause issues with proxies)
  if (process.env.CSRF_VALIDATE_IP === 'true' && tokenData.ip !== req.ip) {
    console.warn(`[CSRF] CSRF token IP mismatch. Expected: ${tokenData.ip}, Got: ${req.ip}`);
    return res.status(403).json({
      success: false,
      message: 'CSRF token validation failed.',
      code: 'CSRF_TOKEN_IP_MISMATCH',
    });
  }

  // Token is valid - delete it (one-time use)
  tokenStore.delete(token);

  next();
};

/**
 * Origin validation middleware
 * Validates request origin header matches allowed origins
 */
const originValidation = (req, res, next) => {
  // Skip for safe methods
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  const origin = req.get('Origin') || req.get('Referer');

  if (!origin) {
    // No origin header - could be a non-browser client
    // Allow if JWT authentication is present
    if (req.get('Authorization')) {
      return next();
    }

    console.warn(`[ORIGIN] Missing origin/referer header from IP: ${req.ip}`);
    return res.status(403).json({
      success: false,
      message: 'Origin validation failed.',
      code: 'ORIGIN_MISSING',
    });
  }

  const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:3000',
    'http://localhost:5000',
    process.env.FRONTEND_URL,
  ].filter(Boolean);

  const originUrl = new URL(origin);
  const isAllowed = allowedOrigins.some(allowed => {
    const allowedUrl = new URL(allowed);
    return originUrl.origin === allowedUrl.origin;
  });

  if (!isAllowed) {
    console.warn(`[ORIGIN] Invalid origin: ${origin} from IP: ${req.ip}`);
    return res.status(403).json({
      success: false,
      message: 'Origin not allowed.',
      code: 'ORIGIN_NOT_ALLOWED',
    });
  }

  next();
};

/**
 * SameSite cookie configuration helper
 * For session-based CSRF protection if needed
 */
const sameSiteCookieConfig = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
  maxAge: 24 * 60 * 60 * 1000, // 24 hours
};

/**
 * Double-submit cookie CSRF protection
 * Alternative to token store approach
 */
const doubleSubmitCookie = (req, res, next) => {
  // Skip for safe methods
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    // Set cookie for future requests
    if (!req.cookies || !req.cookies.csrfToken) {
      const token = generateToken();
      res.cookie('csrfToken', token, sameSiteCookieConfig);
    }
    return next();
  }

  // For state-changing requests, validate token
  const cookieToken = req.cookies?.csrfToken;
  const headerToken = req.get('X-CSRF-Token');

  if (!cookieToken || !headerToken) {
    console.warn(`[CSRF] Missing double-submit tokens from IP: ${req.ip}`);
    return res.status(403).json({
      success: false,
      message: 'CSRF protection failed.',
      code: 'CSRF_DOUBLE_SUBMIT_MISSING',
    });
  }

  if (cookieToken !== headerToken) {
    console.warn(`[CSRF] Double-submit token mismatch from IP: ${req.ip}`);
    return res.status(403).json({
      success: false,
      message: 'CSRF protection failed.',
      code: 'CSRF_DOUBLE_SUBMIT_MISMATCH',
    });
  }

  next();
};

/**
 * Custom header validation
 * Checks for custom header that only JavaScript can set
 */
const customHeaderValidation = (req, res, next) => {
  // Skip for safe methods
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  // Check for custom header (set by frontend)
  const customHeader = req.get('X-Requested-With');

  if (customHeader !== 'XMLHttpRequest' && !req.get('Authorization')) {
    console.warn(`[CSRF] Missing X-Requested-With header from IP: ${req.ip}`);
    return res.status(403).json({
      success: false,
      message: 'Invalid request.',
      code: 'CUSTOM_HEADER_MISSING',
    });
  }

  next();
};

/**
 * JWT-based CSRF protection
 * For APIs using JWT, validate that JWT is in Authorization header (not cookies)
 * This prevents CSRF since browsers don't auto-send Authorization headers
 */
const jwtCsrfProtection = (req, res, next) => {
  // Skip for safe methods
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  // If request requires authentication, ensure JWT is in header
  const authHeader = req.get('Authorization');

  // If JWT is in cookie instead of header, it's vulnerable to CSRF
  if (!authHeader && req.cookies?.token) {
    console.warn(`[CSRF] JWT in cookie instead of header from IP: ${req.ip}`);
    return res.status(403).json({
      success: false,
      message: 'Authentication must be in Authorization header.',
      code: 'JWT_CSRF_PROTECTION',
    });
  }

  next();
};

/**
 * Get CSRF token for client
 * Endpoint to retrieve CSRF token
 */
const getCsrfToken = (req, res) => {
  const token = generateToken();
  const expiresAt = Date.now() + TOKEN_EXPIRY;

  tokenStore.set(token, { expiresAt, ip: req.ip });

  res.json({
    success: true,
    csrfToken: token,
    expiresIn: TOKEN_EXPIRY / 1000, // seconds
  });
};

/**
 * Clear expired tokens periodically
 */
setInterval(() => {
  const now = Date.now();
  let cleaned = 0;

  for (const [key, value] of tokenStore.entries()) {
    if (value.expiresAt < now) {
      tokenStore.delete(key);
      cleaned++;
    }
  }

  if (cleaned > 0) {
    console.log(`[CSRF] Cleaned ${cleaned} expired tokens`);
  }
}, 5 * 60 * 1000); // Clean every 5 minutes

module.exports = {
  csrfTokenGenerator,
  csrfProtection,
  originValidation,
  doubleSubmitCookie,
  customHeaderValidation,
  jwtCsrfProtection,
  getCsrfToken,
  sameSiteCookieConfig,
};
