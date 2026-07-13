import axios, {
  AxiosInstance,
  AxiosResponse,
  AxiosError,
  AxiosRequestConfig,
} from 'axios';
import { RateLimiter, defaultRateLimiter } from '@/lib/utils/rateLimiter';
import { unifiedTokenRefreshManager } from '@/lib/services/unified-token-refresh-manager';
import { useAuthStore } from '@/lib/stores/auth-store';

declare module 'axios' {
  interface AxiosRequestConfig {
    rateLimit?: boolean;
    rateLimiter?: RateLimiter;
    skipTokenRefresh?: boolean;
    maxRetries?: number;
    retryDelay?: number;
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

export interface ApiClientOptions {
  rateLimiter?: RateLimiter;
}

interface RequestOptions {
  rateLimit?: boolean;
  rateLimiter?: RateLimiter;
  skipTokenRefresh?: boolean;
  maxRetries?: number;
  retryDelay?: number;
}

class ApiClientImpl {
  private client: AxiosInstance;
  private requestCache = new Map<string, Promise<AxiosResponse>>();
  private readonly CACHE_TTL_MS = 5000;

  constructor(options?: ApiClientOptions) {
    this.client = axios.create({
      baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
      timeout: parseInt(process.env.API_TIMEOUT || '30000', 10),
      headers: {
        'Content-Type': 'application/json',
      },
    });
    this.setupInterceptors(options?.rateLimiter);
  }

  private setupInterceptors(customRateLimiter?: RateLimiter): void {
    this.client.interceptors.request.use(
      async (config) => {
        if (!config.method) {
          config.method = 'GET';
        }

        // File uploads send a FormData body. The axios instance defaults
        // Content-Type to application/json (see constructor); for a FormData
        // body that default strips the multipart boundary and the API rejects
        // the upload with HTTP 415. Clearing it lets axios/the browser set
        // `multipart/form-data; boundary=…` automatically — so call sites can
        // just post FormData without managing the content-type themselves.
        if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
          config.headers.delete('Content-Type');
        }

        const authStore = useAuthStore.getState();
        if (authStore.token && !config.skipTokenRefresh) {
          config.headers.Authorization = `Bearer ${authStore.token}`;
        }

        const tenantId = getTenantId();
        if (tenantId) {
          config.headers['X-Tenant-Id'] = tenantId;
        }

        config.headers['X-Correlation-ID'] = generateCorrelationId();

        if (config.rateLimit !== false) {
          const rateLimiter =
            config.rateLimiter || customRateLimiter || defaultRateLimiter;
          try {
            await rateLimiter.checkRateLimit(config);
          } catch (error) {
            return Promise.reject(error);
          }
        }

        return config;
      },
      (error) => Promise.reject(error)
    );

    this.client.interceptors.response.use(
      (response: AxiosResponse) => response,
      async (error: AxiosError) => {
        const config = error.config as AxiosRequestConfig | undefined;

        if (error.response?.status === 401 && config && !config.skipTokenRefresh) {
          const hadAuthHeader = config.headers?.Authorization || config.headers?.authorization;
          if (!hadAuthHeader) {
            return Promise.reject(error);
          }
          try {
            return await unifiedTokenRefreshManager.refreshTokenForRequest(config);
          } catch (refreshError) {
            return Promise.reject(refreshError);
          }
        }

        if (config && this.shouldRetry(error, config)) {
          return this.retryRequest(config, error);
        }

        return Promise.reject(error);
      }
    );
  }

  private shouldRetry(error: AxiosError, config: AxiosRequestConfig): boolean {
    if (config.maxRetries === 0) return false;

    const method = config.method?.toUpperCase();
    if (method && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      return false;
    }

    const status = error.response?.status;
    return (
      !status ||
      status >= 500 ||
      error.code === 'NETWORK_ERROR' ||
      error.code === 'TIMEOUT'
    );
  }

  private async retryRequest(
    config: AxiosRequestConfig,
    originalError: AxiosError
  ): Promise<AxiosResponse> {
    const maxRetries = config.maxRetries ?? 3;
    const retryDelay = config.retryDelay ?? 1000;
    const retryCount = ((config as AxiosRequestConfig & { __retryCount?: number }).__retryCount) || 0;

    if (retryCount >= maxRetries) {
      return Promise.reject(originalError);
    }

    const delay = retryDelay * Math.pow(2, retryCount);
    await new Promise((resolve) => setTimeout(resolve, delay));
    (config as AxiosRequestConfig & { __retryCount?: number }).__retryCount = retryCount + 1;

    return this.client.request(config);
  }

  get instance(): AxiosInstance {
    return this.client;
  }

  async request<T = any>(config: AxiosRequestConfig): Promise<T> {
    const cacheKey = this.getCacheKey(config);

    if (config.method?.toUpperCase() === 'GET' && cacheKey) {
      const cached = this.requestCache.get(cacheKey);
      if (cached) {
        return cached.then((response) => response.data);
      }
    }

    const requestPromise = this.client.request(config);

    if (config.method?.toUpperCase() === 'GET' && cacheKey) {
      this.requestCache.set(cacheKey, requestPromise);
      setTimeout(() => this.requestCache.delete(cacheKey), this.CACHE_TTL_MS);
    }

    return requestPromise.then((response) => response.data);
  }

  private getCacheKey(config: AxiosRequestConfig): string | null {
    if (config.method?.toUpperCase() !== 'GET') return null;
    const url = config.url || '';
    const params = config.params ? JSON.stringify(config.params) : '';
    return `${url}:${params}`;
  }

  getStatus() {
    return {
      ...unifiedTokenRefreshManager.getRefreshStatus(),
      cacheSize: this.requestCache.size,
    };
  }

  clearCache(): void {
    this.requestCache.clear();
  }
}

const getTenantId = (): string | null => {
  if (typeof window === 'undefined') return null;
  return useAuthStore.getState().user?.tenantId ?? null;
};

const generateCorrelationId = (): string => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

// Singleton
const defaultApiClientImpl = new ApiClientImpl();

// Install demo interceptor when in demo mode (no-ops if DEMO_MODE is false)
import { installDemoInterceptor } from '@/lib/demo/mock-interceptor';
installDemoInterceptor(defaultApiClientImpl.instance);

export const apiClient = defaultApiClientImpl.instance;

export const apiClientInstance = defaultApiClientImpl;

export const api = {
  get: <T>(
    url: string,
    params?: Record<string, unknown>,
    options?: RequestOptions
  ): Promise<T> =>
    apiClient
      .get<ApiResponse<T>>(url, { params, ...options })
      .then((res) => res.data.data),

  post: <T>(
    url: string,
    data?: unknown,
    options?: RequestOptions
  ): Promise<T> =>
    apiClient
      .post<ApiResponse<T>>(url, data, options)
      .then((res) => res.data.data),

  put: <T>(
    url: string,
    data?: unknown,
    options?: RequestOptions
  ): Promise<T> =>
    apiClient
      .put<ApiResponse<T>>(url, data, options)
      .then((res) => res.data.data),

  patch: <T>(
    url: string,
    data?: unknown,
    options?: RequestOptions
  ): Promise<T> =>
    apiClient
      .patch<ApiResponse<T>>(url, data, options)
      .then((res) => res.data.data),

  delete: (url: string, options?: RequestOptions): Promise<void> =>
    apiClient.delete(url, options).then((): undefined => undefined),
};

export const createApiClient = (options?: ApiClientOptions) =>
  new ApiClientImpl(options);
