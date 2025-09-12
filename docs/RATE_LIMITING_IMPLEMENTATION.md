# API Rate Limiting Implementation

This document describes the implementation of API rate limiting for Axios HTTP
requests in the Next.js project.

## Overview

The rate limiting system uses a **token bucket algorithm** with request queuing
to enforce limits on API calls. It provides:

- **Default rate limiting**: 100 requests per 60 seconds
- **Bypass capability**: Skip rate limiting for critical requests
- **Custom rate limiters**: Different limits for different use cases
- **Request queuing**: Queue requests when limits are exceeded instead of
  rejecting them
- **Seamless integration**: Works with existing Axios interceptors

## Architecture

### Core Components

1. **RateLimiter Class** (`src/lib/utils/rateLimiter.ts`)
   - Implements token bucket algorithm
   - Manages request queue
   - Handles token refilling over time

2. **Enhanced API Client** (`src/lib/api/client.ts`)
   - Extended with rate limiting interceptors
   - Maintains backward compatibility
   - Supports per-request rate limiting options

3. **Rate-Limited Client** (`src/lib/api/rateLimitedClient.ts`)
   - Alternative client with built-in rate limiting
   - Can be used alongside or instead of the main client

## Usage Examples

### Basic Usage (Default Rate Limiting)

```typescript
import { api } from '@/lib/api/client';

// This request will be rate limited (100 req/60s)
const userData = await api.get('/api/users/profile');
```

### Bypassing Rate Limiting

```typescript
// Critical request that bypasses rate limiting
const healthCheck = await api.get('/api/health', undefined, {
  rateLimit: false,
});
```

### Custom Rate Limiter

```typescript
import { createRateLimiter } from '@/lib/utils/rateLimiter';

// Create a custom rate limiter
const searchLimiter = createRateLimiter({
  maxRequests: 10,
  windowMs: 2000, // 2 seconds
  queueMaxSize: 50,
});

// Use the custom limiter
const searchResults = await api.get('/api/search', undefined, {
  rateLimiter: searchLimiter,
});
```

### Direct Axios Usage

```typescript
import { apiClient } from '@/lib/api/client';

// Using the client directly with rate limiting options
const response = await apiClient.get('/api/data', {
  rateLimit: true, // or false to bypass
  rateLimiter: customLimiter, // optional custom limiter
});
```

## Configuration Options

### RateLimiter Configuration

```typescript
interface RateLimitConfig {
  maxRequests: number; // Maximum requests allowed
  windowMs: number; // Time window in milliseconds
  queueMaxSize?: number; // Maximum queue size (default: 100)
}
```

### Request Options

```typescript
interface RequestOptions {
  rateLimit?: boolean; // Enable/disable rate limiting (default: true)
  rateLimiter?: RateLimiter; // Custom rate limiter instance
}
```

## Token Bucket Algorithm

The rate limiter uses a token bucket algorithm:

1. **Bucket Capacity**: Set by `maxRequests`
2. **Refill Rate**: Tokens are refilled based on elapsed time
3. **Token Consumption**: Each request consumes one token
4. **Queue Management**: Requests are queued when no tokens are available

### Token Refill Formula

```
tokensToAdd = (timePassed / windowMs) * maxRequests
newTokens = min(maxRequests, currentTokens + tokensToAdd)
```

## Request Flow

1. **Request Interception**: Axios interceptor catches all requests
2. **Rate Limit Check**: Determines if request should be rate limited
3. **Token Check**: Checks if tokens are available
4. **Execution or Queuing**:
   - If tokens available: Execute immediately
   - If no tokens: Add to queue
5. **Queue Processing**: Process queued requests as tokens become available

## Error Handling

### Queue Full Error

When the queue reaches maximum capacity:

```typescript
throw new Error('Rate limit queue is full. Please try again later.');
```

### Request Failures

Failed requests are properly handled and don't consume tokens unnecessarily.

## Monitoring and Debugging

### Queue Status

```typescript
const status = rateLimiter.getQueueStatus();
console.log({
  queueLength: status.queueLength,
  tokensAvailable: status.tokensAvailable,
  maxTokens: status.maxTokens,
  isProcessing: status.isProcessing,
});
```

### Queue Management

```typescript
// Clear the queue (useful for cleanup)
rateLimiter.clearQueue();

// Update configuration
rateLimiter.updateConfig({
  maxRequests: 50,
  windowMs: 30000,
});
```

## Best Practices

### 1. Use Appropriate Limits

- **High-frequency operations**: 10-20 requests per second
- **Regular API calls**: 100 requests per minute
- **Expensive operations**: 5-10 requests per minute

### 2. Bypass for Critical Requests

```typescript
// Health checks, authentication, critical data
const criticalData = await api.get('/api/critical', undefined, {
  rateLimit: false,
});
```

### 3. Monitor Queue Status

```typescript
// In production, monitor queue length
const status = rateLimiter.getQueueStatus();
if (status.queueLength > 50) {
  // Alert or take action
}
```

### 4. Handle Errors Gracefully

```typescript
try {
  const data = await api.get('/api/data');
} catch (error) {
  if (error.message.includes('queue is full')) {
    // Retry after delay or show user message
  }
}
```

## Testing

### Unit Tests

Run the rate limiter tests:

```bash
npm test -- --testPathPattern=rateLimiter.test.ts
```

### Demo Component

Use the demo component to test rate limiting in the browser:

```typescript
import { RateLimitingDemo } from '@/components/examples/RateLimitingDemo';
```

## Performance Considerations

1. **Memory Usage**: Queued requests are stored in memory
2. **CPU Usage**: Token refill calculations are lightweight
3. **Network Impact**: No additional network requests for rate limiting
4. **Scalability**: Each client instance has its own rate limiter

## Migration Guide

### From Existing API Client

No changes required for existing code. Rate limiting is enabled by default and
can be disabled per request:

```typescript
// Before (still works)
const data = await api.get('/api/data');

// After (with bypass option)
const data = await api.get('/api/data', undefined, {
  rateLimit: false, // if needed
});
```

### Adding Rate Limiting to New Code

```typescript
// Use the enhanced API methods
const data = await api.get('/api/data');

// Or use the client directly
const response = await apiClient.get('/api/data', {
  rateLimit: true,
});
```

## Troubleshooting

### Common Issues

1. **Requests are being queued too much**
   - Increase `maxRequests` or decrease `windowMs`
   - Check if requests are failing and consuming tokens

2. **Queue is filling up**
   - Increase `queueMaxSize`
   - Check for request failures
   - Consider bypassing rate limiting for some requests

3. **Rate limiting not working**
   - Ensure `rateLimit` is not set to `false`
   - Check that the rate limiter is properly configured
   - Verify interceptors are set up correctly

### Debug Mode

Enable detailed logging by checking the browser console or adding custom logging
to the rate limiter.

## Future Enhancements

1. **Distributed Rate Limiting**: Share rate limits across multiple client
   instances
2. **Adaptive Rate Limiting**: Adjust limits based on server response times
3. **Priority Queuing**: Different priority levels for queued requests
4. **Metrics Collection**: Detailed metrics for monitoring and optimization
