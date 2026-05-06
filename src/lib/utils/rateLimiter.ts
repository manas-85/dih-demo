import { AxiosRequestConfig, AxiosResponse } from 'axios';

export interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
  queueMaxSize?: number;
}

export interface QueuedRequest {
  config: AxiosRequestConfig;
  resolve: (value: AxiosResponse) => void;
  reject: (reason: unknown) => void;
  timestamp: number;
}

export class RateLimiter {
  private tokens: number;
  private lastRefill: number;
  private queue: QueuedRequest[] = [];
  private isProcessing: boolean = false;
  private config: RateLimitConfig;

  constructor(config: RateLimitConfig) {
    this.config = {
      queueMaxSize: 100,
      ...config,
    };
    this.tokens = config.maxRequests;
    this.lastRefill = Date.now();
  }

  /**
   * Check if a request can be made immediately
   */
  private canMakeRequest(): boolean {
    this.refillTokens();
    return this.tokens > 0;
  }

  /**
   * Refill tokens based on elapsed time
   */
  private refillTokens(): void {
    const now = Date.now();
    const timePassed = now - this.lastRefill;
    const tokensToAdd = Math.floor((timePassed / this.config.windowMs) * this.config.maxRequests);

    if (tokensToAdd > 0) {
      this.tokens = Math.min(this.config.maxRequests, this.tokens + tokensToAdd);
      this.lastRefill = now;
    }
  }

  /**
   * Consume a token
   */
  private consumeToken(): void {
    this.tokens = Math.max(0, this.tokens - 1);
  }

  /**
   * Calculate delay until next token is available
   */
  private getNextTokenDelay(): number {
    this.refillTokens();
    if (this.tokens > 0) return 0;

    const timeSinceLastRefill = Date.now() - this.lastRefill;
    const timeUntilNextToken = this.config.windowMs - timeSinceLastRefill;
    return Math.max(0, timeUntilNextToken);
  }

  /**
   * Process the request queue
   */
  private async processQueue(): Promise<void> {
    if (this.isProcessing || this.queue.length === 0) return;

    this.isProcessing = true;

    while (this.queue.length > 0) {
      const delay = this.getNextTokenDelay();

      if (delay > 0) {
        await new Promise(resolve => setTimeout(resolve, delay));
      }

      if (this.canMakeRequest()) {
        const request = this.queue.shift();
        if (request) {
          this.consumeToken();
          // Execute the request
          this.executeRequest(request);
        }
      } else {
        // If we still can't make a request, wait a bit more
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    this.isProcessing = false;
  }

  /**
   * Execute a queued request
   */
  private async executeRequest(request: QueuedRequest): Promise<void> {
    try {
      // Import axios dynamically to avoid circular dependencies
      const axios = (await import('axios')).default;
      const response = await axios.request(request.config);
      request.resolve(response);
    } catch (error) {
      request.reject(error);
    }
  }

  /**
   * Check if a request can be made without being rate limited
   * This is used by the axios interceptor to validate rate limits
   */
  public async checkRateLimit(config: AxiosRequestConfig): Promise<void> {
    // Check if queue is at max capacity
    if (this.queue.length >= (this.config.queueMaxSize || 100)) {
      throw new Error('Rate limit queue is full. Please try again later.');
    }

    // Check if we have tokens available
    if (!this.canMakeRequest()) {
      const delay = this.getNextTokenDelay();
      if (delay > 5000) {
        // If delay is more than 5 seconds, reject immediately
        throw new Error(
          `Rate limit exceeded. Please try again in ${Math.ceil(delay / 1000)} seconds.`
        );
      }
    }

    // If we get here, the request can proceed
    // Consume a token to reserve it for this request
    if (this.canMakeRequest()) {
      this.consumeToken();
    }
  }

  /**
   * Add a request to the queue or execute immediately
   */
  public async executeRequestWithRateLimit(config: AxiosRequestConfig): Promise<AxiosResponse> {
    return new Promise((resolve, reject) => {
      // Check if queue is at max capacity
      if (this.queue.length >= (this.config.queueMaxSize || 100)) {
        reject(new Error('Rate limit queue is full. Please try again later.'));
        return;
      }

      const request: QueuedRequest = {
        config,
        resolve,
        reject,
        timestamp: Date.now(),
      };

      // If we can make the request immediately, do so
      if (this.canMakeRequest()) {
        this.consumeToken();
        this.executeRequest(request);
      } else {
        // Add to queue
        this.queue.push(request);
        // Start processing queue if not already processing
        this.processQueue();
      }
    });
  }

  /**
   * Get current queue status
   */
  public getQueueStatus(): {
    queueLength: number;
    tokensAvailable: number;
    maxTokens: number;
    isProcessing: boolean;
  } {
    this.refillTokens();
    return {
      queueLength: this.queue.length,
      tokensAvailable: this.tokens,
      maxTokens: this.config.maxRequests,
      isProcessing: this.isProcessing,
    };
  }

  /**
   * Clear the queue (useful for cleanup)
   */
  public clearQueue(): void {
    this.queue.forEach(request => {
      request.reject(new Error('Rate limiter queue cleared'));
    });
    this.queue = [];
  }

  /**
   * Update rate limit configuration
   */
  public updateConfig(newConfig: Partial<RateLimitConfig>): void {
    this.config = { ...this.config, ...newConfig };
    // Reset tokens to new max if maxRequests changed
    if (newConfig.maxRequests) {
      this.tokens = Math.min(this.tokens, newConfig.maxRequests);
    }
  }
}

// Default rate limiter instance
export const defaultRateLimiter = new RateLimiter({
  maxRequests: 100,
  windowMs: 60 * 1000, // 60 seconds
  queueMaxSize: 100,
});

// Create a new rate limiter with custom config
export const createRateLimiter = (config: RateLimitConfig): RateLimiter => {
  return new RateLimiter(config);
};
