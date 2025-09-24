import axios, { AxiosInstance, AxiosResponse, AxiosError, AxiosRequestConfig } from 'axios';
import { RateLimiter, defaultRateLimiter } from '@/lib/utils/rateLimiter';
import { unifiedTokenRefreshManager } from '@/lib/services/unified-token-refresh-manager';
import { requestQueueManager } from '@/lib/services/request-queue-manager';
import { useAuthStore } from '@/lib/stores/auth-store';

// Extend AxiosRequestConfig to include enhanced options
declare module 'axios' {
  interface AxiosRequestConfig {
    rateLimit?: boolean;
    rateLimiter?: RateLimiter;
    skipTokenRefresh?: boolean; // Skip token refresh for this request
    maxRetries?: number; // Maximum number of retries for this request
    retryDelay?: number; // Base delay for retries (ms)
  }
}

// API Response types
export interface ApiResponse<T> {
  data: T;
  meta?: {
    pagination?: PaginationMeta;
    timestamp: string;
  };
  errors?: ApiError[];
}

export interface ApiError {
  code: string;
  message: string;
  field?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/**
 * Enhanced API Client with Request Queue Integration
 * 
 * This client provides advanced features:
 * - Automatic token refresh with request queuing
 * - Intelligent retry logic with exponential backoff
 * - Rate limiting support
 * - Request deduplication
 * - Comprehensive error handling
 */
class EnhancedApiClient {
  private client: AxiosInstance;
  private requestCache = new Map<string, Promise<AxiosResponse>>();
  private readonly CACHE_TTL_MS = 5000; // 5 seconds cache TTL

  constructor() {
    this.client = this.createClient();
    this.setupInterceptors();
  }

  private createClient(): AxiosInstance {
    return axios.create({
      baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
      timeout: parseInt(process.env.API_TIMEOUT || '30000', 10),
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  private setupInterceptors(): void {
    // Request interceptor
    this.client.interceptors.request.use(
      async (config) => {
        // Ensure method is defined
        if (!config.method) {
          config.method = 'GET';
        }

        // Add auth token from auth store
        const authStore = useAuthStore.getState();
        if (authStore.token && !config.skipTokenRefresh) {
          config.headers.Authorization = `Bearer ${authStore.token}`;
        }

        // Add tenant header
        const tenantId = this.getTenantId();
        if (tenantId) {
          config.headers['X-Tenant-Id'] = tenantId;
        }

        // Add correlation ID
        //config.headers['X-Correlation-ID'] = this.generateCorrelationId();

        // Handle rate limiting
        const shouldRateLimit = config.rateLimit !== false;
        if (shouldRateLimit) {
          const rateLimiter = config.rateLimiter || defaultRateLimiter;
          try {
            await rateLimiter.checkRateLimit(config);
          } catch (error) {
            return Promise.reject(error);
          }
        }

        return config;
      },
      error => Promise.reject(error)
    );

    // Response interceptor with enhanced error handling
    this.client.interceptors.response.use(
      (response: AxiosResponse) => response,
      async (error: AxiosError) => {
        const config = error.config as AxiosRequestConfig;
        
        // Handle 401 errors with token refresh
        if (error.response?.status === 401 && !config.skipTokenRefresh) {
          try {
            return await unifiedTokenRefreshManager.refreshTokenForRequest(config);
          } catch (refreshError) {
            // If refresh fails, the error will be handled by the refresh manager
            return Promise.reject(refreshError);
          }
        }

        // Handle other retryable errors
        if (this.shouldRetry(error, config)) {
          return this.retryRequest(config, error);
        }

        return Promise.reject(error);
      }
    );
  }

  /**
   * Check if a request should be retried
   */
  private shouldRetry(error: AxiosError, config: AxiosRequestConfig): boolean {
    // Don't retry if explicitly disabled
    if (config.maxRetries === 0) {
      return false;
    }

    // Don't retry non-retryable methods
    if (config.method && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(config.method.toUpperCase())) {
      return false;
    }

    // Retry on network errors or 5xx status codes
    const status = error.response?.status;
    return !status || status >= 500 || error.code === 'NETWORK_ERROR' || error.code === 'TIMEOUT';
  }

  /**
   * Retry a request with exponential backoff
   */
  private async retryRequest(config: AxiosRequestConfig, originalError: AxiosError): Promise<AxiosResponse> {
    const maxRetries = config.maxRetries ?? 3;
    const retryDelay = config.retryDelay ?? 1000;
    
    // Get current retry count
    const retryCount = (config as any).__retryCount || 0;
    
    if (retryCount >= maxRetries) {
      return Promise.reject(originalError);
    }

    // Calculate delay with exponential backoff
    const delay = retryDelay * Math.pow(2, retryCount);
    
    console.log(`🔄 Retrying request (attempt ${retryCount + 1}/${maxRetries}) after ${delay}ms`);
    
    // Wait before retry
    await new Promise(resolve => setTimeout(resolve, delay));
    
    // Update retry count
    (config as any).__retryCount = retryCount + 1;
    
    // Retry the request
    return this.client.request(config);
  }

  /**
   * Make a request with caching support
   */
  async request<T = any>(config: AxiosRequestConfig): Promise<T> {
    // Generate cache key for GET requests
    const cacheKey = this.generateCacheKey(config);
    
    // Check cache for GET requests
    if (config.method?.toUpperCase() === 'GET' && cacheKey) {
      const cached = this.requestCache.get(cacheKey);
      if (cached) {
        console.log('📋 Using cached request');
        return cached.then(response => response.data);
      }
    }

    // Make the request
    const requestPromise = this.client.request(config);
    
    // Cache GET requests
    if (config.method?.toUpperCase() === 'GET' && cacheKey) {
      this.requestCache.set(cacheKey, requestPromise);
      
      // Remove from cache after TTL
      setTimeout(() => {
        this.requestCache.delete(cacheKey);
      }, this.CACHE_TTL_MS);
    }

    return requestPromise.then(response => response.data);
  }

  /**
   * Generate cache key for request
   */
  private generateCacheKey(config: AxiosRequestConfig): string | null {
    if (config.method?.toUpperCase() !== 'GET') {
      return null;
    }

    const url = config.url || '';
    const params = config.params ? JSON.stringify(config.params) : '';
    return `${url}:${params}`;
  }

  /**
   * Get tenant ID from auth store or localStorage
   */
  private getTenantId(): string | null {
    if (typeof window === 'undefined') return null;
    
    const authStore = useAuthStore.getState();
    if (authStore.user?.tenantId) {
      return authStore.user.tenantId;
    }
    
    return localStorage.getItem('tenantId');
  }

  /**
   * Generate correlation ID for request tracking
   */
  private generateCorrelationId(): string {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return 'xxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  /**
   * Get client status including queue information
   */
  getStatus() {
    return {
      ...unifiedTokenRefreshManager.getRefreshStatus(),
      cacheSize: this.requestCache.size,
    };
  }

  /**
   * Clear request cache
   */
  clearCache(): void {
    this.requestCache.clear();
    console.log('🧹 Request cache cleared');
  }
}

// Create singleton instance
const enhancedApiClient = new EnhancedApiClient();

// Export the client and convenience methods
export { enhancedApiClient };

// Convenience methods
export const enhancedApi = {
  get: <T>(
    url: string,
    params?: Record<string, unknown>,
    options?: { 
      rateLimit?: boolean; 
      rateLimiter?: RateLimiter;
      skipTokenRefresh?: boolean;
      maxRetries?: number;
      retryDelay?: number;
    }
  ): Promise<T> =>
    enhancedApiClient.request<T>({
      method: 'GET',
      url,
      params,
      ...options,
    }),

  post: <T>(
    url: string,
    data?: unknown,
    options?: { 
      rateLimit?: boolean; 
      rateLimiter?: RateLimiter;
      skipTokenRefresh?: boolean;
      maxRetries?: number;
      retryDelay?: number;
    }
  ): Promise<T> =>
    enhancedApiClient.request<T>({
      method: 'POST',
      url,
      data,
      ...options,
    }),

  put: <T>(
    url: string,
    data?: unknown,
    options?: { 
      rateLimit?: boolean; 
      rateLimiter?: RateLimiter;
      skipTokenRefresh?: boolean;
      maxRetries?: number;
      retryDelay?: number;
    }
  ): Promise<T> =>
    enhancedApiClient.request<T>({
      method: 'PUT',
      url,
      data,
      ...options,
    }),

  patch: <T>(
    url: string,
    data?: unknown,
    options?: { 
      rateLimit?: boolean; 
      rateLimiter?: RateLimiter;
      skipTokenRefresh?: boolean;
      maxRetries?: number;
      retryDelay?: number;
    }
  ): Promise<T> =>
    enhancedApiClient.request<T>({
      method: 'PATCH',
      url,
      data,
      ...options,
    }),

  delete: (
    url: string,
    options?: { 
      rateLimit?: boolean; 
      rateLimiter?: RateLimiter;
      skipTokenRefresh?: boolean;
      maxRetries?: number;
      retryDelay?: number;
    }
  ): Promise<void> =>
    enhancedApiClient.request<void>({
      method: 'DELETE',
      url,
      ...options,
    }),
};
