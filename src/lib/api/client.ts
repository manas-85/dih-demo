import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';
import { RateLimiter, defaultRateLimiter } from '@/lib/utils/rateLimiter';
import { unifiedTokenRefreshManager } from '@/lib/services/unified-token-refresh-manager';
import { useAuthStore } from '@/lib/stores/auth-store';

// Extend AxiosRequestConfig to include rate limiting options
declare module 'axios' {
  interface AxiosRequestConfig {
    rateLimit?: boolean;
    rateLimiter?: RateLimiter;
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

// Create API client
const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
    timeout: parseInt(process.env.API_TIMEOUT || '30000', 10),
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Request interceptor
  client.interceptors.request.use(
    async config => {
      // Ensure method is defined
      if (!config.method) {
        config.method = 'GET';
      }

      // Add auth token from auth store
      const authStore = useAuthStore.getState();
      if (authStore.token) {
        config.headers.Authorization = `Bearer ${authStore.token}`;
      }

      // Add tenant header
      const tenantId = getTenantId();
      if (tenantId) {
        config.headers['X-Tenant-Id'] = tenantId;
      }

      // Add correlation ID
      config.headers['X-Correlation-ID'] = generateCorrelationId();

      // Handle rate limiting - apply rate limiting check but don't interfere with axios flow
      const shouldRateLimit = config.rateLimit !== false;

      if (shouldRateLimit) {
        // Use custom rate limiter if provided, otherwise use default
        const rateLimiter = config.rateLimiter || defaultRateLimiter;

        try {
          // Check if request should be rate limited (don't execute here, just check)
          await rateLimiter.checkRateLimit(config);
        } catch (error) {
          // If rate limiting fails, reject the request
          return Promise.reject(error);
        }
      }

      return config;
    },
    error => Promise.reject(error)
  );

  // Response interceptor
  client.interceptors.response.use(
    (response: AxiosResponse) => response,
    async (error: AxiosError) => {
      if (error.response?.status === 401) {
        // Use the unified token refresh manager
        if (error.config) {
          return unifiedTokenRefreshManager.refreshTokenForRequest(error.config);
        }
      }
      return Promise.reject(error);
    }
  );

  return client;
};

// Helper functions
const getTenantId = (): string | null => {
  if (typeof window === 'undefined') return null;
  
  // Try to get tenant ID from auth store first
  const authStore = useAuthStore.getState();
  if (authStore.user?.tenantId) {
    return authStore.user.tenantId;
  }
  
  // Fallback to localStorage
  return localStorage.getItem('tenantId');
};

const generateCorrelationId = (): string => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback for older browsers
  return 'xxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};


// Export singleton instance
export const apiClient = createApiClient();

// Generic API methods with rate limiting support
export const api = {
  get: <T>(
    url: string,
    params?: Record<string, unknown>,
    options?: { rateLimit?: boolean; rateLimiter?: RateLimiter }
  ): Promise<T> =>
    apiClient
      .get<ApiResponse<T>>(url, {
        params,
        rateLimit: options?.rateLimit,
        rateLimiter: options?.rateLimiter,
      })
      .then(res => res.data.data),

  post: <T>(
    url: string,
    data?: unknown,
    options?: { rateLimit?: boolean; rateLimiter?: RateLimiter }
  ): Promise<T> =>
    apiClient
      .post<ApiResponse<T>>(url, data, {
        rateLimit: options?.rateLimit,
        rateLimiter: options?.rateLimiter,
      })
      .then(res => res.data.data),

  put: <T>(
    url: string,
    data?: unknown,
    options?: { rateLimit?: boolean; rateLimiter?: RateLimiter }
  ): Promise<T> =>
    apiClient
      .put<ApiResponse<T>>(url, data, {
        rateLimit: options?.rateLimit,
        rateLimiter: options?.rateLimiter,
      })
      .then(res => res.data.data),

  patch: <T>(
    url: string,
    data?: unknown,
    options?: { rateLimit?: boolean; rateLimiter?: RateLimiter }
  ): Promise<T> =>
    apiClient
      .patch<ApiResponse<T>>(url, data, {
        rateLimit: options?.rateLimit,
        rateLimiter: options?.rateLimiter,
      })
      .then(res => res.data.data),

  delete: (
    url: string,
    options?: { rateLimit?: boolean; rateLimiter?: RateLimiter }
  ): Promise<void> =>
    apiClient
      .delete(url, {
        rateLimit: options?.rateLimit,
        rateLimiter: options?.rateLimiter,
      })
      .then((): undefined => undefined),
};
