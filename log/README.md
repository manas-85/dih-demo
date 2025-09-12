# Global Error Handler for Next.js

A comprehensive, production-ready error handling system for Next.js applications that provides structured logging, error tracking, and graceful error recovery.

## Features

- **Global Error Capture**: Handles uncaught exceptions and unhandled promise rejections
- **Structured Logging**: JSON-formatted logs with hourly file rotation
- **Data Sanitization**: Automatically removes sensitive information from logs
- **Request Context**: Captures full request context for debugging
- **Production Ready**: Graceful error handling with configurable thresholds
- **Next.js Integration**: Seamless integration with Next.js API routes and middleware

## Quick Start

### 1. Installation

The error handler is already integrated into your Next.js application. No additional installation required.

### 2. Basic Usage

The error handler is automatically initialized when your Next.js application starts. It will:

- Capture all uncaught exceptions
- Log unhandled promise rejections
- Create hourly log files in the `log/` directory
- Sanitize sensitive data before logging

### 3. Viewing Logs

Log files are created in the `log/` directory with the format `YYYY-MM-DD-HH.log`:

```bash
# View the latest log file
tail -f log/2024-01-15-14.log

# Search for specific errors
grep "error" log/2024-01-15-14.log | jq .

# View all log files
ls -la log/
```

## Configuration

### Environment Variables

Configure the error handler using environment variables:

```bash
# Logging Configuration
LOG_LEVEL=error                    # error, warn, info, debug
ENABLE_CONSOLE_LOGGING=false       # Enable console output
MAX_LOG_FILES=168                  # Number of log files to keep (7 days)
MAX_LOG_FILE_SIZE=104857600        # Max file size in bytes (100MB)

# Error Handling Configuration
ENABLE_GRACEFUL_SHUTDOWN=true      # Enable graceful shutdown on critical errors
MAX_ERRORS_BEFORE_SHUTDOWN=10      # Max errors before shutdown
ERROR_COUNT_WINDOW=60000           # Time window for error counting (ms)
CAPTURE_REQUEST_CONTEXT=true       # Capture request context
CAPTURE_STACK_TRACES=true          # Capture stack traces

# Buffer Configuration
LOG_BUFFER_SIZE=100                # Buffer size for batched writes
LOG_FLUSH_INTERVAL=5000            # Flush interval in milliseconds
```

### Custom Configuration

You can also configure the error handler programmatically:

```javascript
const errorHandler = require('./log/error-handler');

errorHandler.updateConfig({
  MAX_ERRORS_BEFORE_SHUTDOWN: 20,
  LOG_LEVEL: 'info',
  ENABLE_CONSOLE_LOGGING: true
});
```

## API Reference

### Error Handler

#### `initialize(options)`

Initializes the global error handler.

```javascript
const errorHandler = require('./log/error-handler');

errorHandler.initialize({
  ENABLE_GRACEFUL_SHUTDOWN: true,
  CAPTURE_REQUEST_CONTEXT: true,
  MAX_ERRORS_BEFORE_SHUTDOWN: 10
});
```

#### `logError(error, context, level)`

Logs a custom error with context.

```javascript
try {
  // Some operation that might fail
  await riskyOperation();
} catch (error) {
  errorHandler.logError(error, {
    operation: 'riskyOperation',
    userId: 'user123',
    additionalData: { key: 'value' }
  });
}
```

#### `wrapAsync(fn, options)`

Wraps an async function to automatically catch and log errors.

```javascript
const wrappedHandler = errorHandler.wrapAsync(async (req, res) => {
  // Your API route logic here
  const data = await fetchData();
  res.json(data);
}, {
  context: { route: 'api/data' }
});
```

### Logger

#### `logger.error(message, context, error)`

Logs an error message.

```javascript
const logger = require('./log/utils/logger');

logger.error('Database connection failed', {
  database: 'users',
  host: 'localhost',
  port: 5432
}, error);
```

#### `logger.warn(message, context)`

Logs a warning message.

```javascript
logger.warn('High memory usage detected', {
  memoryUsage: process.memoryUsage(),
  threshold: '80%'
});
```

#### `logger.info(message, context)`

Logs an info message.

```javascript
logger.info('User login successful', {
  userId: 'user123',
  ip: '192.168.1.1',
  userAgent: 'Mozilla/5.0...'
});
```

#### `logger.debug(message, context)`

Logs a debug message.

```javascript
logger.debug('Processing request', {
  url: '/api/users',
  method: 'GET',
  headers: sanitizedHeaders
});
```

### Data Sanitizer

#### `sanitize(data, options)`

Sanitizes data by removing sensitive information.

```javascript
const { sanitize } = require('./log/utils/sanitizer');

const sanitizedData = sanitize({
  username: 'john_doe',
  password: 'secret123',
  email: 'john@example.com',
  creditCard: '4111-1111-1111-1111'
});

// Result: {
//   username: 'john_doe',
//   password: '[REDACTED]',
//   email: '[EMAIL]',
//   creditCard: '[CARD_NUMBER]'
// }
```

## Next.js Integration

### API Routes

Use the `withErrorHandling` wrapper for API routes:

```javascript
// pages/api/users.js or app/api/users/route.js
const { withErrorHandling } = require('../../log/nextjs-integration');

const handler = async (req, res) => {
  const users = await fetchUsers();
  res.json(users);
};

module.exports = withErrorHandling(handler, {
  context: { route: 'api/users' }
});
```

### Middleware

Use the `withMiddlewareErrorHandling` wrapper for middleware:

```javascript
// middleware.js
const { withMiddlewareErrorHandling } = require('./log/nextjs-integration');

const middleware = async (req, res, next) => {
  // Your middleware logic
  await authenticateUser(req);
  next();
};

module.exports = withMiddlewareErrorHandling(middleware);
```

### Error Boundaries

Create error boundaries for client-side error handling:

```javascript
// components/ErrorBoundary.jsx
import React from 'react';
import { createErrorBoundary } from '../log/nextjs-integration';

const CustomErrorFallback = ({ error, errorInfo }) => (
  <div className="error-boundary">
    <h2>Something went wrong</h2>
    <p>We're sorry, but something unexpected happened.</p>
    {process.env.NODE_ENV === 'development' && (
      <details>
        <summary>Error Details</summary>
        <pre>{error.stack}</pre>
      </details>
    )}
  </div>
);

export const ErrorBoundary = createErrorBoundary({
  fallback: CustomErrorFallback,
  onError: (error, context) => {
    console.error('Error boundary caught error:', error);
  }
});
```

## Log File Format

Each log entry follows this JSON schema:

```json
{
  "timestamp": "2024-01-15T14:30:45.123Z",
  "errorId": "550e8400-e29b-41d4-a716-446655440000",
  "level": "error",
  "message": "Database connection failed",
  "error": {
    "name": "ConnectionError",
    "message": "Unable to connect to database",
    "stack": "ConnectionError: Unable to connect to database\n    at connect (/app/db.js:42:15)\n    at async handler (/app/api/users.js:10:5)"
  },
  "request": {
    "url": "/api/users",
    "method": "GET",
    "headers": {
      "user-agent": "Mozilla/5.0...",
      "authorization": "[REDACTED]"
    },
    "query": {},
    "body": {},
    "userAgent": "Mozilla/5.0...",
    "ip": "192.168.1.1"
  },
  "location": {
    "file": "/app/db.js",
    "line": 42,
    "column": 15
  },
  "environment": {
    "nodeEnv": "production",
    "nodeVersion": "18.17.0",
    "nextVersion": "14.0.0"
  },
  "process": {
    "pid": 12345,
    "memoryUsage": {
      "rss": 45678912,
      "heapTotal": 20971520,
      "heapUsed": 15728640,
      "external": 1234567
    },
    "uptime": 3600
  }
}
```

## Error Scenarios Handled

The error handler is designed to handle various error scenarios:

### 1. File System Errors
- Permission errors when writing logs
- Disk space issues
- Concurrent write operations

### 2. Network Errors
- Connection timeouts
- DNS resolution failures
- SSL/TLS errors

### 3. Database Errors
- Connection failures
- Query timeouts
- Constraint violations

### 4. Application Errors
- Uncaught exceptions
- Unhandled promise rejections
- Memory leaks
- Performance issues

### 5. Third-party Service Errors
- API failures
- Rate limiting
- Authentication errors

## Monitoring and Alerting

### Log Analysis

Use tools like `jq` for log analysis:

```bash
# Count errors by type
cat log/*.log | jq -r '.error.name' | sort | uniq -c

# Find errors in the last hour
cat log/$(date +%Y-%m-%d-%H).log | jq 'select(.level == "error")'

# Monitor memory usage
cat log/*.log | jq 'select(.process.memoryUsage.heapUsed > 100000000)'
```

### Health Checks

Create a health check endpoint:

```javascript
// app/api/health/route.js
export async function GET() {
  const errorHandler = require('../../log/error-handler');
  const logger = require('../../log/utils/logger');
  
  try {
    // Test logging functionality
    logger.info('Health check performed', {
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    });
    
    return Response.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage()
    });
  } catch (error) {
    return Response.json({
      status: 'unhealthy',
      error: error.message
    }, { status: 500 });
  }
}
```

## Troubleshooting

### Common Issues

1. **Log files not being created**
   - Check directory permissions
   - Verify `LOG_DIR` environment variable
   - Ensure sufficient disk space

2. **High memory usage**
   - Reduce `LOG_BUFFER_SIZE`
   - Increase `LOG_FLUSH_INTERVAL`
   - Check for memory leaks in application

3. **Missing error context**
   - Ensure `CAPTURE_REQUEST_CONTEXT=true`
   - Verify request context is set in middleware
   - Check if request object is properly passed

4. **Sensitive data in logs**
   - Review sanitization rules
   - Add custom sensitive fields to `SENSITIVE_FIELDS`
   - Test sanitization with sample data

### Debug Mode

Enable debug mode for troubleshooting:

```bash
LOG_LEVEL=debug
ENABLE_CONSOLE_LOGGING=true
```

### Performance Considerations

- **Buffer Size**: Larger buffers reduce I/O but use more memory
- **Flush Interval**: More frequent flushes ensure timely logging but increase I/O
- **Log Rotation**: More frequent rotation reduces file sizes but increases overhead
- **Stack Traces**: Disable in production if performance is critical

## Security Considerations

1. **Log File Permissions**: Ensure log files are not world-readable
2. **Sensitive Data**: Always sanitize before logging
3. **Log Retention**: Implement proper log retention policies
4. **Access Control**: Restrict access to log files and directories

## Contributing

When contributing to the error handler:

1. Follow the existing code style
2. Add comprehensive tests
3. Update documentation
4. Consider backward compatibility
5. Test in both development and production environments

## License

This error handler is part of the Augment-UI project and follows the same licensing terms.
