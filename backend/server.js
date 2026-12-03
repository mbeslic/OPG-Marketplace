const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const {
  helmetConfig,
  corsOptions,
  sanitizeData,
  preventXSS,
  preventParamPollution,
  apiLimiter,
  authLimiter,
  paymentLimiter,
  uploadLimiter,
  reviewLimiter,
  orderLimiter,
  securityLogger,
  suspiciousActivityDetector,
  ipBlocker,
  userAgentFilter,
  requestSizeLimiter,
  jsonValidator,
} = require('./middleware/security');
const {
  originValidation,
  jwtCsrfProtection,
  getCsrfToken,
} = require('./middleware/csrf');

// Load environment variables
dotenv.config();

// Connect to database
connectDB();

// Initialize express app
const app = express();

// Trust proxy - important for rate limiting and IP detection
app.set('trust proxy', 1);

// Security middleware (early in the chain)
app.use(ipBlocker);
app.use(userAgentFilter);
app.use(helmetConfig);
app.use(cors(corsOptions));

// Request size limiter
app.use(requestSizeLimiter('10mb'));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// JSON validation
app.use(jsonValidator);

// Data sanitization
app.use(sanitizeData);
app.use(preventXSS);
app.use(preventParamPollution);

// Security event logging
app.use(securityLogger);

// Suspicious activity detection
app.use(suspiciousActivityDetector);

// CSRF Protection
app.use(originValidation);
app.use(jwtCsrfProtection);

// Serve static files (uploads) with optimization
const { optimizedImageServing } = require('./middleware/imageOptimization');
app.use('/uploads', optimizedImageServing('uploads', {
  maxAge: 86400000, // 1 day
  immutable: false,
  etag: true,
  lastModified: true,
}));

// Logging middleware (development only)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Apply general rate limiter to all API routes
app.use('/api', apiLimiter);

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to OPG Marketplace API' });
});

// CSRF token endpoint
app.get('/api/csrf-token', getCsrfToken);

// Mount routes with specific rate limiters
app.use('/api/auth', authLimiter, require('./routes/authRoutes'));
app.use('/api/farms', require('./routes/farmRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/orders', orderLimiter, require('./routes/orderRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/upload', uploadLimiter, require('./routes/uploadRoutes'));
app.use('/api/search', require('./routes/searchRoutes'));
app.use('/api/analytics', require('./routes/analyticsRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/reviews', reviewLimiter, require('./routes/reviewRoutes'));
app.use('/api/payments', paymentLimiter, require('./routes/paymentRoutes'));

// Handle 404 routes
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({
    message: err.message || 'Server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});