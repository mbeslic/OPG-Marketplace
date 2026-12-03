/**
 * Security Audit Script
 *
 * Run with: node scripts/security-audit.js
 *
 * This script performs a comprehensive security audit of the application
 */

const fs = require('fs');
const path = require('path');

console.log('='.repeat(60));
console.log('OPG Marketplace - Security Audit');
console.log('='.repeat(60));
console.log();

const issues = [];
const warnings = [];
const passed = [];

// Helper functions
const checkFile = (filePath) => {
  try {
    return fs.existsSync(filePath);
  } catch {
    return false;
  }
};

const readFile = (filePath) => {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch {
    return null;
  }
};

const checkEnvVar = (varName) => {
  return process.env[varName] !== undefined && process.env[varName] !== '';
};

// 1. Environment Variables Check
console.log('1. Checking Environment Variables...');
console.log('-'.repeat(60));

const requiredEnvVars = [
  'MONGO_URI',
  'JWT_SECRET',
  'STRIPE_SECRET_KEY',
  'STRIPE_PUBLISHABLE_KEY',
];

const recommendedEnvVars = [
  'NODE_ENV',
  'PORT',
  'FRONTEND_URL',
  'STRIPE_WEBHOOK_SECRET',
];

requiredEnvVars.forEach(varName => {
  if (checkEnvVar(varName)) {
    passed.push(`✓ ${varName} is set`);
  } else {
    issues.push(`✗ ${varName} is MISSING or empty`);
  }
});

recommendedEnvVars.forEach(varName => {
  if (checkEnvVar(varName)) {
    passed.push(`✓ ${varName} is set`);
  } else {
    warnings.push(`⚠ ${varName} is not set (recommended)`);
  }
});

// Check for strong JWT secret
if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
  warnings.push('⚠ JWT_SECRET should be at least 32 characters long');
} else if (process.env.JWT_SECRET) {
  passed.push('✓ JWT_SECRET has adequate length');
}

console.log();

// 2. Security Middleware Check
console.log('2. Checking Security Middleware...');
console.log('-'.repeat(60));

const serverFile = readFile(path.join(__dirname, '../server.js'));
if (serverFile) {
  const securityChecks = [
    { name: 'Helmet', pattern: /helmet/i },
    { name: 'CORS', pattern: /cors/i },
    { name: 'Rate Limiting', pattern: /rate.*limit|limiter/i },
    { name: 'Data Sanitization', pattern: /sanitize|mongoSanitize/i },
    { name: 'XSS Protection', pattern: /xss/i },
    { name: 'HPP Protection', pattern: /hpp/i },
  ];

  securityChecks.forEach(check => {
    if (check.pattern.test(serverFile)) {
      passed.push(`✓ ${check.name} is implemented`);
    } else {
      issues.push(`✗ ${check.name} is NOT implemented`);
    }
  });
} else {
  issues.push('✗ Could not read server.js file');
}

console.log();

// 3. Authentication Check
console.log('3. Checking Authentication Implementation...');
console.log('-'.repeat(60));

const authMiddleware = readFile(path.join(__dirname, '../middleware/auth.js'));
if (authMiddleware) {
  if (/jwt\.verify/.test(authMiddleware)) {
    passed.push('✓ JWT verification is implemented');
  } else {
    issues.push('✗ JWT verification not found');
  }

  if (/bcrypt/.test(authMiddleware)) {
    passed.push('✓ Password hashing (bcrypt) is used');
  } else {
    warnings.push('⚠ Bcrypt not found in auth middleware');
  }
} else {
  warnings.push('⚠ Could not read auth.js file');
}

console.log();

// 4. Input Validation Check
console.log('4. Checking Input Validation...');
console.log('-'.repeat(60));

const controllersDir = path.join(__dirname, '../controllers');
if (fs.existsSync(controllersDir)) {
  const controllers = fs.readdirSync(controllersDir).filter(f => f.endsWith('.js'));
  let validationFound = false;

  controllers.forEach(controller => {
    const content = readFile(path.join(controllersDir, controller));
    if (content && /validator|validate|sanitize/.test(content)) {
      validationFound = true;
    }
  });

  if (validationFound) {
    passed.push('✓ Input validation found in controllers');
  } else {
    warnings.push('⚠ Limited input validation found');
  }
} else {
  warnings.push('⚠ Controllers directory not found');
}

console.log();

// 5. Sensitive Data Check
console.log('5. Checking for Sensitive Data Exposure...');
console.log('-'.repeat(60));

const sensitivePatterns = [
  { name: 'Hardcoded passwords', pattern: /password\s*=\s*['"][^'"]{6,}['"]/ },
  { name: 'Hardcoded API keys', pattern: /(api[_-]?key|secret[_-]?key)\s*=\s*['"][^'"]{10,}['"]/ },
  { name: 'Hardcoded tokens', pattern: /token\s*=\s*['"][^'"]{20,}['"]/ },
];

const filesToCheck = [
  'server.js',
  'config/db.js',
  ...fs.readdirSync(controllersDir).map(f => `controllers/${f}`),
];

let sensitiveDataFound = false;

filesToCheck.forEach(file => {
  const content = readFile(path.join(__dirname, '..', file));
  if (content) {
    sensitivePatterns.forEach(check => {
      if (check.pattern.test(content)) {
        issues.push(`✗ Possible ${check.name} in ${file}`);
        sensitiveDataFound = true;
      }
    });
  }
});

if (!sensitiveDataFound) {
  passed.push('✓ No obvious hardcoded sensitive data found');
}

console.log();

// 6. HTTPS/SSL Check
console.log('6. Checking HTTPS/SSL Configuration...');
console.log('-'.repeat(60));

if (process.env.NODE_ENV === 'production') {
  if (serverFile && /https\.createServer/.test(serverFile)) {
    passed.push('✓ HTTPS server detected');
  } else {
    warnings.push('⚠ HTTPS not configured (required for production)');
  }
} else {
  passed.push('✓ Development mode - HTTPS not required');
}

console.log();

// 7. Error Handling Check
console.log('7. Checking Error Handling...');
console.log('-'.repeat(60));

if (serverFile && /app\.use.*\(err,\s*req,\s*res,\s*next\)/.test(serverFile)) {
  passed.push('✓ Global error handler is implemented');
} else {
  issues.push('✗ Global error handler not found');
}

if (serverFile && /process\.env\.NODE_ENV.*development.*stack/.test(serverFile)) {
  passed.push('✓ Stack traces hidden in production');
} else {
  warnings.push('⚠ Stack trace exposure not properly handled');
}

console.log();

// 8. Database Security Check
console.log('8. Checking Database Security...');
console.log('-'.repeat(60));

if (process.env.MONGO_URI) {
  if (process.env.MONGO_URI.includes('@') && process.env.MONGO_URI.includes('mongodb')) {
    passed.push('✓ MongoDB connection string uses authentication');
  } else {
    issues.push('✗ MongoDB connection may not be authenticated');
  }

  if (process.env.MONGO_URI.includes('retryWrites') || process.env.MONGO_URI.includes('w=majority')) {
    passed.push('✓ MongoDB write concern configured');
  } else {
    warnings.push('⚠ Consider adding write concern to MongoDB URI');
  }
}

console.log();

// 9. File Upload Security Check
console.log('9. Checking File Upload Security...');
console.log('-'.repeat(60));

const uploadController = readFile(path.join(__dirname, '../controllers/uploadController.js'));
if (uploadController) {
  if (/fileFilter/.test(uploadController)) {
    passed.push('✓ File type filtering is implemented');
  } else {
    warnings.push('⚠ File type filtering not found');
  }

  if (/limits/.test(uploadController)) {
    passed.push('✓ File size limits are configured');
  } else {
    warnings.push('⚠ File size limits not found');
  }
} else {
  warnings.push('⚠ Upload controller not found');
}

console.log();

// 10. Dependencies Security Check
console.log('10. Checking Dependencies...');
console.log('-'.repeat(60));

const packageJson = readFile(path.join(__dirname, '../package.json'));
if (packageJson) {
  try {
    const pkg = JSON.parse(packageJson);
    const dependencies = Object.keys(pkg.dependencies || {});

    const securityPackages = [
      'helmet',
      'express-rate-limit',
      'express-mongo-sanitize',
      'xss-clean',
      'hpp',
      'cors',
    ];

    securityPackages.forEach(pkgName => {
      if (dependencies.includes(pkgName)) {
        passed.push(`✓ ${pkgName} is installed`);
      } else {
        warnings.push(`⚠ ${pkgName} is not installed`);
      }
    });
  } catch (e) {
    warnings.push('⚠ Could not parse package.json');
  }
}

console.log();

// 11. Payment Security Check
console.log('11. Checking Payment Security...');
console.log('-'.repeat(60));

const paymentController = readFile(path.join(__dirname, '../controllers/paymentController.js'));
if (paymentController) {
  if (/stripe\.webhooks\.constructEvent/.test(paymentController)) {
    passed.push('✓ Stripe webhook signature verification is implemented');
  } else {
    warnings.push('⚠ Stripe webhook signature verification not found');
  }

  if (/protect|auth/.test(paymentController) || /protect/.test(readFile(path.join(__dirname, '../routes/paymentRoutes.js')))) {
    passed.push('✓ Payment endpoints are protected');
  } else {
    issues.push('✗ Payment endpoints may not be protected');
  }
}

console.log();

// 12. CORS Configuration Check
console.log('12. Checking CORS Configuration...');
console.log('-'.repeat(60));

if (serverFile) {
  if (/cors\s*\(\s*\{/.test(serverFile) || /corsOptions/.test(serverFile)) {
    passed.push('✓ CORS is configured with options');
  } else {
    warnings.push('⚠ CORS may be too permissive (allowing all origins)');
  }
}

console.log();

// Print Results
console.log('='.repeat(60));
console.log('AUDIT RESULTS');
console.log('='.repeat(60));
console.log();

console.log(`PASSED: ${passed.length}`);
console.log(`WARNINGS: ${warnings.length}`);
console.log(`ISSUES: ${issues.length}`);
console.log();

if (issues.length > 0) {
  console.log('⚠️  CRITICAL ISSUES:');
  console.log('-'.repeat(60));
  issues.forEach(issue => console.log(issue));
  console.log();
}

if (warnings.length > 0) {
  console.log('⚠️  WARNINGS:');
  console.log('-'.repeat(60));
  warnings.forEach(warning => console.log(warning));
  console.log();
}

console.log('✅ PASSED CHECKS:');
console.log('-'.repeat(60));
passed.forEach(pass => console.log(pass));
console.log();

// Overall Score
const totalChecks = passed.length + warnings.length + issues.length;
const score = Math.round((passed.length / totalChecks) * 100);

console.log('='.repeat(60));
console.log(`SECURITY SCORE: ${score}%`);
console.log('='.repeat(60));
console.log();

// Recommendations
console.log('RECOMMENDATIONS:');
console.log('-'.repeat(60));
console.log('1. Address all critical issues immediately');
console.log('2. Review and resolve warnings before production');
console.log('3. Run npm audit to check for vulnerable dependencies');
console.log('4. Enable HTTPS in production');
console.log('5. Implement proper logging and monitoring');
console.log('6. Regular security audits and penetration testing');
console.log('7. Keep dependencies up to date');
console.log('8. Use environment-specific configurations');
console.log('9. Implement rate limiting for all sensitive endpoints');
console.log('10. Enable two-factor authentication for admin users');
console.log();

// Exit with error code if critical issues found
if (issues.length > 0) {
  console.log('❌ Security audit FAILED - Critical issues found');
  process.exit(1);
} else if (warnings.length > 5) {
  console.log('⚠️  Security audit passed with warnings');
  process.exit(0);
} else {
  console.log('✅ Security audit PASSED');
  process.exit(0);
}
