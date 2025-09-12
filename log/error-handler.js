/**
 * Global Error Handler
 * 
 * This module provides comprehensive error handling for Next.js applications:
 * - Global uncaught exception handling
 * - Unhandled promise rejection handling
 * - Request context capture
 * - Structured error logging
 * - Graceful shutdown procedures
 * - Production-ready error recovery
 * 
 * @author Augment-UI Team
 * @version 1.0.0
 */

const logger = require('./utils/logger');
const { sanitize, sanitizeHeaders, sanitizeBody, sanitizeQuery } = require('./utils/sanitizer');
const { v4: uuidv4 } = require('uuid');

/**
 * Configuration for the error handler
 * @type {Object}
 */
const CONFIG = {
  // Whether to enable graceful shutdown on critical errors
  ENABLE_GRACEFUL_SHUTDOWN: process.env.ENABLE_GRACEFUL_SHUTDOWN !== 'false',
  
  // Maximum number of errors before forcing shutdown
  MAX_ERRORS_BEFORE_SHUTDOWN: parseInt(process.env.MAX_ERRORS_BEFORE_SHUTDOWN) || 10,
  
  // Time window for error counting (in milliseconds)
  ERROR_COUNT_WINDOW: parseInt(process.env.ERROR_COUNT_WINDOW) || 60000, // 1 minute
  
  // Whether to capture request context
  CAPTURE_REQUEST_CONTEXT: process.env.CAPTURE_REQUEST_CONTEXT !== 'false',
  
  // Whether to capture stack traces
  CAPTURE_STACK_TRACES: process.env.CAPTURE_STACK_TRACES !== 'false',
  
  // Maximum stack trace depth
  MAX_STACK_DEPTH: parseInt(process.env.MAX_STACK_DEPTH) || 50
};

/**
 * Error counter for tracking error frequency
 * @type {Array}
 */
let errorCounts = [];

/**
 * Whether the error handler has been initialized
 * @type {boolean}
 */
let isInitialized = false;

/**
 * Current request context (for Next.js integration)
 * @type {Object}
 */
let currentRequestContext = null;

/**
 * Parses stack trace to extract file, line, and column information
 * @param {string} stack - Stack trace string
 * @returns {Array} - Array of parsed stack frame objects
 */
function parseStackTrace(stack) {
  if (!stack || !CONFIG.CAPTURE_STACK_TRACES) {
    return [];
  }

  const lines = stack.split('\n').slice(1); // Skip the error message line
  const frames = [];

  for (let i = 0; i < Math.min(lines.length, CONFIG.MAX_STACK_DEPTH); i++) {
    const line = lines[i].trim();
    
    // Match Node.js stack trace format: "at function (file:line:column)"
    const match = line.match(/at\s+(.+?)\s+\((.+?):(\d+):(\d+)\)/);
    if (match) {
      frames.push({
        function: match[1],
        file: match[2],
        line: parseInt(match[3]),
        column: parseInt(match[4])
      });
    } else {
      // Fallback for different stack trace formats
      frames.push({
        raw: line
      });
    }
  }

  return frames;
}

/**
 * Captures current request context
 * @param {Object} req - Express/Next.js request object
 * @returns {Object} - Sanitized request context
 */
function captureRequestContext(req) {
  if (!req || !CONFIG.CAPTURE_REQUEST_CONTEXT) {
    return null;
  }

  try {
    return {
      url: req.url || req.originalUrl,
      method: req.method,
      headers: sanitizeHeaders(req.headers),
      query: sanitizeQuery(req.query),
      body: sanitizeBody(req.body),
      userAgent: req.get('User-Agent') || req.headers['user-agent'],
      ip: req.ip || req.connection?.remoteAddress || req.socket?.remoteAddress,
      protocol: req.protocol,
      hostname: req.hostname,
      path: req.path,
      route: req.route?.path,
      params: sanitize(req.params || {}),
      cookies: sanitize(req.cookies || {}),
      session: req.session ? '[SESSION_DATA]' : null
    };
  } catch (error) {
    logger.warn('Failed to capture request context', { error: error.message });
    return null;
  }
}

/**
 * Records an error occurrence for frequency tracking
 * @param {string} errorType - Type of error
 */
function recordError(errorType) {
  const now = Date.now();
  
  // Remove old error records outside the time window
  errorCounts = errorCounts.filter(record => 
    now - record.timestamp < CONFIG.ERROR_COUNT_WINDOW
  );
  
  // Add new error record
  errorCounts.push({
    timestamp: now,
    type: errorType
  });
  
  // Check if we've exceeded the error threshold
  if (errorCounts.length >= CONFIG.MAX_ERRORS_BEFORE_SHUTDOWN) {
    logger.error('Too many errors detected, initiating graceful shutdown', {
      errorCount: errorCounts.length,
      timeWindow: CONFIG.ERROR_COUNT_WINDOW,
      maxErrors: CONFIG.MAX_ERRORS_BEFORE_SHUTDOWN
    });
    
    if (CONFIG.ENABLE_GRACEFUL_SHUTDOWN) {
      initiateGracefulShutdown();
    }
  }
}

/**
 * Initiates graceful shutdown procedure
 */
function initiateGracefulShutdown() {
  logger.info('Initiating graceful shutdown due to error threshold exceeded');
  
  // Give some time for current requests to complete
  setTimeout(() => {
    logger.info('Forcing process exit');
    process.exit(1);
  }, 5000);
}

/**
 * Handles uncaught exceptions
 * @param {Error} error - The uncaught exception
 */
function handleUncaughtException(error) {
  recordError('uncaughtException');
  
  const errorId = uuidv4();
  const context = {
    errorId,
    errorType: 'uncaughtException',
    stackFrames: parseStackTrace(error.stack),
    request: currentRequestContext,
    memoryUsage: process.memoryUsage(),
    uptime: process.uptime()
  };

  logger.error('Uncaught Exception', context, error);
  
  // For uncaught exceptions, we should exit the process
  if (CONFIG.ENABLE_GRACEFUL_SHUTDOWN) {
    logger.info('Exiting due to uncaught exception');
    process.exit(1);
  }
}

/**
 * Handles unhandled promise rejections
 * @param {any} reason - The rejection reason
 * @param {Promise} promise - The rejected promise
 */
function handleUnhandledRejection(reason, promise) {
  recordError('unhandledRejection');
  
  const errorId = uuidv4();
  const error = reason instanceof Error ? reason : new Error(String(reason));
  
  const context = {
    errorId,
    errorType: 'unhandledRejection',
    stackFrames: parseStackTrace(error.stack),
    request: currentRequestContext,
    promiseInfo: {
      isPromise: promise instanceof Promise,
      constructor: promise?.constructor?.name
    },
    memoryUsage: process.memoryUsage(),
    uptime: process.uptime()
  };

  logger.error('Unhandled Promise Rejection', context, error);
}

/**
 * Handles warning events
 * @param {Error} warning - The warning object
 */
function handleWarning(warning) {
  const context = {
    errorType: 'warning',
    warningName: warning.name,
    stackFrames: parseStackTrace(warning.stack),
    request: currentRequestContext
  };

  logger.warn('Process Warning', context, warning);
}

/**
 * Creates a custom error handler for Express/Next.js middleware
 * @param {Object} options - Handler options
 * @returns {Function} - Express error handler middleware
 */
function createErrorHandler(options = {}) {
  return (error, req, res, next) => {
    recordError('httpError');
    
    const errorId = uuidv4();
    const requestContext = captureRequestContext(req);
    
    const context = {
      errorId,
      errorType: 'httpError',
      stackFrames: parseStackTrace(error.stack),
      request: requestContext,
      response: {
        statusCode: res.statusCode,
        headers: sanitizeHeaders(res.getHeaders())
      }
    };

    logger.error('HTTP Error', context, error);
    
    // Send error response
    if (!res.headersSent) {
      const statusCode = error.statusCode || error.status || 500;
      const message = process.env.NODE_ENV === 'production' 
        ? 'Internal Server Error' 
        : error.message;
      
      res.status(statusCode).json({
        error: {
          id: errorId,
          message,
          ...(process.env.NODE_ENV !== 'production' && { stack: error.stack })
        }
      });
    }
    
    if (next) {
      next();
    }
  };
}

/**
 * Sets the current request context (for Next.js integration)
 * @param {Object} req - Request object
 */
function setRequestContext(req) {
  currentRequestContext = captureRequestContext(req);
}

/**
 * Clears the current request context
 */
function clearRequestContext() {
  currentRequestContext = null;
}

/**
 * Logs a custom error with context
 * @param {Error} error - Error object
 * @param {Object} context - Additional context
 * @param {string} level - Log level (default: 'error')
 */
function logError(error, context = {}, level = 'error') {
  const errorId = uuidv4();
  const enhancedContext = {
    errorId,
    errorType: 'custom',
    stackFrames: parseStackTrace(error.stack),
    request: currentRequestContext,
    ...context
  };

  logger[level]('Custom Error', enhancedContext, error);
}

/**
 * Creates a wrapper for async functions to catch errors
 * @param {Function} fn - Async function to wrap
 * @param {Object} options - Wrapper options
 * @returns {Function} - Wrapped function
 */
function wrapAsync(fn, options = {}) {
  return async (req, res, next) => {
    try {
      setRequestContext(req);
      await fn(req, res, next);
    } catch (error) {
      logError(error, {
        functionName: fn.name,
        ...options.context
      });
      
      if (next) {
        next(error);
      } else {
        throw error;
      }
    } finally {
      clearRequestContext();
    }
  };
}

/**
 * Initializes the global error handler
 * @param {Object} options - Initialization options
 */
function initialize(options = {}) {
  if (isInitialized) {
    logger.warn('Error handler already initialized');
    return;
  }

  // Merge options with default config
  Object.assign(CONFIG, options);

  // Set up global error handlers
  process.on('uncaughtException', handleUncaughtException);
  process.on('unhandledRejection', handleUnhandledRejection);
  process.on('warning', handleWarning);

  // Handle process signals
  process.on('SIGTERM', () => {
    logger.info('Received SIGTERM, initiating graceful shutdown');
    if (CONFIG.ENABLE_GRACEFUL_SHUTDOWN) {
      process.exit(0);
    }
  });

  process.on('SIGINT', () => {
    logger.info('Received SIGINT, initiating graceful shutdown');
    if (CONFIG.ENABLE_GRACEFUL_SHUTDOWN) {
      process.exit(0);
    }
  });

  isInitialized = true;
  logger.info('Global error handler initialized', {
    config: CONFIG,
    nodeVersion: process.version,
    platform: process.platform
  });
}

/**
 * Shuts down the error handler gracefully
 */
function shutdown() {
  if (!isInitialized) {
    return;
  }

  logger.info('Shutting down error handler');
  
  // Remove event listeners
  process.removeListener('uncaughtException', handleUncaughtException);
  process.removeListener('unhandledRejection', handleUnhandledRejection);
  process.removeListener('warning', handleWarning);
  
  // Flush any pending logs
  logger.flush().then(() => {
    logger.info('Error handler shutdown complete');
  }).catch(error => {
    console.error('Error during error handler shutdown:', error);
  });
  
  isInitialized = false;
}

// Export the error handler interface
module.exports = {
  initialize,
  shutdown,
  createErrorHandler,
  wrapAsync,
  logError,
  setRequestContext,
  clearRequestContext,
  getConfig: () => ({ ...CONFIG }),
  updateConfig: (newConfig) => Object.assign(CONFIG, newConfig)
};
