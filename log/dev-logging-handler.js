/**
 * Development & Testing Logging Handler
 * 
 * This module provides a simplified, development-friendly logging mechanism
 * specifically designed for dev and QA environments. It focuses on:
 * - Enhanced console output with colors and formatting
 * - Simplified configuration for development workflows
 * - Real-time log streaming for debugging
 * - Environment-specific optimizations
 * 
 * @author Augment-UI Team
 * @version 1.0.0
 */

const logger = require('./utils/logger');
const { sanitize } = require('./utils/sanitizer');

/**
 * Configuration for development logging
 * @type {Object}
 */
const DEV_CONFIG = {
  // Enhanced console output for development
  ENABLE_COLORED_OUTPUT: true,
  ENABLE_TIMESTAMPS: true,
  ENABLE_LOG_LEVELS: true,
  ENABLE_SOURCE_LOCATION: true,
  
  // Development-specific settings
  LOG_LEVEL: process.env.LOG_LEVEL || 'debug',
  ENABLE_CONSOLE: true,
  ENABLE_FILE_LOGGING: process.env.NODE_ENV === 'qa',
  
  // Performance settings for development
  BUFFER_SIZE: 5, // Smaller buffer for immediate feedback
  FLUSH_INTERVAL: 500, // Faster flush for real-time debugging
  
  // File settings (only for QA)
  MAX_LOG_FILES: 24, // 1 day of logs
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB max file size
};

/**
 * Color codes for console output
 */
const COLORS = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  gray: '\x1b[90m'
};

/**
 * Log level colors
 */
const LEVEL_COLORS = {
  error: COLORS.red,
  warn: COLORS.yellow,
  info: COLORS.blue,
  debug: COLORS.gray,
  success: COLORS.green
};

/**
 * Formats timestamp for display
 * @param {Date} date - Date object
 * @returns {string} - Formatted timestamp
 */
function formatTimestamp(date = new Date()) {
  return date.toISOString().replace('T', ' ').replace('Z', '');
}

/**
 * Gets the calling function location from stack trace
 * @param {number} depth - Stack depth to check
 * @returns {string} - Formatted location string
 */
function getCallerLocation(depth = 3) {
  if (!DEV_CONFIG.ENABLE_SOURCE_LOCATION) {
    return '';
  }

  try {
    const stack = new Error().stack;
    const lines = stack.split('\n');
    const callerLine = lines[depth];
    
    if (!callerLine) return '';
    
    // Extract file and line number
    const match = callerLine.match(/\((.+):(\d+):(\d+)\)/);
    if (match) {
      const filePath = match[1];
      const line = match[2];
      const fileName = filePath.split('/').pop();
      return `${fileName}:${line}`;
    }
    
    return '';
  } catch (error) {
    return '';
  }
}

/**
 * Formats log message for console output
 * @param {string} level - Log level
 * @param {string} message - Log message
 * @param {Object} context - Additional context
 * @param {string} location - Source location
 * @returns {string} - Formatted log message
 */
function formatConsoleMessage(level, message, context = {}, location = '') {
  const timestamp = DEV_CONFIG.ENABLE_TIMESTAMPS ? formatTimestamp() : '';
  const levelStr = DEV_CONFIG.ENABLE_LOG_LEVELS ? level.toUpperCase().padEnd(5) : '';
  const locationStr = location ? `[${location}]` : '';
  
  let formattedMessage = '';
  
  if (DEV_CONFIG.ENABLE_COLORED_OUTPUT) {
    const color = LEVEL_COLORS[level] || COLORS.white;
    const reset = COLORS.reset;
    
    formattedMessage = [
      timestamp && `${COLORS.gray}${timestamp}${reset}`,
      levelStr && `${color}${levelStr}${reset}`,
      locationStr && `${COLORS.cyan}${locationStr}${reset}`,
      `${color}${message}${reset}`
    ].filter(Boolean).join(' ');
  } else {
    formattedMessage = [
      timestamp,
      levelStr,
      locationStr,
      message
    ].filter(Boolean).join(' ');
  }
  
  // Add context if provided
  if (Object.keys(context).length > 0) {
    const contextStr = JSON.stringify(sanitize(context), null, 2);
    formattedMessage += `\n${COLORS.dim}Context: ${contextStr}${COLORS.reset}`;
  }
  
  return formattedMessage;
}

/**
 * Enhanced logging function for development
 * @param {string} level - Log level
 * @param {string} message - Log message
 * @param {Object} context - Additional context
 * @param {Error} error - Error object (if applicable)
 */
function devLog(level, message, context = {}, error = null) {
  const location = getCallerLocation();
  const formattedMessage = formatConsoleMessage(level, message, context, location);
  
  // Console output
  if (DEV_CONFIG.ENABLE_CONSOLE) {
    if (error) {
      console.error(formattedMessage);
      console.error(error);
    } else {
      console.log(formattedMessage);
    }
  }
  
  // File logging (only for QA environment)
  if (DEV_CONFIG.ENABLE_FILE_LOGGING) {
    logger[level](message, context, error);
  }
}

/**
 * Development logging interface
 */
const devLogger = {
  /**
   * Log an error message
   * @param {string} message - Error message
   * @param {Object} context - Additional context
   * @param {Error} error - Error object
   */
  error: (message, context = {}, error = null) => {
    devLog('error', message, context, error);
  },
  
  /**
   * Log a warning message
   * @param {string} message - Warning message
   * @param {Object} context - Additional context
   */
  warn: (message, context = {}) => {
    devLog('warn', message, context);
  },
  
  /**
   * Log an info message
   * @param {string} message - Info message
   * @param {Object} context - Additional context
   */
  info: (message, context = {}) => {
    devLog('info', message, context);
  },
  
  /**
   * Log a debug message
   * @param {string} message - Debug message
   * @param {Object} context - Additional context
   */
  debug: (message, context = {}) => {
    devLog('debug', message, context);
  },
  
  /**
   * Log a success message
   * @param {string} message - Success message
   * @param {Object} context - Additional context
   */
  success: (message, context = {}) => {
    devLog('success', message, context);
  },
  
  /**
   * Log API request details
   * @param {string} method - HTTP method
   * @param {string} url - Request URL
   * @param {Object} options - Request options
   * @param {Object} response - Response data
   */
  api: (method, url, options = {}, response = null) => {
    const context = {
      method,
      url,
      ...(options.headers && { headers: sanitize(options.headers) }),
      ...(options.body && { body: sanitize(options.body) }),
      ...(response && { response: sanitize(response) })
    };
    
    devLog('info', `API ${method} ${url}`, context);
  },
  
  /**
   * Log component lifecycle events
   * @param {string} component - Component name
   * @param {string} event - Lifecycle event
   * @param {Object} props - Component props
   */
  component: (component, event, props = {}) => {
    const context = {
      component,
      event,
      ...(Object.keys(props).length > 0 && { props: sanitize(props) })
    };
    
    devLog('debug', `Component ${component} ${event}`, context);
  },
  
  /**
   * Log performance metrics
   * @param {string} operation - Operation name
   * @param {number} duration - Duration in milliseconds
   * @param {Object} metrics - Additional metrics
   */
  performance: (operation, duration, metrics = {}) => {
    const context = {
      operation,
      duration: `${duration}ms`,
      ...metrics
    };
    
    const level = duration > 1000 ? 'warn' : 'info';
    devLog(level, `Performance: ${operation}`, context);
  },
  
  /**
   * Log user interactions
   * @param {string} action - User action
   * @param {Object} details - Action details
   */
  user: (action, details = {}) => {
    const context = {
      action,
      ...sanitize(details)
    };
    
    devLog('info', `User Action: ${action}`, context);
  },
  
  /**
   * Log state changes
   * @param {string} store - Store name
   * @param {string} action - Action type
   * @param {Object} state - New state
   * @param {Object} prevState - Previous state
   */
  state: (store, action, state = {}, prevState = {}) => {
    const context = {
      store,
      action,
      state: sanitize(state),
      prevState: sanitize(prevState)
    };
    
    devLog('debug', `State Change: ${store}`, context);
  },
  
  /**
   * Create a log group for related operations
   * @param {string} title - Group title
   * @param {Function} fn - Function to execute within the group
   */
  group: (title, fn) => {
    if (DEV_CONFIG.ENABLE_CONSOLE) {
      console.group(`${COLORS.cyan}${title}${COLORS.reset}`);
    }
    
    try {
      const result = fn();
      return result;
    } finally {
      if (DEV_CONFIG.ENABLE_CONSOLE) {
        console.groupEnd();
      }
    }
  },
  
  /**
   * Log a table of data
   * @param {string} title - Table title
   * @param {Array|Object} data - Data to display
   */
  table: (title, data) => {
    if (DEV_CONFIG.ENABLE_CONSOLE) {
      console.log(`${COLORS.cyan}${title}${COLORS.reset}`);
      console.table(data);
    }
  },
  
  /**
   * Get current configuration
   * @returns {Object} - Current configuration
   */
  getConfig: () => ({ ...DEV_CONFIG }),
  
  /**
   * Update configuration
   * @param {Object} newConfig - New configuration options
   */
  updateConfig: (newConfig) => {
    Object.assign(DEV_CONFIG, newConfig);
  }
};

/**
 * Initialize development logging
 * @param {Object} options - Initialization options
 */
function initialize(options = {}) {
  // Update configuration
  Object.assign(DEV_CONFIG, options);
  
  // Update logger configuration for file logging
  if (DEV_CONFIG.ENABLE_FILE_LOGGING) {
    logger.updateConfig({
      LOG_LEVEL: DEV_CONFIG.LOG_LEVEL,
      ENABLE_CONSOLE: false, // We handle console output ourselves
      BUFFER_SIZE: DEV_CONFIG.BUFFER_SIZE,
      FLUSH_INTERVAL: DEV_CONFIG.FLUSH_INTERVAL,
      MAX_LOG_FILES: DEV_CONFIG.MAX_LOG_FILES,
      MAX_FILE_SIZE: DEV_CONFIG.MAX_FILE_SIZE
    });
  }
  
  devLogger.info('Development logging initialized', {
    config: DEV_CONFIG,
    environment: process.env.NODE_ENV
  });
}

/**
 * Check if we're in a development environment
 * @returns {boolean} - True if in development environment
 */
function isDevelopmentEnvironment() {
  return process.env.NODE_ENV === 'development' || 
         process.env.NODE_ENV === 'qa' ||
         process.env.NODE_ENV === 'test';
}

// Only export if we're in a development environment
if (isDevelopmentEnvironment()) {
  module.exports = {
    ...devLogger,
    initialize,
    isDevelopmentEnvironment,
    COLORS,
    LEVEL_COLORS
  };
} else {
  // In production, export a no-op logger
  const noOpLogger = {
    error: () => {},
    warn: () => {},
    info: () => {},
    debug: () => {},
    success: () => {},
    api: () => {},
    component: () => {},
    performance: () => {},
    user: () => {},
    state: () => {},
    group: (title, fn) => fn(),
    table: () => {},
    getConfig: () => ({}),
    updateConfig: () => {},
    initialize: () => {},
    isDevelopmentEnvironment: () => false
  };
  
  module.exports = noOpLogger;
}
