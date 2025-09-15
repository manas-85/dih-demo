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
const devLogger = require('./dev-logging-handler');
const { getEnvironmentConfig, isDevelopmentEnvironment } = require('./environment-config');

/**
 * Configuration for the error handler based on environment
 */
const getErrorHandlerConfig = () => {
  const envConfig = getEnvironmentConfig();
  
  return {
    // Enable graceful shutdown based on environment
    ENABLE_GRACEFUL_SHUTDOWN: envConfig.ENABLE_GRACEFUL_SHUTDOWN,
    
    // Capture more details in development
    CAPTURE_REQUEST_CONTEXT: envConfig.CAPTURE_REQUEST_CONTEXT,
    CAPTURE_STACK_TRACES: envConfig.CAPTURE_STACK_TRACES,
    
    // Error thresholds
    MAX_ERRORS_BEFORE_SHUTDOWN: envConfig.MAX_ERRORS_BEFORE_SHUTDOWN,
    ERROR_COUNT_WINDOW: envConfig.ERROR_COUNT_WINDOW,
    
    // Logging configuration
    LOG_LEVEL: envConfig.LOG_LEVEL,
    ENABLE_CONSOLE: envConfig.ENABLE_CONSOLE_LOGGING,
    
    // File system settings
    MAX_LOG_FILES: envConfig.MAX_LOG_FILES,
    MAX_FILE_SIZE: envConfig.MAX_FILE_SIZE,
    
    // Buffer settings
    BUFFER_SIZE: envConfig.BUFFER_SIZE,
    FLUSH_INTERVAL: envConfig.FLUSH_INTERVAL
  };
};

/**
 * Initializes the error handler with environment-specific configuration
 */
function initializeErrorHandler() {
  try {
    const config = getErrorHandlerConfig();
    const envConfig = getEnvironmentConfig();
    
    // Initialize development logger if in development environment
    if (isDevelopmentEnvironment()) {
      devLogger.initialize({
        LOG_LEVEL: envConfig.LOG_LEVEL,
        ENABLE_CONSOLE_LOGGING: envConfig.ENABLE_CONSOLE_LOGGING,
        ENABLE_FILE_LOGGING: envConfig.ENABLE_FILE_LOGGING,
        ENABLE_COLORED_OUTPUT: envConfig.ENABLE_COLORED_OUTPUT,
        ENABLE_TIMESTAMPS: envConfig.ENABLE_TIMESTAMPS,
        ENABLE_LOG_LEVELS: envConfig.ENABLE_LOG_LEVELS,
        ENABLE_SOURCE_LOCATION: envConfig.ENABLE_SOURCE_LOCATION,
        BUFFER_SIZE: envConfig.BUFFER_SIZE,
        FLUSH_INTERVAL: envConfig.FLUSH_INTERVAL,
        MAX_LOG_FILES: envConfig.MAX_LOG_FILES,
        MAX_FILE_SIZE: envConfig.MAX_FILE_SIZE
      });
      
      devLogger.info('Initializing global error handler with development config', {
        environment: envConfig.environment,
        nodeEnv: process.env.NODE_ENV,
        config: config
      });
    } else {
      console.log('Initializing global error handler with config:', {
        nodeEnv: process.env.NODE_ENV,
        ...config
      });
    }
    
    initializeNextJsErrorHandler(config);
    
    if (isDevelopmentEnvironment()) {
      devLogger.success('Global error handler initialized successfully');
    } else {
      console.log('Global error handler initialized successfully');
    }
    
  } catch (error) {
    if (isDevelopmentEnvironment()) {
      devLogger.error('Failed to initialize error handler', { error: error.message }, error);
    } else {
      console.error('Failed to initialize error handler:', error);
    }
    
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
