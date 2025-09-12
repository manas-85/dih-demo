# HTTP Client Utility

A clean, reusable utility for making HTTP requests with configurable timeouts,
built on top of Axios with modern async/await patterns.

## Features

- ✅ **Configurable Timeouts**: Default 30-second timeout with per-request
  overrides
- ✅ **Modern Async/Await**: Clean, promise-based API
- ✅ **AbortController Integration**: Proper timeout handling with request
  cancellation
- ✅ **Retry Logic**: Optional retry on timeout with configurable attempts and
  delays
- ✅ **TypeScript Support**: Full type safety with comprehensive interfaces
- ✅ **Error Handling**: Custom error classes for timeout and network scenarios
- ✅ **Industry Best Practices**: Follows modern HTTP client patterns

## Quick Start

```typescript
import { httpClient, httpRequest } from '@/lib/utils/httpClient';

// Basic GET request with default 30s timeout
const users = await httpClient.get('/api/users');

// Custom timeout
const user = await httpClient.get('/api/users/1', { timeout: 5000 });

// POST with data and custom timeout
const newUser = await httpClient.post('/api/users', userData, {
  timeout: 10000,
});
```

## API Reference

### httpClient

The main HTTP client object with methods for different HTTP verbs.

#### Methods

- `get<T>(url, options?)` - GET request
- `post<T>(url, data?, options?)` - POST request
- `put<T>(url, data?, options?)` - PUT request
- `patch<T>(url, data?, options?)` - PATCH request
- `delete<T>(url, options?)` - DELETE request
- `request<T>(config, options?)` - Generic request method

### httpRequest

Convenience function for making HTTP requests with timeout support.

```typescript
const data = await httpRequest(config, options);
```

### HttpRequestOptions

```typescript
interface HttpRequestOptions {
  timeout?: number; // Request timeout in ms (default: 30000)
  retryOnTimeout?: boolean; // Retry on timeout (default: false)
  retryAttempts?: number; // Number of retry attempts (default: 1)
  retryDelay?: number; // Delay between retries in ms (default: 1000)
  // ... other AxiosRequestConfig options
}
```

## Usage Examples

### Basic Usage

```typescript
import { httpClient } from '@/lib/utils/httpClient';

// GET request with default timeout
const users = await httpClient.get<User[]>('/api/users');

// POST request with custom timeout
const newUser = await httpClient.post<User>(
  '/api/users',
  {
    name: 'John Doe',
    email: 'john@example.com',
  },
  { timeout: 10000 }
);
```

### Custom Timeouts

```typescript
// Short timeout for quick requests
const quickData = await httpClient.get('/api/quick', { timeout: 2000 });

// Longer timeout for slow operations
const slowData = await httpClient.post('/api/slow-process', data, {
  timeout: 60000, // 1 minute
});
```

### Retry on Timeout

```typescript
// Retry failed requests up to 2 times
const data = await httpClient.get('/api/unreliable', {
  timeout: 5000,
  retryOnTimeout: true,
  retryAttempts: 2,
  retryDelay: 1000,
});
```

### Error Handling

```typescript
import {
  httpClient,
  HttpTimeoutError,
  HttpNetworkError,
} from '@/lib/utils/httpClient';

try {
  const data = await httpClient.get('/api/data', { timeout: 5000 });
} catch (error) {
  if (error instanceof HttpTimeoutError) {
    console.error('Request timed out:', error.timeout, 'ms');
    console.error('URL:', error.url);
    console.error('Method:', error.method);
  } else if (error instanceof HttpNetworkError) {
    console.error('Network error:', error.message);
  } else {
    console.error('Other error:', error);
  }
}
```

### Generic Request Method

```typescript
// Full control over request configuration
const response = await httpClient.request(
  {
    method: 'GET',
    url: '/api/data',
    params: { page: 1, limit: 10 },
    headers: { Authorization: 'Bearer token' },
  },
  {
    timeout: 15000,
    retryOnTimeout: true,
  }
);

// Access full response object
console.log('Status:', response.status);
console.log('Headers:', response.headers);
console.log('Data:', response.data);
```

### Using httpRequest Function

```typescript
import { httpRequest } from '@/lib/utils/httpClient';

// Simple request with timeout
const data = await httpRequest(
  {
    method: 'POST',
    url: '/api/users',
    data: userData,
  },
  {
    timeout: 8000,
  }
);
```

## Error Types

### HttpTimeoutError

Thrown when a request exceeds the specified timeout.

```typescript
class HttpTimeoutError extends Error {
  timeout: number; // Timeout duration in milliseconds
  url: string; // Request URL
  method: string; // HTTP method
}
```

### HttpNetworkError

Thrown when a network error occurs (connection refused, DNS failure, etc.).

```typescript
class HttpNetworkError extends Error {
  url: string; // Request URL
  method: string; // HTTP method
  originalError: Error; // Original error from axios
}
```

## Configuration

### Default Values

- **Timeout**: 30,000ms (30 seconds)
- **Retry Attempts**: 1
- **Retry Delay**: 1,000ms (1 second)
- **Retry on Timeout**: false

### Environment Variables

You can set default timeout via environment variable:

```bash
API_TIMEOUT=30000  # 30 seconds
```

## Best Practices

### 1. Choose Appropriate Timeouts

```typescript
// Quick API calls
const quickData = await httpClient.get('/api/status', { timeout: 2000 });

// Data processing
const processedData = await httpClient.post('/api/process', data, {
  timeout: 30000,
});

// File uploads
const uploadResult = await httpClient.post('/api/upload', formData, {
  timeout: 120000, // 2 minutes
});
```

### 2. Handle Errors Gracefully

```typescript
async function fetchUserData(userId: string) {
  try {
    return await httpClient.get(`/api/users/${userId}`, { timeout: 5000 });
  } catch (error) {
    if (error instanceof HttpTimeoutError) {
      throw new Error('User data request timed out. Please try again.');
    } else if (error instanceof HttpNetworkError) {
      throw new Error('Network error. Please check your connection.');
    } else {
      throw new Error('Failed to fetch user data.');
    }
  }
}
```

### 3. Use Retry for Unreliable Endpoints

```typescript
// For endpoints that might be temporarily slow
const data = await httpClient.get('/api/external-service', {
  timeout: 10000,
  retryOnTimeout: true,
  retryAttempts: 2,
  retryDelay: 2000,
});
```

### 4. Batch Requests with Different Timeouts

```typescript
// Different timeouts for different types of requests
const [users, posts, comments] = await Promise.allSettled([
  httpClient.get('/api/users', { timeout: 5000 }),
  httpClient.get('/api/posts', { timeout: 10000 }),
  httpClient.get('/api/comments', { timeout: 3000 }),
]);
```

## Testing

The utility includes comprehensive unit tests. Run tests with:

```bash
npm test httpClient.test.ts
```

## Migration from Existing Code

If you're migrating from the existing API client:

```typescript
// Old way
import { api } from '@/lib/api/client';
const data = await api.get('/api/users');

// New way with timeout
import { httpClient } from '@/lib/utils/httpClient';
const data = await httpClient.get('/api/users', { timeout: 10000 });
```

## Browser Support

- Modern browsers with AbortController support
- Node.js 14+ (for server-side usage)
- Polyfills available for older browsers

## License

Part of the Augment-UI project.
