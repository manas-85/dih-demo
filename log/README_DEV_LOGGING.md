# Development Logging System

This document describes the development logging system implemented for the Augment UI application. The system provides enhanced logging capabilities specifically designed for development and testing environments.

## Overview

The development logging system consists of several components:

1. **Development Logging Handler** (`dev-logging-handler.js`) - Core logging functionality
2. **Environment Configuration** (`environment-config.js`) - Environment-specific settings
3. **Next.js Integration** (`dev-nextjs-integration.js`) - React and API route integration
4. **TypeScript Utilities** (`src/lib/utils/dev-logger.ts`) - Type-safe logging utilities
5. **Demo Components** - Examples and testing components

## Features

### Development Environment Features

- **Colored Console Output**: Enhanced console logging with colors and formatting
- **Source Location Tracking**: Automatic detection of file and line numbers
- **Real-time Logging**: Immediate feedback for debugging
- **Performance Monitoring**: Built-in performance tracking
- **Component Lifecycle Logging**: Automatic React component tracking
- **API Request/Response Logging**: Detailed API call monitoring
- **User Interaction Logging**: Track user actions and interactions
- **State Change Logging**: Monitor application state changes

### QA Environment Features

- **File-based Logging**: Logs written to files for analysis
- **Structured Logging**: JSON-formatted log entries
- **Performance Metrics**: Detailed performance tracking
- **Error Aggregation**: Centralized error collection

### Production Environment

- **Minimal Logging**: Only essential error logging
- **Performance Optimized**: Zero performance impact
- **Security Focused**: Sensitive data sanitization

## Environment Configuration

### Development Environment

```bash
# Logging Configuration
LOG_LEVEL=debug
ENABLE_CONSOLE_LOGGING=true
ENABLE_FILE_LOGGING=false
ENABLE_COLORED_OUTPUT=true
ENABLE_TIMESTAMPS=true
ENABLE_LOG_LEVELS=true
ENABLE_SOURCE_LOCATION=true

# Performance Settings
BUFFER_SIZE=5
FLUSH_INTERVAL=500

# Development Features
ENABLE_PERFORMANCE_LOGGING=true
ENABLE_COMPONENT_LOGGING=true
ENABLE_API_LOGGING=true
ENABLE_STATE_LOGGING=true
ENABLE_USER_INTERACTION_LOGGING=true
```

### QA Environment

```bash
# Logging Configuration
LOG_LEVEL=info
ENABLE_CONSOLE_LOGGING=true
ENABLE_FILE_LOGGING=true
ENABLE_COLORED_OUTPUT=true
ENABLE_TIMESTAMPS=true
ENABLE_LOG_LEVELS=true
ENABLE_SOURCE_LOCATION=true

# Performance Settings
BUFFER_SIZE=20
FLUSH_INTERVAL=2000

# File Settings
MAX_LOG_FILES=72
MAX_FILE_SIZE=26214400

# QA Features
ENABLE_PERFORMANCE_LOGGING=true
ENABLE_COMPONENT_LOGGING=false
ENABLE_API_LOGGING=true
ENABLE_STATE_LOGGING=false
ENABLE_USER_INTERACTION_LOGGING=true
```

### Production Environment

```bash
# Logging Configuration
LOG_LEVEL=error
ENABLE_CONSOLE_LOGGING=false
ENABLE_FILE_LOGGING=true
ENABLE_COLORED_OUTPUT=false
ENABLE_TIMESTAMPS=true
ENABLE_LOG_LEVELS=true
ENABLE_SOURCE_LOCATION=false

# Performance Settings
BUFFER_SIZE=100
FLUSH_INTERVAL=5000

# File Settings
MAX_LOG_FILES=168
MAX_FILE_SIZE=104857600

# Production Features (All disabled for performance)
ENABLE_PERFORMANCE_LOGGING=false
ENABLE_COMPONENT_LOGGING=false
ENABLE_API_LOGGING=false
ENABLE_STATE_LOGGING=false
ENABLE_USER_INTERACTION_LOGGING=false
```

## Usage Examples

### Basic Logging

```typescript
import { DevLogger } from '@/lib/utils/dev-logger';

// Basic logging
DevLogger.info('User logged in', { userId: '123', timestamp: new Date() });
DevLogger.warn('High memory usage detected', { memoryUsage: process.memoryUsage() });
DevLogger.error('Database connection failed', { error: error.message }, error);
DevLogger.success('Operation completed successfully', { duration: '2.5s' });
DevLogger.debug('Processing request', { requestId: 'abc123' });
```

### React Component Logging

```typescript
import React from 'react';
import { useDevComponentLogging, useDevPerformance, useDevUserLogging } from '@/lib/utils/dev-logger';

function MyComponent({ userId }: { userId: string }) {
  // Automatic component lifecycle logging
  useDevComponentLogging('MyComponent', { userId });
  
  // Performance monitoring
  const { measureAsync } = useDevPerformance('MyComponent');
  
  // User interaction logging
  const { logClick, logInput } = useDevUserLogging('MyComponent');
  
  const handleClick = () => {
    logClick('submit-button');
    // Handle click
  };
  
  const handleInput = (value: string) => {
    logInput('email-field', value);
    // Handle input
  };
  
  return (
    <div>
      <input onChange={(e) => handleInput(e.target.value)} />
      <button onClick={handleClick}>Submit</button>
    </div>
  );
}
```

### API Route Logging

```typescript
import { withDevErrorHandling } from '../../../log/dev-nextjs-integration';
import { DevLogger } from '@/lib/utils/dev-logger';

export const GET = withDevErrorHandling(async (request: NextRequest) => {
  DevLogger.info('API request received', {
    url: request.url,
    method: 'GET',
    userAgent: request.headers.get('user-agent')
  });
  
  try {
    const data = await fetchData();
    DevLogger.success('Data fetched successfully', { count: data.length });
    return NextResponse.json(data);
  } catch (error) {
    DevLogger.error('Failed to fetch data', { error: error.message }, error);
    throw error;
  }
});
```

### Performance Monitoring

```typescript
import { DevLogger } from '@/lib/utils/dev-logger';

// Manual performance logging
const startTime = Date.now();
await someAsyncOperation();
const duration = Date.now() - startTime;

DevLogger.performance('Async Operation', duration, {
  memoryUsage: process.memoryUsage(),
  operationType: 'database-query'
});

// Using the performance hook
const { measureAsync } = useDevPerformance('MyComponent');

const result = await measureAsync('fetch-user-data', async () => {
  return await fetchUserData(userId);
});
```

### State Change Logging

```typescript
import { DevLogger } from '@/lib/utils/dev-logger';

// Log state changes
const [user, setUser] = useState(null);

const updateUser = (newUser) => {
  DevLogger.state('UserStore', 'update-user', newUser, user);
  setUser(newUser);
};
```

### User Interaction Logging

```typescript
import { useDevUserLogging } from '@/lib/utils/dev-logger';

function LoginForm() {
  const { logClick, logInput, logNavigation } = useDevUserLogging('LoginForm');
  
  const handleSubmit = (e) => {
    e.preventDefault();
    logClick('login-submit-button');
    // Handle login
  };
  
  const handleEmailChange = (value) => {
    logInput('email-field', value);
  };
  
  const handleForgotPassword = () => {
    logNavigation('/forgot-password');
    // Navigate
  };
}
```

## API Endpoints

The system includes demo API endpoints for testing:

- `GET /api/dev-logging-demo?action=info` - Log info message
- `GET /api/dev-logging-demo?action=warn` - Log warning message
- `GET /api/dev-logging-demo?action=error` - Log error message
- `GET /api/dev-logging-demo?action=debug` - Log debug message
- `GET /api/dev-logging-demo?action=success` - Log success message
- `GET /api/dev-logging-demo?action=performance` - Log performance metrics
- `GET /api/dev-logging-demo?action=table` - Log table data
- `GET /api/dev-logging-demo?action=group` - Log grouped messages
- `POST /api/dev-logging-demo` - Process data with logging
- `PUT /api/dev-logging-demo?error=true` - Simulate error
- `DELETE /api/dev-logging-demo` - Cleanup with logging

## Demo Page

Visit `/dev-logging-demo` to see the interactive demo page with examples of all logging features.

## Configuration

### Environment Variables

The system uses the following environment variables:

| Variable | Description | Default | Development | QA | Production |
|----------|-------------|---------|-------------|----|-----------| 
| `LOG_LEVEL` | Log level | `error` | `debug` | `info` | `error` |
| `ENABLE_CONSOLE_LOGGING` | Enable console output | `false` | `true` | `true` | `false` |
| `ENABLE_FILE_LOGGING` | Enable file logging | `false` | `false` | `true` | `true` |
| `ENABLE_COLORED_OUTPUT` | Enable colored output | `false` | `true` | `true` | `false` |
| `ENABLE_TIMESTAMPS` | Enable timestamps | `true` | `true` | `true` | `true` |
| `ENABLE_LOG_LEVELS` | Show log levels | `true` | `true` | `true` | `true` |
| `ENABLE_SOURCE_LOCATION` | Show source location | `false` | `true` | `true` | `false` |
| `BUFFER_SIZE` | Log buffer size | `100` | `5` | `20` | `100` |
| `FLUSH_INTERVAL` | Flush interval (ms) | `5000` | `500` | `2000` | `5000` |
| `MAX_LOG_FILES` | Max log files to keep | `168` | `24` | `72` | `168` |
| `MAX_FILE_SIZE` | Max file size (bytes) | `104857600` | `10485760` | `26214400` | `104857600` |

### Runtime Configuration

You can also configure the logger at runtime:

```typescript
import { DevLogger } from '@/lib/utils/dev-logger';

// Update configuration
DevLogger.updateConfig({
  LOG_LEVEL: 'info',
  ENABLE_COLORED_OUTPUT: false,
  ENABLE_SOURCE_LOCATION: true
});

// Get current configuration
const config = DevLogger.getConfig();
console.log('Current config:', config);
```

## Security Considerations

### Data Sanitization

The logging system automatically sanitizes sensitive data:

- Passwords and tokens are redacted
- Authorization headers are masked
- Sensitive form fields are hidden
- Personal information is protected

### Environment Safety

- Development logging is completely disabled in production
- No performance impact in production builds
- Sensitive data is never logged in production
- Log files are not created in production unless explicitly enabled

## Troubleshooting

### Common Issues

1. **Logs not appearing in console**
   - Check `ENABLE_CONSOLE_LOGGING=true`
   - Verify `LOG_LEVEL` is set appropriately
   - Ensure you're in development or QA environment

2. **File logs not being created**
   - Check `ENABLE_FILE_LOGGING=true`
   - Verify write permissions to log directory
   - Check `MAX_LOG_FILES` and `MAX_FILE_SIZE` settings

3. **Performance issues**
   - Reduce `BUFFER_SIZE` for more frequent flushes
   - Increase `FLUSH_INTERVAL` for less frequent I/O
   - Disable unnecessary logging features

4. **Missing source location**
   - Ensure `ENABLE_SOURCE_LOCATION=true`
   - Check that source maps are available
   - Verify stack trace parsing is working

### Debug Mode

Enable debug mode for troubleshooting:

```bash
LOG_LEVEL=debug
ENABLE_CONSOLE_LOGGING=true
ENABLE_SOURCE_LOCATION=true
```

## Best Practices

1. **Use appropriate log levels**
   - `debug`: Detailed information for debugging
   - `info`: General information about application flow
   - `warn`: Warning messages for potential issues
   - `error`: Error conditions that need attention
   - `success`: Successful operations (development only)

2. **Include relevant context**
   - Always include relevant data in log context
   - Use consistent field names across logs
   - Include timestamps and identifiers

3. **Avoid logging sensitive data**
   - Never log passwords, tokens, or personal information
   - Use the built-in sanitization features
   - Be careful with user input

4. **Use structured logging**
   - Use objects for context instead of string concatenation
   - Include error objects for proper stack traces
   - Use consistent log message formats

5. **Performance considerations**
   - Use appropriate log levels for your environment
   - Avoid logging in tight loops
   - Use async logging when possible

## Integration with Existing Systems

The development logging system integrates seamlessly with the existing error handling infrastructure:

- Uses the same logger utility (`log/utils/logger.js`)
- Integrates with the global error handler
- Compatible with existing Next.js integration
- Works with the current sanitization system

## Future Enhancements

Potential future enhancements include:

- Real-time log streaming
- Log aggregation and analysis
- Performance metrics dashboard
- Automated error reporting
- Integration with external monitoring services
- Advanced filtering and search capabilities

## Support

For questions or issues with the development logging system:

1. Check this documentation
2. Review the demo components and API endpoints
3. Test with the interactive demo page
4. Check the console for initialization messages
5. Verify environment configuration

The system is designed to be self-documenting and provide clear feedback about its operation.
