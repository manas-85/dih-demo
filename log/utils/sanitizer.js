/**
 * Data Sanitizer Utility
 * 
 * This module provides utilities to sanitize sensitive data before logging.
 * It removes or masks sensitive information like passwords, tokens, API keys,
 * and other potentially sensitive data to prevent accidental exposure in logs.
 * 
 * @author Augment-UI Team
 * @version 1.0.0
 */

const crypto = require('crypto');

/**
 * List of sensitive field names that should be masked or removed
 * @type {string[]}
 */
const SENSITIVE_FIELDS = [
  'password',
  'passwd',
  'pwd',
  'secret',
  'token',
  'key',
  'api_key',
  'apikey',
  'access_token',
  'refresh_token',
  'authorization',
  'auth',
  'credential',
  'credentials',
  'session',
  'sessionid',
  'cookie',
  'cookies',
  'ssn',
  'social_security',
  'credit_card',
  'card_number',
  'cvv',
  'pin',
  'otp',
  'verification_code',
  'private_key',
  'privatekey',
  'jwt',
  'bearer',
  'x-api-key',
  'x-auth-token',
  'x-access-token'
];

/**
 * Maximum length for string values before truncation
 * @type {number}
 */
const MAX_STRING_LENGTH = 1000;

/**
 * Maximum depth for object traversal to prevent infinite loops
 * @type {number}
 */
const MAX_DEPTH = 10;

/**
 * Sanitizes a string value by masking sensitive patterns
 * @param {string} value - The string value to sanitize
 * @param {string} fieldName - The field name (used to check if it's sensitive)
 * @returns {string} - Sanitized string
 */
function sanitizeString(value, fieldName = '') {
  if (typeof value !== 'string') {
    return value;
  }

  // Truncate if too long
  if (value.length > MAX_STRING_LENGTH) {
    value = value.substring(0, MAX_STRING_LENGTH) + '... [TRUNCATED]';
  }

  // Check if field name indicates sensitive data
  const lowerFieldName = fieldName.toLowerCase();
  const isSensitiveField = SENSITIVE_FIELDS.some(field => 
    lowerFieldName.includes(field.toLowerCase())
  );

  if (isSensitiveField) {
    return '[REDACTED]';
  }

  // Mask common sensitive patterns
  const patterns = [
    // Credit card numbers (16 digits with optional spaces/dashes)
    { regex: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, replacement: '[CARD_NUMBER]' },
    // SSN (XXX-XX-XXXX)
    { regex: /\b\d{3}-\d{2}-\d{4}\b/g, replacement: '[SSN]' },
    // Email addresses (basic pattern)
    { regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, replacement: '[EMAIL]' },
    // Phone numbers (various formats)
    { regex: /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g, replacement: '[PHONE]' },
    // JWT tokens (starts with eyJ)
    { regex: /\beyJ[A-Za-z0-9_-]*\.[A-Za-z0-9_-]*\.[A-Za-z0-9_-]*\b/g, replacement: '[JWT_TOKEN]' },
    // API keys (long alphanumeric strings)
    { regex: /\b[A-Za-z0-9]{32,}\b/g, replacement: '[API_KEY]' },
    // Bearer tokens
    { regex: /Bearer\s+[A-Za-z0-9._-]+/gi, replacement: 'Bearer [TOKEN]' },
    // Basic auth
    { regex: /Basic\s+[A-Za-z0-9+/=]+/gi, replacement: 'Basic [CREDENTIALS]' }
  ];

  let sanitized = value;
  patterns.forEach(({ regex, replacement }) => {
    sanitized = sanitized.replace(regex, replacement);
  });

  return sanitized;
}

/**
 * Recursively sanitizes an object, removing or masking sensitive data
 * @param {any} obj - The object to sanitize
 * @param {string} fieldName - The field name (for context)
 * @param {number} depth - Current recursion depth
 * @returns {any} - Sanitized object
 */
function sanitizeObject(obj, fieldName = '', depth = 0) {
  // Prevent infinite recursion
  if (depth > MAX_DEPTH) {
    return '[MAX_DEPTH_REACHED]';
  }

  // Handle null/undefined
  if (obj === null || obj === undefined) {
    return obj;
  }

  // Handle primitive types
  if (typeof obj !== 'object') {
    return sanitizeString(obj, fieldName);
  }

  // Handle arrays
  if (Array.isArray(obj)) {
    return obj.map((item, index) => 
      sanitizeObject(item, `${fieldName}[${index}]`, depth + 1)
    );
  }

  // Handle Date objects
  if (obj instanceof Date) {
    return obj.toISOString();
  }

  // Handle Error objects
  if (obj instanceof Error) {
    return {
      name: obj.name,
      message: obj.message,
      stack: obj.stack,
      ...(obj.code && { code: obj.code }),
      ...(obj.errno && { errno: obj.errno }),
      ...(obj.syscall && { syscall: obj.syscall })
    };
  }

  // Handle regular objects
  const sanitized = {};
  for (const [key, value] of Object.entries(obj)) {
    const lowerKey = key.toLowerCase();
    
    // Check if this is a sensitive field
    const isSensitiveField = SENSITIVE_FIELDS.some(field => 
      lowerKey.includes(field.toLowerCase())
    );

    if (isSensitiveField) {
      sanitized[key] = '[REDACTED]';
    } else {
      sanitized[key] = sanitizeObject(value, key, depth + 1);
    }
  }

  return sanitized;
}

/**
 * Sanitizes request headers by removing sensitive information
 * @param {Object} headers - Request headers object
 * @returns {Object} - Sanitized headers
 */
function sanitizeHeaders(headers) {
  if (!headers || typeof headers !== 'object') {
    return headers;
  }

  const sanitized = {};
  const sensitiveHeaders = [
    'authorization',
    'cookie',
    'x-api-key',
    'x-auth-token',
    'x-access-token',
    'x-csrf-token',
    'x-forwarded-for',
    'x-real-ip'
  ];

  for (const [key, value] of Object.entries(headers)) {
    const lowerKey = key.toLowerCase();
    
    if (sensitiveHeaders.includes(lowerKey)) {
      sanitized[key] = '[REDACTED]';
    } else {
      sanitized[key] = sanitizeString(value, key);
    }
  }

  return sanitized;
}

/**
 * Sanitizes request body data
 * @param {any} body - Request body
 * @returns {any} - Sanitized body
 */
function sanitizeBody(body) {
  if (!body) {
    return body;
  }

  // Handle different body types
  if (typeof body === 'string') {
    try {
      // Try to parse as JSON
      const parsed = JSON.parse(body);
      return sanitizeObject(parsed);
    } catch {
      // If not JSON, sanitize as string
      return sanitizeString(body);
    }
  }

  return sanitizeObject(body);
}

/**
 * Sanitizes query parameters
 * @param {Object} query - Query parameters object
 * @returns {Object} - Sanitized query parameters
 */
function sanitizeQuery(query) {
  if (!query || typeof query !== 'object') {
    return query;
  }

  return sanitizeObject(query);
}

/**
 * Main sanitization function that handles all types of data
 * @param {any} data - Data to sanitize
 * @param {Object} options - Sanitization options
 * @param {string} options.fieldName - Field name for context
 * @param {boolean} options.preserveStructure - Whether to preserve object structure
 * @returns {any} - Sanitized data
 */
function sanitize(data, options = {}) {
  const { fieldName = '', preserveStructure = true } = options;

  try {
    if (preserveStructure) {
      return sanitizeObject(data, fieldName);
    } else {
      // For non-structural sanitization, just handle strings
      return sanitizeString(data, fieldName);
    }
  } catch (error) {
    // If sanitization fails, return a safe fallback
    console.error('Sanitization error:', error);
    return '[SANITIZATION_ERROR]';
  }
}

/**
 * Creates a hash of sensitive data for debugging purposes
 * @param {string} data - Data to hash
 * @returns {string} - SHA-256 hash of the data
 */
function createDataHash(data) {
  if (typeof data !== 'string') {
    data = JSON.stringify(data);
  }
  
  return crypto.createHash('sha256').update(data).digest('hex').substring(0, 16);
}

module.exports = {
  sanitize,
  sanitizeString,
  sanitizeObject,
  sanitizeHeaders,
  sanitizeBody,
  sanitizeQuery,
  createDataHash,
  SENSITIVE_FIELDS,
  MAX_STRING_LENGTH,
  MAX_DEPTH
};
