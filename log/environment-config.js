/**
 * Environment Configuration for Logging
 * 
 * This module provides environment-specific configuration for the logging system.
 * It automatically detects the current environment and applies appropriate settings.
 * 
 * @author Augment-UI Team
 * @version 1.0.0
 */

/**
 * Environment types
 */
const ENVIRONMENTS = {
  DEVELOPMENT: 'development',
  QA: 'qa',
  TEST: 'test',
  PRODUCTION: 'production'
};

/**
 * Base configuration for all environments
 */
const BASE_CONFIG = {
  // Core settings
  ENABLE_LOGGING: true,
  CAPTURE_STACK_TRACES: true,
  CAPTURE_REQUEST_CONTEXT: true,
  
  // Security
  SANITIZE_SENSITIVE_DATA: true,
  REDACT_PASSWORDS: true,
  REDACT_TOKENS: true,
  
  // Performance
  ASYNC_LOGGING: true,
  BUFFER_LOGS: true
};

/**
 * Development environment configuration
 */
const DEVELOPMENT_CONFIG = {
  ...BASE_CONFIG,
  
  // Logging levels
  LOG_LEVEL: 'debug',
  ENABLE_CONSOLE_LOGGING: true,
  ENABLE_FILE_LOGGING: false,
  
  // Console output
  ENABLE_COLORED_OUTPUT: true,
  ENABLE_TIMESTAMPS: true,
  ENABLE_LOG_LEVELS: true,
  ENABLE_SOURCE_LOCATION: true,
  
  // Performance settings
  BUFFER_SIZE: 5,
  FLUSH_INTERVAL: 500,
  
  // Error handling
  ENABLE_GRACEFUL_SHUTDOWN: false,
  MAX_ERRORS_BEFORE_SHUTDOWN: 100,
  ERROR_COUNT_WINDOW: 300000, // 5 minutes
  
  // File settings (if file logging is enabled)
  MAX_LOG_FILES: 24, // 1 day
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  
  // Development-specific features
  ENABLE_PERFORMANCE_LOGGING: true,
  ENABLE_COMPONENT_LOGGING: true,
  ENABLE_API_LOGGING: true,
  ENABLE_STATE_LOGGING: true,
  ENABLE_USER_INTERACTION_LOGGING: true
};

/**
 * QA/Testing environment configuration
 */
const QA_CONFIG = {
  ...BASE_CONFIG,
  
  // Logging levels
  LOG_LEVEL: 'info',
  ENABLE_CONSOLE_LOGGING: true,
  ENABLE_FILE_LOGGING: true,
  
  // Console output
  ENABLE_COLORED_OUTPUT: true,
  ENABLE_TIMESTAMPS: true,
  ENABLE_LOG_LEVELS: true,
  ENABLE_SOURCE_LOCATION: true,
  
  // Performance settings
  BUFFER_SIZE: 20,
  FLUSH_INTERVAL: 2000,
  
  // Error handling
  ENABLE_GRACEFUL_SHUTDOWN: true,
  MAX_ERRORS_BEFORE_SHUTDOWN: 25,
  ERROR_COUNT_WINDOW: 120000, // 2 minutes
  
  // File settings
  MAX_LOG_FILES: 72, // 3 days
  MAX_FILE_SIZE: 25 * 1024 * 1024, // 25MB
  
  // QA-specific features
  ENABLE_PERFORMANCE_LOGGING: true,
  ENABLE_COMPONENT_LOGGING: false,
  ENABLE_API_LOGGING: true,
  ENABLE_STATE_LOGGING: false,
  ENABLE_USER_INTERACTION_LOGGING: true
};

/**
 * Test environment configuration
 */
const TEST_CONFIG = {
  ...BASE_CONFIG,
  
  // Logging levels
  LOG_LEVEL: 'warn',
  ENABLE_CONSOLE_LOGGING: false,
  ENABLE_FILE_LOGGING: false,
  
  // Console output
  ENABLE_COLORED_OUTPUT: false,
  ENABLE_TIMESTAMPS: false,
  ENABLE_LOG_LEVELS: false,
  ENABLE_SOURCE_LOCATION: false,
  
  // Performance settings
  BUFFER_SIZE: 1,
  FLUSH_INTERVAL: 0,
  
  // Error handling
  ENABLE_GRACEFUL_SHUTDOWN: false,
  MAX_ERRORS_BEFORE_SHUTDOWN: 1000,
  ERROR_COUNT_WINDOW: 60000, // 1 minute
  
  // Test-specific features
  ENABLE_PERFORMANCE_LOGGING: false,
  ENABLE_COMPONENT_LOGGING: false,
  ENABLE_API_LOGGING: false,
  ENABLE_STATE_LOGGING: false,
  ENABLE_USER_INTERACTION_LOGGING: false
};

/**
 * Production environment configuration
 */
const PRODUCTION_CONFIG = {
  ...BASE_CONFIG,
  
  // Logging levels
  LOG_LEVEL: 'error',
  ENABLE_CONSOLE_LOGGING: false,
  ENABLE_FILE_LOGGING: true,
  
  // Console output
  ENABLE_COLORED_OUTPUT: false,
  ENABLE_TIMESTAMPS: true,
  ENABLE_LOG_LEVELS: true,
  ENABLE_SOURCE_LOCATION: false,
  
  // Performance settings
  BUFFER_SIZE: 100,
  FLUSH_INTERVAL: 5000,
  
  // Error handling
  ENABLE_GRACEFUL_SHUTDOWN: true,
  MAX_ERRORS_BEFORE_SHUTDOWN: 10,
  ERROR_COUNT_WINDOW: 60000, // 1 minute
  
  // File settings
  MAX_LOG_FILES: 168, // 7 days
  MAX_FILE_SIZE: 100 * 1024 * 1024, // 100MB
  
  // Production-specific features
  ENABLE_PERFORMANCE_LOGGING: false,
  ENABLE_COMPONENT_LOGGING: false,
  ENABLE_API_LOGGING: false,
  ENABLE_STATE_LOGGING: false,
  ENABLE_USER_INTERACTION_LOGGING: false
};

/**
 * Environment configuration map
 */
const ENVIRONMENT_CONFIGS = {
  [ENVIRONMENTS.DEVELOPMENT]: DEVELOPMENT_CONFIG,
  [ENVIRONMENTS.QA]: QA_CONFIG,
  [ENVIRONMENTS.TEST]: TEST_CONFIG,
  [ENVIRONMENTS.PRODUCTION]: PRODUCTION_CONFIG
};

/**
 * Detects the current environment
 * @returns {string} - Current environment
 */
function detectEnvironment() {
  const nodeEnv = process.env.NODE_ENV;
  const customEnv = process.env.APP_ENV;
  
  // Check for custom environment variable first
  if (customEnv && ENVIRONMENT_CONFIGS[customEnv]) {
    return customEnv;
  }
  
  // Map NODE_ENV to our environment types
  switch (nodeEnv) {
    case 'development':
      return ENVIRONMENTS.DEVELOPMENT;
    case 'test':
      return ENVIRONMENTS.TEST;
    case 'production':
      // Check if this is actually a QA environment
      if (process.env.QA_MODE === 'true' || 
          process.env.ENVIRONMENT === 'qa' ||
          process.env.NODE_ENV === 'qa') {
        return ENVIRONMENTS.QA;
      }
      return ENVIRONMENTS.PRODUCTION;
    default:
      // Default to development for unknown environments
      return ENVIRONMENTS.DEVELOPMENT;
  }
}

/**
 * Gets the configuration for the current environment
 * @param {string} environment - Optional environment override
 * @returns {Object} - Environment-specific configuration
 */
function getEnvironmentConfig(environment = null) {
  const currentEnv = environment || detectEnvironment();
  const config = ENVIRONMENT_CONFIGS[currentEnv] || DEVELOPMENT_CONFIG;
  
  // Apply environment variable overrides
  const overrides = {
    LOG_LEVEL: process.env.LOG_LEVEL,
    ENABLE_CONSOLE_LOGGING: process.env.ENABLE_CONSOLE_LOGGING,
    ENABLE_FILE_LOGGING: process.env.ENABLE_FILE_LOGGING,
    ENABLE_COLORED_OUTPUT: process.env.ENABLE_COLORED_OUTPUT,
    ENABLE_TIMESTAMPS: process.env.ENABLE_TIMESTAMPS,
    ENABLE_LOG_LEVELS: process.env.ENABLE_LOG_LEVELS,
    ENABLE_SOURCE_LOCATION: process.env.ENABLE_SOURCE_LOCATION,
    BUFFER_SIZE: process.env.LOG_BUFFER_SIZE,
    FLUSH_INTERVAL: process.env.LOG_FLUSH_INTERVAL,
    MAX_LOG_FILES: process.env.MAX_LOG_FILES,
    MAX_FILE_SIZE: process.env.MAX_LOG_FILE_SIZE,
    ENABLE_GRACEFUL_SHUTDOWN: process.env.ENABLE_GRACEFUL_SHUTDOWN,
    MAX_ERRORS_BEFORE_SHUTDOWN: process.env.MAX_ERRORS_BEFORE_SHUTDOWN,
    ERROR_COUNT_WINDOW: process.env.ERROR_COUNT_WINDOW
  };
  
  // Filter out undefined values and convert string booleans
  const cleanOverrides = {};
  Object.entries(overrides).forEach(([key, value]) => {
    if (value !== undefined) {
      if (typeof value === 'string') {
        if (value.toLowerCase() === 'true') {
          cleanOverrides[key] = true;
        } else if (value.toLowerCase() === 'false') {
          cleanOverrides[key] = false;
        } else if (!isNaN(value) && value !== '') {
          cleanOverrides[key] = parseInt(value, 10);
        } else {
          cleanOverrides[key] = value;
        }
      } else {
        cleanOverrides[key] = value;
      }
    }
  });
  
  return {
    ...config,
    ...cleanOverrides,
    environment: currentEnv,
    nodeEnv: process.env.NODE_ENV
  };
}

/**
 * Checks if the current environment is development-like
 * @returns {boolean} - True if in development environment
 */
function isDevelopmentEnvironment() {
  const env = detectEnvironment();
  return env === ENVIRONMENTS.DEVELOPMENT || env === ENVIRONMENTS.QA;
}

/**
 * Checks if the current environment is production-like
 * @returns {boolean} - True if in production environment
 */
function isProductionEnvironment() {
  const env = detectEnvironment();
  return env === ENVIRONMENTS.PRODUCTION;
}

/**
 * Checks if the current environment is testing
 * @returns {boolean} - True if in test environment
 */
function isTestEnvironment() {
  const env = detectEnvironment();
  return env === ENVIRONMENTS.TEST;
}

/**
 * Gets environment-specific logger configuration
 * @returns {Object} - Logger configuration
 */
function getLoggerConfig() {
  const config = getEnvironmentConfig();
  
  return {
    // Core logger settings
    LOG_LEVEL: config.LOG_LEVEL,
    ENABLE_CONSOLE: config.ENABLE_CONSOLE_LOGGING,
    ENABLE_FILE_LOGGING: config.ENABLE_FILE_LOGGING,
    
    // File settings
    MAX_LOG_FILES: config.MAX_LOG_FILES,
    MAX_FILE_SIZE: config.MAX_FILE_SIZE,
    
    // Buffer settings
    BUFFER_SIZE: config.BUFFER_SIZE,
    FLUSH_INTERVAL: config.FLUSH_INTERVAL,
    
    // Environment info
    environment: config.environment,
    nodeEnv: config.nodeEnv
  };
}

/**
 * Gets environment-specific error handler configuration
 * @returns {Object} - Error handler configuration
 */
function getErrorHandlerConfig() {
  const config = getEnvironmentConfig();
  
  return {
    // Error handling settings
    ENABLE_GRACEFUL_SHUTDOWN: config.ENABLE_GRACEFUL_SHUTDOWN,
    MAX_ERRORS_BEFORE_SHUTDOWN: config.MAX_ERRORS_BEFORE_SHUTDOWN,
    ERROR_COUNT_WINDOW: config.ERROR_COUNT_WINDOW,
    
    // Context capture
    CAPTURE_REQUEST_CONTEXT: config.CAPTURE_REQUEST_CONTEXT,
    CAPTURE_STACK_TRACES: config.CAPTURE_STACK_TRACES,
    
    // Environment info
    environment: config.environment,
    nodeEnv: config.nodeEnv
  };
}

/**
 * Validates the current environment configuration
 * @returns {Object} - Validation result
 */
function validateEnvironment() {
  const env = detectEnvironment();
  const config = getEnvironmentConfig();
  
  const validation = {
    environment: env,
    isValid: true,
    warnings: [],
    errors: []
  };
  
  // Check for required environment variables
  const requiredVars = ['NODE_ENV'];
  if (env === ENVIRONMENTS.PRODUCTION) {
    requiredVars.push('NEXTAUTH_SECRET', 'JWT_SECRET');
  }
  
  requiredVars.forEach(varName => {
    if (!process.env[varName]) {
      validation.errors.push(`Missing required environment variable: ${varName}`);
      validation.isValid = false;
    }
  });
  
  // Check for configuration consistency
  if (config.ENABLE_FILE_LOGGING && !config.MAX_LOG_FILES) {
    validation.warnings.push('File logging enabled but MAX_LOG_FILES not set');
  }
  
  if (config.ENABLE_GRACEFUL_SHUTDOWN && !config.MAX_ERRORS_BEFORE_SHUTDOWN) {
    validation.warnings.push('Graceful shutdown enabled but MAX_ERRORS_BEFORE_SHUTDOWN not set');
  }
  
  return validation;
}

module.exports = {
  ENVIRONMENTS,
  detectEnvironment,
  getEnvironmentConfig,
  getLoggerConfig,
  getErrorHandlerConfig,
  isDevelopmentEnvironment,
  isProductionEnvironment,
  isTestEnvironment,
  validateEnvironment,
  
  // Export individual configs for testing
  DEVELOPMENT_CONFIG,
  QA_CONFIG,
  TEST_CONFIG,
  PRODUCTION_CONFIG
};
