import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { RateLimiter, defaultRateLimiter } from '@/lib/utils/rateLimiter';

// API Response types (copied from client.ts to avoid circular dependency)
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

// Extend InternalAxiosRequestConfig to include rate limiting options
declare module 'axios' {
  interface InternalAxiosRequestConfig {
    rateLimit?: boolean;
    rateLimiter?: RateLimiter;
  }
}

// Create rate-limited API client
const createRateLimitedApiClient = (customRateLimiter?: RateLimiter): AxiosInstance => {
  const client = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
    timeout: parseInt(process.env.API_TIMEOUT || '30000', 10),
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Request interceptor for rate limiting
  client.interceptors.request.use(
    async (config: InternalAxiosRequestConfig) => {
      // Default rate limiting is enabled unless explicitly disabled
      const shouldRateLimit = config.rateLimit !== false;

      if (shouldRateLimit) {
        // Use custom rate limiter if provided, otherwise use default
        const rateLimiter = config.rateLimiter || customRateLimiter || defaultRateLimiter;

        try {
          // Check rate limit and wait if necessary
          await rateLimiter.checkRateLimit(config);
        } catch (error) {
          // If rate limiting fails, reject the request
          return Promise.reject(error);
        }
      }

      // Return the config to proceed with normal request
      return config;
    },
    error => Promise.reject(error)
  );

  // Response interceptor (same as original client)
  client.interceptors.response.use(
    (response: AxiosResponse) => response,
    async (error: AxiosError) => {
      if (error.response?.status === 401) {
        // Handle token refresh
        return handleTokenRefresh(error);
      }
      return Promise.reject(error);
    }
  );

  return client;
};

// Helper functions (same as original client)
const getAuthToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('authToken');
};

const getTenantId = (): string | null => {
  if (typeof window === 'undefined') return null;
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

const handleTokenRefresh = async (error: AxiosError) => {
  try {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await axios.post('/api/auth/refresh', {
      refreshToken,
    });

    const { token } = response.data.data;
    localStorage.setItem('authToken', token);

    // Retry the original request
    if (error.config) {
      error.config.headers.Authorization = `Bearer ${token}`;
      return axios.request(error.config);
    }
  } catch (refreshError) {
    // Redirect to login
    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');

    if (typeof window !== 'undefined') {
      window.location.href = '/auth/login';
    }
  }

  return Promise.reject(error);
};

// Create the rate-limited client with auth interceptors
const createRateLimitedClientWithAuth = (customRateLimiter?: RateLimiter): AxiosInstance => {
  const client = createRateLimitedApiClient(customRateLimiter);

  // Add auth interceptor before rate limiting
  client.interceptors.request.use(
    config => {
      // Add auth token
      const token = getAuthToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      // Add tenant header
      const tenantId = getTenantId();
      if (tenantId) {
        config.headers['X-Tenant-Id'] = tenantId;
      }

      // Add correlation ID
      config.headers['X-Correlation-ID'] = generateCorrelationId();

      return config;
    },
    error => Promise.reject(error)
  );

  return client;
};

// Export singleton instances
export const rateLimitedApiClient = createRateLimitedClientWithAuth();
export const createCustomRateLimitedClient = createRateLimitedClientWithAuth;

// Generic API methods with rate limiting support
export const rateLimitedApi = {
  get: <T>(
    url: string,
    params?: Record<string, unknown>,
    options?: { rateLimit?: boolean; rateLimiter?: RateLimiter }
  ): Promise<T> =>
    rateLimitedApiClient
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
    rateLimitedApiClient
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
    rateLimitedApiClient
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
    rateLimitedApiClient
      .patch<ApiResponse<T>>(url, data, {
        rateLimit: options?.rateLimit,
        rateLimiter: options?.rateLimiter,
      })
      .then(res => res.data.data),

  delete: (
    url: string,
    options?: { rateLimit?: boolean; rateLimiter?: RateLimiter }
  ): Promise<void> =>
    rateLimitedApiClient
      .delete(url, {
        rateLimit: options?.rateLimit,
        rateLimiter: options?.rateLimiter,
      })
      .then(() => undefined),
};

