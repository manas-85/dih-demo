/**
 * Server-side Initialization Script
 * 
 * This script initializes the global error handler for Next.js applications.
 * It should be imported early in the application lifecycle, typically in:
 * - next.config.js (for build-time initialization)
 * - A custom server file
 * - The main application entry point
 * 
 * @author Augment-UI Team
 * @version 1.0.0
 */

const { initializeNextJsErrorHandler } = require('./nextjs-integration');

/**
 * Configuration for the error handler based on environment
 */
const getErrorHandlerConfig = () => {
  const isProduction = process.env.NODE_ENV === 'production';
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  return {
    // Enable graceful shutdown in production
    ENABLE_GRACEFUL_SHUTDOWN: isProduction,
    
    // Capture more details in development
    CAPTURE_REQUEST_CONTEXT: true,
    CAPTURE_STACK_TRACES: true,
    
    // Error thresholds
    MAX_ERRORS_BEFORE_SHUTDOWN: isProduction ? 10 : 50,
    ERROR_COUNT_WINDOW: isProduction ? 60000 : 300000, // 1 min prod, 5 min dev
    
    // Logging configuration
    LOG_LEVEL: isDevelopment ? 'debug' : 'error',
    ENABLE_CONSOLE: isDevelopment,
    
    // File system settings
    MAX_LOG_FILES: isProduction ? 168 : 24, // 7 days prod, 1 day dev
    MAX_FILE_SIZE: isProduction ? 100 * 1024 * 1024 : 10 * 1024 * 1024, // 100MB prod, 10MB dev
    
    // Buffer settings
    BUFFER_SIZE: isProduction ? 100 : 10,
    FLUSH_INTERVAL: isProduction ? 5000 : 1000
  };
};

/**
 * Initializes the error handler with environment-specific configuration
 */
function initializeErrorHandler() {
  try {
    const config = getErrorHandlerConfig();
    
    console.log('Initializing global error handler with config:', {
      nodeEnv: process.env.NODE_ENV,
      ...config
    });
    
    initializeNextJsErrorHandler(config);
    
    console.log('Global error handler initialized successfully');
    
  } catch (error) {
    console.error('Failed to initialize error handler:', error);
    
    // Fallback to basic error handling
    process.on('uncaughtException', (err) => {
      console.error('Uncaught Exception (fallback):', err);
      process.exit(1);
    });
    
    process.on('unhandledRejection', (reason, promise) => {
      console.error('Unhandled Rejection (fallback):', reason);
    });
  }
}

/**
 * Sets up environment variables for the error handler
 */
function setupEnvironmentVariables() {
  // Set Next.js version if not already set
  if (!process.env.NEXT_VERSION) {
    try {
      const packageJson = require('../package.json');
      if (packageJson.dependencies?.next) {
        process.env.NEXT_VERSION = packageJson.dependencies.next;
      }
    } catch (error) {
      // Ignore if package.json is not accessible
    }
  }
  
  // Set additional environment variables
  process.env.ERROR_HANDLER_INITIALIZED = 'true';
  process.env.ERROR_HANDLER_VERSION = '1.0.0';
}

/**
 * Main initialization function
 */
function initialize() {
  // Only initialize once
  if (process.env.ERROR_HANDLER_INITIALIZED === 'true') {
    console.log('Error handler already initialized, skipping...');
    return;
  }
  
  setupEnvironmentVariables();
  initializeErrorHandler();
}

// Auto-initialize if this module is imported
if (require.main === module) {
  // If this script is run directly
  initialize();
} else {
  // If this module is imported, initialize immediately
  initialize();
}

module.exports = {
  initialize,
  initializeErrorHandler,
  getErrorHandlerConfig,
  setupEnvironmentVariables
};
