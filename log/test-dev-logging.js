/**
 * Test Script for Development Logging
 * 
 * This script tests the development logging functionality to ensure
 * it works correctly in different environments.
 * 
 * @author Augment-UI Team
 * @version 1.0.0
 */

// Set environment for testing
process.env.NODE_ENV = 'development';

const devLogger = require('./dev-logging-handler');
const { getEnvironmentConfig, detectEnvironment } = require('./environment-config');

console.log('🧪 Testing Development Logging System');
console.log('=====================================');

// Test environment detection
console.log('\n📋 Environment Detection:');
console.log('Detected Environment:', detectEnvironment());
console.log('NODE_ENV:', process.env.NODE_ENV);

// Test configuration
console.log('\n⚙️ Configuration:');
const config = getEnvironmentConfig();
console.log('Log Level:', config.LOG_LEVEL);
console.log('Console Logging:', config.ENABLE_CONSOLE_LOGGING);
console.log('File Logging:', config.ENABLE_FILE_LOGGING);
console.log('Colored Output:', config.ENABLE_COLORED_OUTPUT);

// Initialize the logger
console.log('\n🚀 Initializing Logger:');
devLogger.initialize({
  LOG_LEVEL: 'debug',
  ENABLE_CONSOLE_LOGGING: true,
  ENABLE_FILE_LOGGING: false,
  ENABLE_COLORED_OUTPUT: true,
  ENABLE_TIMESTAMPS: true,
  ENABLE_LOG_LEVELS: true,
  ENABLE_SOURCE_LOCATION: true
});

// Test different log levels
console.log('\n📝 Testing Log Levels:');
devLogger.info('This is an info message', { test: true, timestamp: new Date().toISOString() });
devLogger.warn('This is a warning message', { test: true, level: 'warning' });
devLogger.error('This is an error message', { test: true, error: 'test error' });
devLogger.debug('This is a debug message', { test: true, debug: true });
devLogger.success('This is a success message', { test: true, success: true });

// Test API logging
console.log('\n🌐 Testing API Logging:');
devLogger.api('GET', '/api/test', { 
  headers: { 'user-agent': 'test-agent' },
  body: { test: 'data' }
}, { 
  status: 200, 
  data: { result: 'success' } 
});

// Test component logging
console.log('\n⚛️ Testing Component Logging:');
devLogger.component('TestComponent', 'mounted', { 
  props: { title: 'Test', count: 42 } 
});
devLogger.component('TestComponent', 'updated', { 
  props: { title: 'Test Updated', count: 43 } 
});

// Test performance logging
console.log('\n⚡ Testing Performance Logging:');
devLogger.performance('Test Operation', 1250, {
  memoryUsage: process.memoryUsage(),
  operationType: 'test'
});

// Test user interaction logging
console.log('\n👤 Testing User Interaction Logging:');
devLogger.user('button-click', {
  element: 'submit-button',
  value: 'Submit Form',
  timestamp: Date.now()
});

// Test state change logging
console.log('\n🔄 Testing State Change Logging:');
devLogger.state('TestStore', 'update-user', {
  userId: '123',
  name: 'John Doe',
  email: 'john@example.com'
}, {
  userId: '123',
  name: 'John',
  email: 'john@example.com'
});

// Test log grouping
console.log('\n📦 Testing Log Grouping:');
devLogger.group('Test Group', () => {
  devLogger.info('Message 1 in group');
  devLogger.warn('Message 2 in group');
  devLogger.error('Message 3 in group');
});

// Test table logging
console.log('\n📊 Testing Table Logging:');
const tableData = [
  { id: 1, name: 'John Doe', email: 'john@example.com' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com' },
  { id: 3, name: 'Bob Johnson', email: 'bob@example.com' }
];
devLogger.table('Test User Data', tableData);

// Test error with stack trace
console.log('\n🚨 Testing Error Logging:');
try {
  throw new Error('Test error for logging');
} catch (error) {
  devLogger.error('Caught test error', {
    test: true,
    errorType: 'test-error'
  }, error);
}

// Test configuration access
console.log('\n🔧 Testing Configuration Access:');
const currentConfig = devLogger.getConfig();
console.log('Current Config:', {
  LOG_LEVEL: currentConfig.LOG_LEVEL,
  ENABLE_CONSOLE_LOGGING: currentConfig.ENABLE_CONSOLE_LOGGING,
  ENABLE_COLORED_OUTPUT: currentConfig.ENABLE_COLORED_OUTPUT
});

console.log('\n✅ Development Logging Test Completed!');
console.log('=====================================');
console.log('Check the console output above to verify all logging features are working correctly.');
console.log('In a real development environment, you would see colored, formatted log messages.');
