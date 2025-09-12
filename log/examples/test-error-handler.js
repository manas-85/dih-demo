/**
 * Error Handler Test Script
 * 
 * This script demonstrates and tests the error handler functionality.
 * Run this script to see the error handler in action.
 * 
 * Usage: node log/examples/test-error-handler.js
 * 
 * @author Augment-UI Team
 * @version 1.0.0
 */

const errorHandler = require('../error-handler');
const logger = require('../utils/logger');
const { sanitize } = require('../utils/sanitizer');

/**
 * Test configuration
 */
const TEST_CONFIG = {
  ENABLE_GRACEFUL_SHUTDOWN: false, // Disable for testing
  MAX_ERRORS_BEFORE_SHUTDOWN: 20,
  ERROR_COUNT_WINDOW: 10000, // 10 seconds
  CAPTURE_REQUEST_CONTEXT: true,
  CAPTURE_STACK_TRACES: true,
  LOG_LEVEL: 'debug',
  ENABLE_CONSOLE: true
};

/**
 * Initialize the error handler for testing
 */
function initializeTestEnvironment() {
  console.log('🚀 Initializing test environment...');
  
  // Initialize error handler
  errorHandler.initialize(TEST_CONFIG);
  
  // Update logger config for testing
  logger.updateConfig({
    LOG_LEVEL: 'debug',
    ENABLE_CONSOLE: true,
    MAX_LOG_FILES: 5, // Keep fewer files for testing
    BUFFER_SIZE: 10,
    FLUSH_INTERVAL: 1000
  });
  
  console.log('✅ Test environment initialized');
  console.log('📁 Log files will be created in: log/');
  console.log('🔧 Configuration:', errorHandler.getConfig());
}

/**
 * Test 1: Basic error logging
 */
function testBasicErrorLogging() {
  console.log('\n📝 Test 1: Basic Error Logging');
  
  try {
    throw new Error('This is a test error for basic logging');
  } catch (error) {
    errorHandler.logError(error, {
      test: 'basicErrorLogging',
      userId: 'test-user-123',
      operation: 'testOperation',
      timestamp: new Date().toISOString()
    });
  }
  
  console.log('✅ Basic error logged');
}

/**
 * Test 2: Different log levels
 */
function testLogLevels() {
  console.log('\n📝 Test 2: Different Log Levels');
  
  logger.debug('This is a debug message', { test: 'logLevels' });
  logger.info('This is an info message', { test: 'logLevels' });
  logger.warn('This is a warning message', { test: 'logLevels' });
  logger.error('This is an error message', { test: 'logLevels' });
  
  console.log('✅ All log levels tested');
}

/**
 * Test 3: Data sanitization
 */
function testDataSanitization() {
  console.log('\n📝 Test 3: Data Sanitization');
  
  const sensitiveData = {
    username: 'john_doe',
    password: 'secret123',
    email: 'john@example.com',
    creditCard: '4111-1111-1111-1111',
    ssn: '123-45-6789',
    apiKey: 'sk-1234567890abcdef',
    jwt: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c'
  };
  
  const sanitized = sanitize(sensitiveData);
  
  console.log('🔒 Original data:', JSON.stringify(sensitiveData, null, 2));
  console.log('🛡️ Sanitized data:', JSON.stringify(sanitized, null, 2));
  
  // Log sanitized data
  logger.info('Data sanitization test completed', {
    test: 'dataSanitization',
    originalKeys: Object.keys(sensitiveData),
    sanitizedKeys: Object.keys(sanitized)
  });
  
  console.log('✅ Data sanitization tested');
}

/**
 * Test 4: Custom error types
 */
function testCustomErrorTypes() {
  console.log('\n📝 Test 4: Custom Error Types');
  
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
  
  // Test validation error
  try {
    throw new ValidationError('Invalid email format', 'email', 'invalid-email');
  } catch (error) {
    errorHandler.logError(error, {
      test: 'customErrorTypes',
      errorType: 'validation',
      field: error.field,
      value: sanitize(error.value)
    });
  }
  
  // Test database error
  try {
    throw new DatabaseError('Connection timeout', 'SELECT * FROM users', ['user123']);
  } catch (error) {
    errorHandler.logError(error, {
      test: 'customErrorTypes',
      errorType: 'database',
      query: error.query,
      params: sanitize(error.params)
    });
  }
  
  console.log('✅ Custom error types tested');
}

/**
 * Test 5: Request context simulation
 */
function testRequestContext() {
  console.log('\n📝 Test 5: Request Context Simulation');
  
  // Simulate a request object
  const mockRequest = {
    url: '/api/users/123',
    method: 'GET',
    headers: {
      'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
      'x-api-key': 'sk-1234567890abcdef',
      'content-type': 'application/json'
    },
    query: { page: '1', limit: '10' },
    body: { search: 'john' },
    ip: '192.168.1.100',
    user: { id: 'user123', email: 'john@example.com' }
  };
  
  // Set request context
  errorHandler.setRequestContext(mockRequest);
  
  try {
    throw new Error('Error with request context');
  } catch (error) {
    errorHandler.logError(error, {
      test: 'requestContext',
      operation: 'getUser'
    });
  }
  
  // Clear request context
  errorHandler.clearRequestContext();
  
  console.log('✅ Request context tested');
}

/**
 * Test 6: Performance monitoring
 */
async function testPerformanceMonitoring() {
  console.log('\n📝 Test 6: Performance Monitoring');
  
  const startTime = Date.now();
  const startMemory = process.memoryUsage();
  
  // Simulate some work
  await new Promise(resolve => setTimeout(resolve, 100));
  
  const duration = Date.now() - startTime;
  const endMemory = process.memoryUsage();
  
  logger.info('Performance test completed', {
    test: 'performanceMonitoring',
    duration: duration,
    memoryDelta: {
      rss: endMemory.rss - startMemory.rss,
      heapUsed: endMemory.heapUsed - startMemory.heapUsed
    },
    success: true
  });
  
  console.log('✅ Performance monitoring tested');
}

/**
 * Test 7: Error frequency tracking
 */
function testErrorFrequencyTracking() {
  console.log('\n📝 Test 7: Error Frequency Tracking');
  
  // Generate multiple errors quickly
  for (let i = 0; i < 5; i++) {
    try {
      throw new Error(`Test error ${i + 1} for frequency tracking`);
    } catch (error) {
      errorHandler.logError(error, {
        test: 'errorFrequencyTracking',
        errorNumber: i + 1
      });
    }
  }
  
  console.log('✅ Error frequency tracking tested');
}

/**
 * Test 8: Unhandled promise rejection
 */
function testUnhandledRejection() {
  console.log('\n📝 Test 8: Unhandled Promise Rejection');
  
  // Create an unhandled promise rejection
  Promise.reject(new Error('This is an unhandled promise rejection test'));
  
  console.log('✅ Unhandled promise rejection test triggered');
}

/**
 * Test 9: Memory usage monitoring
 */
function testMemoryUsageMonitoring() {
  console.log('\n📝 Test 9: Memory Usage Monitoring');
  
  const memoryUsage = process.memoryUsage();
  
  logger.info('Memory usage snapshot', {
    test: 'memoryUsageMonitoring',
    memoryUsage: memoryUsage,
    uptime: process.uptime(),
    nodeVersion: process.version,
    platform: process.platform
  });
  
  console.log('✅ Memory usage monitoring tested');
}

/**
 * Test 10: Log file rotation
 */
async function testLogFileRotation() {
  console.log('\n📝 Test 10: Log File Rotation');
  
  // Force a buffer flush to ensure logs are written
  await logger.flush();
  
  // Clean up old logs
  await logger.cleanup();
  
  console.log('✅ Log file rotation tested');
}

/**
 * Main test runner
 */
async function runTests() {
  console.log('🧪 Starting Error Handler Tests\n');
  
  try {
    initializeTestEnvironment();
    
    testBasicErrorLogging();
    testLogLevels();
    testDataSanitization();
    testCustomErrorTypes();
    testRequestContext();
    await testPerformanceMonitoring();
    testErrorFrequencyTracking();
    testUnhandledRejection();
    testMemoryUsageMonitoring();
    await testLogFileRotation();
    
    console.log('\n🎉 All tests completed successfully!');
    console.log('\n📋 Test Summary:');
    console.log('  ✅ Basic error logging');
    console.log('  ✅ Different log levels');
    console.log('  ✅ Data sanitization');
    console.log('  ✅ Custom error types');
    console.log('  ✅ Request context simulation');
    console.log('  ✅ Performance monitoring');
    console.log('  ✅ Error frequency tracking');
    console.log('  ✅ Unhandled promise rejection');
    console.log('  ✅ Memory usage monitoring');
    console.log('  ✅ Log file rotation');
    
    console.log('\n📁 Check the log/ directory for generated log files');
    console.log('🔍 Use the following commands to view logs:');
    console.log('   tail -f log/$(date +%Y-%m-%d-%H).log');
    console.log('   grep "error" log/*.log | jq .');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  } finally {
    // Cleanup
    await logger.flush();
    errorHandler.shutdown();
  }
}

// Run tests if this script is executed directly
if (require.main === module) {
  runTests().catch(error => {
    console.error('❌ Test runner failed:', error);
    process.exit(1);
  });
}

module.exports = {
  runTests,
  initializeTestEnvironment,
  testBasicErrorLogging,
  testLogLevels,
  testDataSanitization,
  testCustomErrorTypes,
  testRequestContext,
  testPerformanceMonitoring,
  testErrorFrequencyTracking,
  testUnhandledRejection,
  testMemoryUsageMonitoring,
  testLogFileRotation
};
