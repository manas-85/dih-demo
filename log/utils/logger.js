/**
 * Logger Utility
 * 
 * This module provides a production-ready logging system with:
 * - Hourly log file rotation
 * - Thread-safe file operations
 * - Automatic cleanup of old log files
 * - JSON formatted log entries
 * - Graceful error handling
 * 
 * @author Augment-UI Team
 * @version 1.0.0
 */

const fs = require('fs').promises;
const fsSync = require('fs');
const path = require('path');
function uuidv4() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
const { sanitize } = require('./sanitizer');

/**
 * Configuration for the logger
 * @type {Object}
 */
const CONFIG = {
  // Log directory path
  LOG_DIR: path.join(process.cwd(), 'log'),
  
  // Maximum number of log files to keep (default: 168 = 7 days * 24 hours)
  MAX_LOG_FILES: parseInt(process.env.MAX_LOG_FILES) || 168,
  
  // Maximum file size before rotation (in bytes, default: 100MB)
  MAX_FILE_SIZE: parseInt(process.env.MAX_LOG_FILE_SIZE) || 100 * 1024 * 1024,
  
  // Log level (error, warn, info, debug)
  LOG_LEVEL: process.env.LOG_LEVEL || 'error',
  
  // Whether to enable console output
  ENABLE_CONSOLE: process.env.ENABLE_CONSOLE_LOGGING === 'true',
  
  // Buffer size for batched writes
  BUFFER_SIZE: parseInt(process.env.LOG_BUFFER_SIZE) || 100,
  
  // Flush interval in milliseconds
  FLUSH_INTERVAL: parseInt(process.env.LOG_FLUSH_INTERVAL) || 5000
};

/**
 * Log levels with numeric values for comparison
 * @type {Object}
 */
const LOG_LEVELS = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3
};

/**
 * Write buffer for batching log entries
 * @type {Array}
 */
let writeBuffer = [];

/**
 * Current log file path
 * @type {string}
 */
let currentLogFile = null;

/**
 * Write lock to prevent concurrent writes
 * @type {boolean}
 */
let isWriting = false;

/**
 * Flush timer reference
 * @type {NodeJS.Timeout}
 */
let flushTimer = null;

/**
 * Ensures the log directory exists
 * @returns {Promise<void>}
 */
async function ensureLogDirectory() {
  try {
    await fs.access(CONFIG.LOG_DIR);
  } catch (error) {
    if (error.code === 'ENOENT') {
      await fs.mkdir(CONFIG.LOG_DIR, { recursive: true });
    } else {
      throw error;
    }
  }
}

/**
 * Generates the log file name based on current timestamp
 * @returns {string} - Log file name in format YYYY-MM-DD-HH.log
 */
function generateLogFileName() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hour = String(now.getHours()).padStart(2, '0');
  
  return `${year}-${month}-${day}-${hour}.log`;
}

/**
 * Gets the current log file path
 * @returns {string} - Current log file path
 */
function getCurrentLogFile() {
  const fileName = generateLogFileName();
  return path.join(CONFIG.LOG_DIR, fileName);
}

/**
 * Checks if a log level should be logged
 * @param {string} level - Log level to check
 * @returns {boolean} - Whether the level should be logged
 */
function shouldLog(level) {
  return LOG_LEVELS[level] <= LOG_LEVELS[CONFIG.LOG_LEVEL];
}

/**
 * Formats a log entry as JSON
 * @param {Object} entry - Log entry object
 * @returns {string} - JSON formatted log entry
 */
function formatLogEntry(entry) {
  try {
    return JSON.stringify(entry, null, 0) + '\n';
  } catch (error) {
    // Fallback if JSON.stringify fails
    return JSON.stringify({
      timestamp: new Date().toISOString(),
      errorId: uuidv4(),
      level: 'error',
      message: 'Failed to format log entry',
      originalError: error.message,
      originalEntry: String(entry)
    }) + '\n';
  }
}

/**
 * Writes log entries to file
 * @param {Array} entries - Array of log entries to write
 * @returns {Promise<void>}
 */
async function writeToFile(entries) {
  if (entries.length === 0) return;

  try {
    await ensureLogDirectory();
    
    const logFile = getCurrentLogFile();
    const logContent = entries.map(formatLogEntry).join('');
    
    // Use appendFile for thread-safe writing
    await fs.appendFile(logFile, logContent, 'utf8');
    
    // Check if we need to rotate the file
    await checkAndRotateFile(logFile);
    
  } catch (error) {
    // If file writing fails, try to log to console as fallback
    console.error('Failed to write to log file:', error);
    if (CONFIG.ENABLE_CONSOLE) {
      entries.forEach(entry => {
        console.error('Log entry:', formatLogEntry(entry));
      });
    }
  }
}

/**
 * Checks if file needs rotation and rotates if necessary
 * @param {string} filePath - Path to the log file
 * @returns {Promise<void>}
 */
async function checkAndRotateFile(filePath) {
  try {
    const stats = await fs.stat(filePath);
    
    if (stats.size > CONFIG.MAX_FILE_SIZE) {
      // Rotate the file by appending timestamp
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const rotatedPath = filePath.replace('.log', `-${timestamp}.log`);
      await fs.rename(filePath, rotatedPath);
    }
  } catch (error) {
    // Ignore rotation errors to prevent logging failures
    console.error('File rotation error:', error);
  }
}

/**
 * Flushes the write buffer to file
 * @returns {Promise<void>}
 */
async function flushBuffer() {
  if (isWriting || writeBuffer.length === 0) {
    return;
  }

  isWriting = true;
  
  try {
    const entriesToWrite = [...writeBuffer];
    writeBuffer = [];
    
    await writeToFile(entriesToWrite);
  } catch (error) {
    console.error('Buffer flush error:', error);
  } finally {
    isWriting = false;
  }
}

/**
 * Schedules buffer flush
 */
function scheduleFlush() {
  if (flushTimer) {
    clearTimeout(flushTimer);
  }
  
  flushTimer = setTimeout(() => {
    flushBuffer().catch(error => {
      console.error('Scheduled flush error:', error);
    });
  }, CONFIG.FLUSH_INTERVAL);
}

/**
 * Cleans up old log files
 * @returns {Promise<void>}
 */
async function cleanupOldLogs() {
  try {
    await ensureLogDirectory();
    
    const files = await fs.readdir(CONFIG.LOG_DIR);
    const logFiles = files
      .filter(file => file.endsWith('.log'))
      .map(file => ({
        name: file,
        path: path.join(CONFIG.LOG_DIR, file),
        timestamp: file.split('.')[0] // Extract timestamp from filename
      }))
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp)); // Sort by timestamp desc
    
    // Remove files beyond the limit
    if (logFiles.length > CONFIG.MAX_LOG_FILES) {
      const filesToDelete = logFiles.slice(CONFIG.MAX_LOG_FILES);
      
      for (const file of filesToDelete) {
        try {
          await fs.unlink(file.path);
        } catch (error) {
          console.error(`Failed to delete old log file ${file.name}:`, error);
        }
      }
    }
  } catch (error) {
    console.error('Log cleanup error:', error);
  }
}

/**
 * Creates a log entry object
 * @param {string} level - Log level
 * @param {string} message - Log message
 * @param {Object} context - Additional context
 * @param {Error} error - Error object (if applicable)
 * @returns {Object} - Formatted log entry
 */
function createLogEntry(level, message, context = {}, error = null) {
  const timestamp = new Date().toISOString();
  const errorId = uuidv4();
  
  const entry = {
    timestamp,
    errorId,
    level,
    message: sanitize(message),
    ...context
  };

  // Add error information if provided
  if (error) {
    entry.error = {
      name: error.name,
      message: error.message,
      stack: error.stack,
      ...(error.code && { code: error.code }),
      ...(error.errno && { errno: error.errno }),
      ...(error.syscall && { syscall: error.syscall })
    };
  }

  // Add process information
  entry.process = {
    pid: process.pid,
    memoryUsage: process.memoryUsage(),
    uptime: process.uptime(),
    nodeVersion: process.version,
    platform: process.platform,
    arch: process.arch
  };

  // Add environment information
  entry.environment = {
    nodeEnv: process.env.NODE_ENV || 'development',
    ...(process.env.NEXT_VERSION && { nextVersion: process.env.NEXT_VERSION })
  };

  return entry;
}

/**
 * Main logging function
 * @param {string} level - Log level
 * @param {string} message - Log message
 * @param {Object} context - Additional context
 * @param {Error} error - Error object (if applicable)
 * @returns {Promise<void>}
 */
async function log(level, message, context = {}, error = null) {
  if (!shouldLog(level)) {
    return;
  }

  try {
    const entry = createLogEntry(level, message, context, error);
    
    // Add to buffer
    writeBuffer.push(entry);
    
    // Console output if enabled
    if (CONFIG.ENABLE_CONSOLE) {
      const consoleMessage = `[${level?.toUpperCase()}] ${message}`;
      if (error) {
        console.error(consoleMessage, error);
      } else {
        console[level] ? console[level](consoleMessage) : console.log(consoleMessage);
      }
    }
    
    // Flush if buffer is full
    if (writeBuffer.length >= CONFIG.BUFFER_SIZE) {
      await flushBuffer();
    } else {
      scheduleFlush();
    }
  } catch (logError) {
    // Prevent logging errors from crashing the application
    console.error('Logger error:', logError);
  }
}

/**
 * Convenience methods for different log levels
 */
const logger = {
  /**
   * Log an error message
   * @param {string} message - Error message
   * @param {Object} context - Additional context
   * @param {Error} error - Error object
   */
  error: (message, context = {}, error = null) => log('error', message, context, error),
  
  /**
   * Log a warning message
   * @param {string} message - Warning message
   * @param {Object} context - Additional context
   */
  warn: (message, context = {}) => log('warn', message, context),
  
  /**
   * Log an info message
   * @param {string} message - Info message
   * @param {Object} context - Additional context
   */
  info: (message, context = {}) => log('info', message, context),
  
  /**
   * Log a debug message
   * @param {string} message - Debug message
   * @param {Object} context - Additional context
   */
  debug: (message, context = {}) => log('debug', message, context),
  
  /**
   * Force flush the log buffer
   * @returns {Promise<void>}
   */
  flush: () => flushBuffer(),
  
  /**
   * Clean up old log files
   * @returns {Promise<void>}
   */
  cleanup: () => cleanupOldLogs(),
  
  /**
   * Get current configuration
   * @returns {Object} - Current logger configuration
   */
  getConfig: () => ({ ...CONFIG }),
  
  /**
   * Update logger configuration
   * @param {Object} newConfig - New configuration options
   */
  updateConfig: (newConfig) => {
    Object.assign(CONFIG, newConfig);
  }
};

// Initialize cleanup on startup
cleanupOldLogs().catch(error => {
  console.error('Initial log cleanup error:', error);
});

// Graceful shutdown handling
process.on('SIGINT', async () => {
  await flushBuffer();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await flushBuffer();
  process.exit(0);
});

module.exports = logger;
