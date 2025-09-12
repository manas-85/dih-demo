/**
 * Error Handler Setup Script
 * 
 * This script sets up and tests the global error handler system.
 * Run this script after installation to verify everything is working correctly.
 * 
 * Usage: node log/setup.js
 * 
 * @author Augment-UI Team
 * @version 1.0.0
 */

const fs = require('fs');
const path = require('path');

/**
 * Colors for console output
 */
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

/**
 * Log a colored message
 */
function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

/**
 * Check if a file exists
 */
function fileExists(filePath) {
  try {
    return fs.existsSync(filePath);
  } catch (error) {
    return false;
  }
}

/**
 * Check if a directory exists
 */
function directoryExists(dirPath) {
  try {
    return fs.statSync(dirPath).isDirectory();
  } catch (error) {
    return false;
  }
}

/**
 * Check if a module can be required
 */
function canRequire(modulePath) {
  try {
    require(modulePath);
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Main setup function
 */
async function setup() {
  log('🚀 Setting up Global Error Handler for Next.js', 'cyan');
  log('=' .repeat(60), 'blue');
  
  let allChecksPassed = true;
  
  // Check 1: Verify directory structure
  log('\n📁 Checking directory structure...', 'yellow');
  
  const requiredDirs = [
    'log',
    'log/utils',
    'log/examples'
  ];
  
  for (const dir of requiredDirs) {
    if (directoryExists(dir)) {
      log(`  ✅ ${dir}/`, 'green');
    } else {
      log(`  ❌ ${dir}/ (missing)`, 'red');
      allChecksPassed = false;
    }
  }
  
  // Check 2: Verify required files
  log('\n📄 Checking required files...', 'yellow');
  
  const requiredFiles = [
    'log/error-handler.js',
    'log/utils/logger.js',
    'log/utils/sanitizer.js',
    'log/nextjs-integration.js',
    'log/server-init.js',
    'log/README.md',
    'log/examples/usage-examples.js',
    'log/examples/test-error-handler.js'
  ];
  
  for (const file of requiredFiles) {
    if (fileExists(file)) {
      log(`  ✅ ${file}`, 'green');
    } else {
      log(`  ❌ ${file} (missing)`, 'red');
      allChecksPassed = false;
    }
  }
  
  // Check 3: Verify dependencies
  log('\n📦 Checking dependencies...', 'yellow');
  
  const requiredDeps = [
    'uuid',
    'fs',
    'path',
    'crypto'
  ];
  
  for (const dep of requiredDeps) {
    if (canRequire(dep)) {
      log(`  ✅ ${dep}`, 'green');
    } else {
      log(`  ❌ ${dep} (not available)`, 'red');
      allChecksPassed = false;
    }
  }
  
  // Check 4: Verify Next.js integration
  log('\n🔗 Checking Next.js integration...', 'yellow');
  
  if (fileExists('next.config.js')) {
    const nextConfig = fs.readFileSync('next.config.js', 'utf8');
    if (nextConfig.includes('require(\'./log/server-init\')')) {
      log(`  ✅ next.config.js integration`, 'green');
    } else {
      log(`  ❌ next.config.js integration (missing)`, 'red');
      allChecksPassed = false;
    }
  } else {
    log(`  ❌ next.config.js (missing)`, 'red');
    allChecksPassed = false;
  }
  
  if (fileExists('src/app/api/log-error/route.ts')) {
    log(`  ✅ API route for error logging`, 'green');
  } else {
    log(`  ❌ API route for error logging (missing)`, 'red');
    allChecksPassed = false;
  }
  
  if (fileExists('src/app/error.tsx')) {
    const errorPage = fs.readFileSync('src/app/error.tsx', 'utf8');
    if (errorPage.includes('/api/log-error')) {
      log(`  ✅ Error page integration`, 'green');
    } else {
      log(`  ❌ Error page integration (missing)`, 'red');
      allChecksPassed = false;
    }
  } else {
    log(`  ❌ Error page (missing)`, 'red');
    allChecksPassed = false;
  }
  
  // Check 5: Test error handler functionality
  log('\n🧪 Testing error handler functionality...', 'yellow');
  
  try {
    const errorHandler = require('./error-handler');
    const logger = require('./utils/logger');
    const { sanitize } = require('./utils/sanitizer');
    
    // Test basic functionality
    errorHandler.initialize({
      ENABLE_GRACEFUL_SHUTDOWN: false,
      LOG_LEVEL: 'debug',
      ENABLE_CONSOLE: false
    });
    
    logger.info('Setup test message', { test: 'setup' });
    
    const sanitized = sanitize({ password: 'secret123', email: 'test@example.com' });
    
    if (sanitized.password === '[REDACTED]' && sanitized.email === '[EMAIL]') {
      log(`  ✅ Error handler functionality`, 'green');
    } else {
      log(`  ❌ Error handler functionality (sanitization failed)`, 'red');
      allChecksPassed = false;
    }
    
    // Cleanup
    errorHandler.shutdown();
    
  } catch (error) {
    log(`  ❌ Error handler functionality (${error.message})`, 'red');
    allChecksPassed = false;
  }
  
  // Check 6: Environment variables
  log('\n🌍 Checking environment configuration...', 'yellow');
  
  const envVars = [
    'NODE_ENV',
    'LOG_LEVEL',
    'MAX_LOG_FILES',
    'ENABLE_GRACEFUL_SHUTDOWN'
  ];
  
  for (const envVar of envVars) {
    if (process.env[envVar]) {
      log(`  ✅ ${envVar}=${process.env[envVar]}`, 'green');
    } else {
      log(`  ⚠️  ${envVar} (not set, using defaults)`, 'yellow');
    }
  }
  
  // Summary
  log('\n' + '=' .repeat(60), 'blue');
  
  if (allChecksPassed) {
    log('🎉 Setup completed successfully!', 'green');
    log('\n📋 Next steps:', 'cyan');
    log('  1. Install dependencies: npm install', 'white');
    log('  2. Run the test script: node log/examples/test-error-handler.js', 'white');
    log('  3. Start your Next.js application: npm run dev', 'white');
    log('  4. Check log files in the log/ directory', 'white');
    log('\n📚 Documentation: log/README.md', 'cyan');
    log('🧪 Examples: log/examples/', 'cyan');
  } else {
    log('❌ Setup failed! Please fix the issues above.', 'red');
    log('\n🔧 Troubleshooting:', 'yellow');
    log('  - Ensure all files are in the correct locations', 'white');
    log('  - Check that dependencies are installed', 'white');
    log('  - Verify Next.js configuration', 'white');
    log('  - Check file permissions', 'white');
  }
  
  log('\n' + '=' .repeat(60), 'blue');
}

// Run setup if this script is executed directly
if (require.main === module) {
  setup().catch(error => {
    log(`❌ Setup script failed: ${error.message}`, 'red');
    process.exit(1);
  });
}

module.exports = { setup };
