# JWT Refresh with Request Queue Solution

## Problem Statement

When a JWT token expires during application usage, any outgoing HTTP calls made before the new JWT is received fail because they are still using the old, expired token. This creates a race condition where:

1. User opens a URL tab
2. Unified token refresh logic checks JWT expiry
3. If JWT is expired, refresh process begins
4. **Problem**: Any HTTP calls made during refresh process fail with 401 errors

## Solution Overview

The solution implements a **Request Queue Pattern** that:

- **Queues pending requests** during token refresh operations
- **Coordinates multiple simultaneous requests** to wait for the same refresh operation
- **Retries all queued requests** with the new token once refresh completes
- **Handles failures gracefully** with proper error propagation

## Architecture Components

### 1. Request Queue Manager (`request-queue-manager.ts`)

**Purpose**: Manages a queue of pending HTTP requests during token refresh operations.

**Key Features**:
- Queue management with size limits (max 50 requests)
- Automatic cleanup of stale requests (30-second TTL)
- Parallel processing of queued requests with concurrency control
- Error handling and propagation

**Core Methods**:
```typescript
// Add request to queue
addRequest(config: AxiosRequestConfig): Promise<AxiosResponse>

// Process all queued requests with new token
processQueuedRequests(newToken: string): Promise<void>

// Reject all queued requests with error
rejectAllRequests(error: any): void

// Get queue status
getQueueStatus(): { size: number; oldestRequestAge: number; isActive: boolean }
```

### 2. Enhanced Unified Token Refresh Manager

**Purpose**: Coordinates token refresh operations with request queuing.

**Key Enhancements**:
- Integrates with request queue manager
- Processes queued requests after successful token refresh
- Rejects queued requests on refresh failure
- Provides comprehensive status information

**Enhanced Methods**:
```typescript
// Enhanced refresh status including queue information
getRefreshStatus(): {
  isRefreshing: boolean;
  hasActivePromise: boolean;
  isTimerActive: boolean;
  queueStatus: { size: number; oldestRequestAge: number; isActive: boolean };
}

// Force stop with queue cleanup
forceStop(): void
```

### 3. Enhanced HTTP Client (`enhanced-client.ts`)

**Purpose**: Provides advanced HTTP client with integrated request queuing and retry logic.

**Key Features**:
- Automatic token refresh with request queuing
- Intelligent retry logic with exponential backoff
- Request caching for GET requests
- Rate limiting support
- Comprehensive error handling

**Usage**:
```typescript
import { enhancedApi } from '@/lib/api/enhanced-client';

// Basic usage - automatically handles token refresh and queuing
const data = await enhancedApi.get('/api/users');

// Advanced usage with custom options
const data = await enhancedApi.get('/api/users', undefined, {
  maxRetries: 5,
  retryDelay: 2000,
  skipTokenRefresh: false,
  rateLimit: true,
});
```

## How It Works

### 1. Normal Request Flow
```
Request → Add Auth Token → Send Request → Success Response
```

### 2. Token Expired Flow
```
Request → Add Auth Token → Send Request → 401 Error
    ↓
Check if refresh in progress
    ↓
If YES: Queue Request → Wait for Refresh → Retry with New Token
If NO: Start Refresh → Queue Request → Process Queue → Retry with New Token
```

### 3. Multiple Simultaneous Requests During Refresh
```
Request 1 → 401 → Queue Request 1
Request 2 → 401 → Queue Request 2  
Request 3 → 401 → Queue Request 3
    ↓
Token Refresh Completes
    ↓
Process All Queued Requests with New Token
    ↓
All Requests Complete Successfully
```

## Implementation Details

### Request Queue Management

```typescript
class RequestQueueManager {
  private requestQueue: Array<{
    config: AxiosRequestConfig;
    resolve: (value: AxiosResponse) => void;
    reject: (error: any) => void;
    timestamp: number;
  }> = [];
  
  // Queue size limit to prevent memory issues
  private readonly MAX_QUEUE_SIZE = 50;
  
  // Automatic cleanup of stale requests
  private readonly MAX_QUEUE_AGE_MS = 30000;
}
```

### Token Refresh Integration

```typescript
// In unified-token-refresh-manager.ts
async refreshTokenForRequest(config: AxiosRequestConfig): Promise<any> {
  if (this.isRefreshing && this.refreshPromise) {
    // Queue the request instead of waiting
    return await requestQueueManager.addRequest(config);
  }
  
  // Start new refresh operation
  return this.performTokenRefresh('request', config);
}
```

### Request Processing After Refresh

```typescript
// After successful token refresh
if (refreshResponse && refreshResponse.accessToken) {
  // Update auth store
  await authStore.setAuth({...});
  
  // Process all queued requests with new token
  await requestQueueManager.processQueuedRequests(refreshResponse.accessToken);
}
```

## Benefits

### 1. **No Lost Requests**
- All HTTP calls made during token refresh are queued and retried
- No 401 errors due to race conditions

### 2. **Efficient Resource Usage**
- Multiple simultaneous requests share the same token refresh operation
- Prevents multiple concurrent refresh attempts

### 3. **Automatic Error Handling**
- Failed refresh operations properly reject all queued requests
- Comprehensive error propagation

### 4. **Performance Optimizations**
- Request caching for GET requests
- Parallel processing of queued requests with concurrency control
- Automatic cleanup of stale requests

### 5. **Developer Experience**
- Transparent operation - no changes needed to existing API calls
- Comprehensive status monitoring
- Flexible configuration options

## Usage Examples

### Basic Usage
```typescript
import { enhancedApi } from '@/lib/api/enhanced-client';

// These calls automatically handle token refresh and queuing
const users = await enhancedApi.get('/api/users');
const projects = await enhancedApi.get('/api/projects');
```

### Advanced Usage
```typescript
// Custom retry settings
const data = await enhancedApi.get('/api/data', undefined, {
  maxRetries: 5,
  retryDelay: 2000,
});

// Skip token refresh for public endpoints
const publicData = await enhancedApi.get('/api/public', undefined, {
  skipTokenRefresh: true,
});
```

### Monitoring
```typescript
import { unifiedTokenRefreshManager } from '@/lib/services/unified-token-refresh-manager';

const status = unifiedTokenRefreshManager.getRefreshStatus();
console.log('Queue size:', status.queueStatus.size);
console.log('Is refreshing:', status.isRefreshing);
```

## Migration Guide

### From Existing API Client

**Before**:
```typescript
import { apiClient } from '@/lib/api/client';

const data = await apiClient.get('/api/users');
```

**After**:
```typescript
import { enhancedApi } from '@/lib/api/enhanced-client';

const data = await enhancedApi.get('/api/users');
```

### Configuration Options

```typescript
interface RequestOptions {
  rateLimit?: boolean;           // Enable/disable rate limiting
  rateLimiter?: RateLimiter;     // Custom rate limiter
  skipTokenRefresh?: boolean;    // Skip token refresh for this request
  maxRetries?: number;           // Maximum retry attempts (default: 3)
  retryDelay?: number;           // Base retry delay in ms (default: 1000)
}
```

## Error Handling

### Common Error Scenarios

1. **Token Refresh Failure**
   - All queued requests are rejected with the refresh error
   - User is redirected to login page

2. **Queue Overflow**
   - New requests are rejected if queue is full (50 requests)
   - Error message: "Request queue is full. Too many pending requests."

3. **Stale Requests**
   - Requests older than 30 seconds are automatically cleaned up
   - Error message: "Request timed out while waiting for token refresh"

### Error Handling Best Practices

```typescript
try {
  const data = await enhancedApi.get('/api/data');
  return data;
} catch (error) {
  if (error.response?.status === 401) {
    // Handle authentication failure
    console.log('Authentication failed');
  } else if (error.message?.includes('Request queue is full')) {
    // Handle queue overflow
    console.log('Too many requests - retry later');
  } else {
    // Handle other errors
    console.log('Request failed:', error.message);
  }
  throw error;
}
```

## Testing

### Unit Tests
- Test request queue management
- Test token refresh coordination
- Test error handling scenarios

### Integration Tests
- Test multiple simultaneous requests during token refresh
- Test queue overflow scenarios
- Test stale request cleanup

### Manual Testing
```typescript
// Test the queue system
import { testQueueSystem } from '@/examples/jwt-refresh-example';

await testQueueSystem();
```

## Performance Considerations

### Memory Usage
- Queue size limited to 50 requests
- Automatic cleanup of stale requests
- Request cache with 5-second TTL

### Network Efficiency
- Parallel processing of queued requests (max 5 concurrent)
- Request deduplication for GET requests
- Exponential backoff for retries

### CPU Usage
- Minimal overhead for request queuing
- Efficient cleanup timers
- Optimized retry logic

## Security Considerations

### Token Security
- Refresh tokens stored in httpOnly cookies
- Access tokens not persisted in localStorage
- Automatic cleanup on logout

### Request Security
- All requests include proper authentication headers
- Tenant isolation maintained
- Correlation IDs for request tracking

## Monitoring and Debugging

### Status Monitoring
```typescript
const status = unifiedTokenRefreshManager.getRefreshStatus();
console.log('Refresh Status:', {
  isRefreshing: status.isRefreshing,
  queueSize: status.queueStatus.size,
  oldestRequestAge: status.queueStatus.oldestRequestAge,
});
```

### Debug Logging
- Comprehensive console logging for all operations
- Request/response correlation IDs
- Queue status updates

### Performance Metrics
- Request queue size monitoring
- Token refresh frequency tracking
- Error rate monitoring

## Conclusion

This solution provides a robust, efficient, and transparent way to handle JWT token refresh operations while ensuring no HTTP requests are lost due to race conditions. The request queue pattern ensures that all requests made during token refresh are properly queued and retried with the new token, providing a seamless user experience.

The implementation is backward-compatible, performant, and includes comprehensive error handling and monitoring capabilities. It can be easily integrated into existing applications with minimal code changes.
