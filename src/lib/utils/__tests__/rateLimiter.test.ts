import { RateLimiter, createRateLimiter } from '../rateLimiter';

// Mock axios for testing
jest.mock('axios', () => ({
  default: {
    request: jest.fn(),
  },
}));

describe('RateLimiter', () => {
  let rateLimiter: RateLimiter;

  beforeEach(() => {
    rateLimiter = new RateLimiter({
      maxRequests: 3,
      windowMs: 1000, // 1 second
      queueMaxSize: 5,
    });
  });

  afterEach(() => {
    rateLimiter.clearQueue();
  });

  describe('Token Bucket Algorithm', () => {
    it('should allow requests when tokens are available', async () => {
      const mockResponse = { data: 'success' };
      const axios = require('axios').default;
      axios.request.mockResolvedValue(mockResponse);

      const config = { url: '/test', method: 'GET' };
      const result = await rateLimiter.executeRequestWithRateLimit(config);

      expect(result).toEqual(mockResponse);
      expect(axios.request).toHaveBeenCalledWith(config);
    });

    it('should queue requests when no tokens are available', async () => {
      const mockResponse = { data: 'success' };
      const axios = require('axios').default;
      axios.request.mockResolvedValue(mockResponse);

      // Exhaust all tokens
      const configs = Array(3)
        .fill(null)
        .map((_, i) => ({
          url: `/test${i}`,
          method: 'GET',
        }));

      // Execute first 3 requests immediately
      const promises = configs.map(config =>
        rateLimiter.executeRequestWithRateLimit(config)
      );

      // 4th request should be queued
      const queuedPromise = rateLimiter.executeRequestWithRateLimit({
        url: '/test3',
        method: 'GET',
      });

      // Check queue status
      const status = rateLimiter.getQueueStatus();
      expect(status.queueLength).toBe(1);
      expect(status.tokensAvailable).toBe(0);

      // Wait for all requests to complete
      await Promise.all([...promises, queuedPromise]);

      expect(axios.request).toHaveBeenCalledTimes(4);
    });

    it('should refill tokens over time', async () => {
      const mockResponse = { data: 'success' };
      const axios = require('axios').default;
      axios.request.mockResolvedValue(mockResponse);

      // Exhaust all tokens
      const configs = Array(3)
        .fill(null)
        .map((_, i) => ({
          url: `/test${i}`,
          method: 'GET',
        }));

      await Promise.all(
        configs.map(config => rateLimiter.executeRequestWithRateLimit(config))
      );

      // Wait for token refill (1 second)
      await new Promise(resolve => setTimeout(resolve, 1100));

      // Should be able to make another request
      const result = await rateLimiter.executeRequestWithRateLimit({
        url: '/test4',
        method: 'GET',
      });

      expect(result).toEqual(mockResponse);
      expect(axios.request).toHaveBeenCalledTimes(4);
    });
  });

  describe('Queue Management', () => {
    it('should reject requests when queue is full', async () => {
      // Fill the queue beyond capacity
      const promises = Array(6)
        .fill(null)
        .map((_, i) =>
          rateLimiter.executeRequestWithRateLimit({
            url: `/test${i}`,
            method: 'GET',
          })
        );

      // The 6th request should be rejected
      await expect(promises[5]).rejects.toThrow('Rate limit queue is full');
    });

    it('should clear queue correctly', () => {
      // Add some requests to queue
      const configs = Array(3)
        .fill(null)
        .map((_, i) => ({
          url: `/test${i}`,
          method: 'GET',
        }));

      configs.forEach(config => {
        rateLimiter.executeRequestWithRateLimit(config).catch(() => {
          // Ignore errors for this test
        });
      });

      // Clear the queue
      rateLimiter.clearQueue();

      const status = rateLimiter.getQueueStatus();
      expect(status.queueLength).toBe(0);
    });
  });

  describe('Configuration', () => {
    it('should update configuration correctly', () => {
      rateLimiter.updateConfig({
        maxRequests: 10,
        windowMs: 5000,
      });

      const status = rateLimiter.getQueueStatus();
      expect(status.maxTokens).toBe(10);
    });

    it('should create rate limiter with custom config', () => {
      const customLimiter = createRateLimiter({
        maxRequests: 5,
        windowMs: 2000,
        queueMaxSize: 10,
      });

      const status = customLimiter.getQueueStatus();
      expect(status.maxTokens).toBe(5);
    });
  });

  describe('Status Monitoring', () => {
    it('should provide accurate queue status', async () => {
      const mockResponse = { data: 'success' };
      const axios = require('axios').default;
      axios.request.mockResolvedValue(mockResponse);

      // Initial status
      let status = rateLimiter.getQueueStatus();
      expect(status.queueLength).toBe(0);
      expect(status.tokensAvailable).toBe(3);
      expect(status.isProcessing).toBe(false);

      // Make a request
      await rateLimiter.executeRequestWithRateLimit({
        url: '/test',
        method: 'GET',
      });

      // Status after request
      status = rateLimiter.getQueueStatus();
      expect(status.tokensAvailable).toBe(2);
    });
  });
});
