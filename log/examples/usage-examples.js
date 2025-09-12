/**
 * Error Handler Usage Examples
 * 
 * This file demonstrates various ways to use the global error handler
 * in different scenarios and contexts.
 * 
 * @author Augment-UI Team
 * @version 1.0.0
 */

const errorHandler = require('../error-handler');
const logger = require('../utils/logger');
const { sanitize } = require('../utils/sanitizer');
const { withErrorHandling, createErrorBoundary } = require('../nextjs-integration');

// ============================================================================
// 1. BASIC ERROR LOGGING
// ============================================================================

/**
 * Example: Basic error logging
 */
function basicErrorLogging() {
  try {
    // Simulate an error
    throw new Error('Something went wrong');
  } catch (error) {
    // Log the error with context
    errorHandler.logError(error, {
      operation: 'basicErrorLogging',
      userId: 'user123',
      timestamp: new Date().toISOString()
    });
  }
}

// ============================================================================
// 2. API ROUTE ERROR HANDLING
// ============================================================================

/**
 * Example: API route with error handling
 */
const apiRouteExample = withErrorHandling(async (req, res) => {
  // Simulate database operation
  const users = await fetchUsersFromDatabase();
  
  // Simulate validation error
  if (!users || users.length === 0) {
    const error = new Error('No users found');
    error.statusCode = 404;
    throw error;
  }
  
  res.json({ users, count: users.length });
}, {
  context: { route: 'api/users', version: 'v1' }
});

// ============================================================================
// 3. DATABASE ERROR HANDLING
// ============================================================================

/**
 * Example: Database operation with error handling
 */
async function databaseOperation() {
  try {
    const connection = await connectToDatabase();
    const result = await connection.query('SELECT * FROM users WHERE id = ?', [userId]);
    return result;
  } catch (error) {
    // Log database-specific error
    errorHandler.logError(error, {
      operation: 'databaseOperation',
      query: 'SELECT * FROM users WHERE id = ?',
      userId: userId,
      database: 'users_db',
      connectionStatus: 'failed'
    });
    
    // Re-throw with additional context
    const dbError = new Error('Database operation failed');
    dbError.originalError = error;
    dbError.statusCode = 500;
    throw dbError;
  }
}

// ============================================================================
// 4. ASYNC FUNCTION WRAPPING
// ============================================================================

/**
 * Example: Wrapping async functions
 */
const wrappedAsyncFunction = errorHandler.wrapAsync(async (req, res) => {
  // This function will automatically catch and log any errors
  const data = await fetchExternalAPI();
  const processedData = await processData(data);
  res.json(processedData);
}, {
  context: { 
    function: 'wrappedAsyncFunction',
    externalAPI: 'https://api.example.com/data'
  }
});

// ============================================================================
// 5. CUSTOM ERROR TYPES
// ============================================================================

/**
 * Example: Custom error types with specific handling
 */
class ValidationError extends Error {
  constructor(message, field, value) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
    this.value = value;
    this.statusCode = 400;
  }
}

class DatabaseError extends Error {
  constructor(message, query, params) {
    super(message);
    this.name = 'DatabaseError';
    this.query = query;
    this.params = params;
    this.statusCode = 500;
  }
}

function handleCustomErrors() {
  try {
    // Simulate validation error
    if (!email || !email.includes('@')) {
      throw new ValidationError('Invalid email format', 'email', email);
    }
    
    // Simulate database error
    if (Math.random() > 0.5) {
      throw new DatabaseError('Connection timeout', 'SELECT * FROM users', [userId]);
    }
    
  } catch (error) {
    if (error instanceof ValidationError) {
      errorHandler.logError(error, {
        errorType: 'validation',
        field: error.field,
        value: sanitize(error.value), // Sanitize sensitive data
        operation: 'userRegistration'
      });
    } else if (error instanceof DatabaseError) {
      errorHandler.logError(error, {
        errorType: 'database',
        query: error.query,
        params: sanitize(error.params),
        operation: 'userLookup'
      });
    } else {
      // Generic error handling
      errorHandler.logError(error, {
        errorType: 'unknown',
        operation: 'handleCustomErrors'
      });
    }
    
    throw error;
  }
}

// ============================================================================
// 6. MIDDLEWARE ERROR HANDLING
// ============================================================================

/**
 * Example: Middleware with error handling
 */
const authMiddleware = withErrorHandling(async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      const error = new Error('No authentication token provided');
      error.statusCode = 401;
      throw error;
    }
    
    const user = await verifyToken(token);
    req.user = user;
    next();
    
  } catch (error) {
    // Log authentication errors
    errorHandler.logError(error, {
      middleware: 'authMiddleware',
      url: req.url,
      method: req.method,
      hasToken: !!req.headers.authorization,
      ip: req.ip
    });
    
    throw error;
  }
});

// ============================================================================
// 7. EXTERNAL API ERROR HANDLING
// ============================================================================

/**
 * Example: External API calls with error handling
 */
async function callExternalAPI(url, options = {}) {
  try {
    const response = await fetch(url, {
      timeout: 5000,
      ...options
    });
    
    if (!response.ok) {
      const error = new Error(`API request failed: ${response.status} ${response.statusText}`);
      error.statusCode = response.status;
      error.response = {
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries())
      };
      throw error;
    }
    
    return await response.json();
    
  } catch (error) {
    // Log external API errors
    errorHandler.logError(error, {
      operation: 'callExternalAPI',
      url: url,
      method: options.method || 'GET',
      timeout: options.timeout || 5000,
      hasResponse: !!error.response
    });
    
    throw error;
  }
}

// ============================================================================
// 8. FILE OPERATION ERROR HANDLING
// ============================================================================

/**
 * Example: File operations with error handling
 */
async function readConfigFile(filePath) {
  try {
    const fs = require('fs').promises;
    const content = await fs.readFile(filePath, 'utf8');
    return JSON.parse(content);
    
  } catch (error) {
    // Log file operation errors
    errorHandler.logError(error, {
      operation: 'readConfigFile',
      filePath: filePath,
      errorType: error.code || 'unknown',
      fileExists: await require('fs').promises.access(filePath).then(() => true).catch(() => false)
    });
    
    // Provide fallback or re-throw
    if (error.code === 'ENOENT') {
      logger.warn('Config file not found, using defaults', { filePath });
      return getDefaultConfig();
    }
    
    throw error;
  }
}

// ============================================================================
// 9. SCHEDULED TASK ERROR HANDLING
// ============================================================================

/**
 * Example: Scheduled tasks with error handling
 */
async function scheduledTask() {
  try {
    logger.info('Starting scheduled task', {
      task: 'cleanupOldLogs',
      timestamp: new Date().toISOString()
    });
    
    // Perform cleanup operation
    await cleanupOldLogs();
    
    logger.info('Scheduled task completed successfully', {
      task: 'cleanupOldLogs',
      duration: Date.now() - startTime
    });
    
  } catch (error) {
    errorHandler.logError(error, {
      operation: 'scheduledTask',
      task: 'cleanupOldLogs',
      scheduledTime: new Date().toISOString(),
      retryCount: 0
    });
    
    // Schedule retry if appropriate
    if (error.retryable !== false) {
      setTimeout(() => {
        logger.info('Retrying scheduled task', { task: 'cleanupOldLogs' });
        scheduledTask();
      }, 60000); // Retry after 1 minute
    }
  }
}

// ============================================================================
// 10. CLIENT-SIDE ERROR BOUNDARY
// ============================================================================

/**
 * Example: React Error Boundary component
 */
const ErrorBoundary = createErrorBoundary({
  fallback: ({ error, errorInfo }) => (
    <div className="error-boundary">
      <h2>Something went wrong</h2>
      <p>We're sorry, but something unexpected happened.</p>
      {process.env.NODE_ENV === 'development' && (
        <details>
          <summary>Error Details</summary>
          <pre>{error.stack}</pre>
          <pre>{errorInfo.componentStack}</pre>
        </details>
      )}
      <button onClick={() => window.location.reload()}>
        Reload Page
      </button>
    </div>
  ),
  onError: (error, context) => {
    // Log client-side errors
    fetch('/api/log-error', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        error: {
          name: error.name,
          message: error.message,
          stack: error.stack
        },
        context: {
          ...context,
          userAgent: navigator.userAgent,
          url: window.location.href,
          timestamp: new Date().toISOString()
        },
        level: 'error'
      })
    }).catch(logError => {
      console.error('Failed to log error to server:', logError);
    });
  }
});

// ============================================================================
// 11. PERFORMANCE MONITORING
// ============================================================================

/**
 * Example: Performance monitoring with error handling
 */
function monitorPerformance(operation, fn) {
  return async (...args) => {
    const startTime = Date.now();
    const startMemory = process.memoryUsage();
    
    try {
      const result = await fn(...args);
      
      const duration = Date.now() - startTime;
      const endMemory = process.memoryUsage();
      
      // Log performance metrics
      logger.info('Operation completed', {
        operation: operation,
        duration: duration,
        memoryDelta: {
          rss: endMemory.rss - startMemory.rss,
          heapUsed: endMemory.heapUsed - startMemory.heapUsed
        },
        success: true
      });
      
      // Warn if operation is slow
      if (duration > 5000) {
        logger.warn('Slow operation detected', {
          operation: operation,
          duration: duration,
          threshold: 5000
        });
      }
      
      return result;
      
    } catch (error) {
      const duration = Date.now() - startTime;
      
      errorHandler.logError(error, {
        operation: operation,
        duration: duration,
        memoryUsage: process.memoryUsage(),
        success: false
      });
      
      throw error;
    }
  };
}

// ============================================================================
// 12. BATCH OPERATION ERROR HANDLING
// ============================================================================

/**
 * Example: Batch operations with individual error handling
 */
async function processBatch(items, processor) {
  const results = [];
  const errors = [];
  
  for (let i = 0; i < items.length; i++) {
    try {
      const result = await processor(items[i]);
      results.push({ index: i, item: items[i], result, success: true });
      
    } catch (error) {
      errors.push({ index: i, item: items[i], error, success: false });
      
      // Log individual item errors
      errorHandler.logError(error, {
        operation: 'processBatch',
        batchIndex: i,
        totalItems: items.length,
        itemId: items[i].id || 'unknown'
      });
    }
  }
  
  // Log batch summary
  logger.info('Batch processing completed', {
    operation: 'processBatch',
    totalItems: items.length,
    successful: results.length,
    failed: errors.length,
    successRate: (results.length / items.length) * 100
  });
  
  return { results, errors };
}

// ============================================================================
// 13. CONFIGURATION AND INITIALIZATION
// ============================================================================

/**
 * Example: Custom error handler configuration
 */
function initializeCustomErrorHandler() {
  // Initialize with custom configuration
  errorHandler.initialize({
    ENABLE_GRACEFUL_SHUTDOWN: true,
    MAX_ERRORS_BEFORE_SHUTDOWN: 5,
    ERROR_COUNT_WINDOW: 30000, // 30 seconds
    CAPTURE_REQUEST_CONTEXT: true,
    CAPTURE_STACK_TRACES: true
  });
  
  // Update logger configuration
  logger.updateConfig({
    LOG_LEVEL: 'info',
    ENABLE_CONSOLE: true,
    MAX_LOG_FILES: 48, // 2 days
    BUFFER_SIZE: 50,
    FLUSH_INTERVAL: 2000
  });
  
  logger.info('Custom error handler initialized', {
    config: errorHandler.getConfig(),
    loggerConfig: logger.getConfig()
  });
}

// ============================================================================
// 14. TESTING ERROR HANDLING
// ============================================================================

/**
 * Example: Testing error handling functionality
 */
async function testErrorHandling() {
  logger.info('Starting error handling tests');
  
  // Test 1: Basic error logging
  try {
    throw new Error('Test error 1');
  } catch (error) {
    errorHandler.logError(error, { test: 'basicError' });
  }
  
  // Test 2: Unhandled promise rejection
  Promise.reject(new Error('Test unhandled rejection'));
  
  // Test 3: Custom error types
  try {
    throw new ValidationError('Test validation error', 'email', 'invalid-email');
  } catch (error) {
    errorHandler.logError(error, { test: 'validationError' });
  }
  
  // Test 4: Performance monitoring
  const monitoredFunction = monitorPerformance('testOperation', async () => {
    await new Promise(resolve => setTimeout(resolve, 100));
    return 'success';
  });
  
  await monitoredFunction();
  
  logger.info('Error handling tests completed');
}

// Export examples for use in other files
module.exports = {
  basicErrorLogging,
  apiRouteExample,
  databaseOperation,
  wrappedAsyncFunction,
  handleCustomErrors,
  authMiddleware,
  callExternalAPI,
  readConfigFile,
  scheduledTask,
  ErrorBoundary,
  monitorPerformance,
  processBatch,
  initializeCustomErrorHandler,
  testErrorHandling
};
