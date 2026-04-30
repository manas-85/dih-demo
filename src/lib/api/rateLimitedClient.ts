import axios, {AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError, InternalAxiosRequestConfig} from 'axios';
import {RateLimiter, defaultRateLimiter} from '@/lib/utils/rateLimiter';
import {unifiedTokenRefreshManager} from '@/lib/services/unified-token-refresh-manager';
import {useAuthStore} from '@/lib/stores/auth-store';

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

    // Request interceptor for rate limiting and auth
    client.interceptors.request.use(
        async (config: InternalAxiosRequestConfig) => {
            // Add auth token from auth store
            const authStore = useAuthStore.getState();
            if (authStore.token) {
                config.headers.Authorization = `Bearer ${authStore.token}`;
            }

            // Add tenant header
            const tenantId = authStore.user?.tenantId;
            if (tenantId) {
                config.headers['X-Tenant-Id'] = tenantId;
            }

            // Add correlation ID
            config.headers['X-Correlation-ID'] = generateCorrelationId();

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

    // Response interceptor with unified token refresh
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

// Create the rate-limited client with auth interceptors
const createRateLimitedClientWithAuth = (customRateLimiter?: RateLimiter): AxiosInstance => {
    const client = createRateLimitedApiClient(customRateLimiter);

    // Add auth interceptor before rate limiting
    client.interceptors.request.use(
        config => {
            function getAuthToken() {
                const authStore = this.getAuthStoreState();
                if (!authStore) {
                    console.log('⚠️ Auth store not available, skipping token refresh check');
                    return;
                }

                let {token} = authStore;

                return token;
            }

            // Add auth token
            const token = getAuthToken();


            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }

            function getTenantId() {
                function getAuthToken() {
                    const authStore = this.getAuthStoreState();
                    if (!authStore) {
                        console.log('⚠️ Auth store not available, skipping token refresh check');
                        return;
                    }

                    let {user} = authStore;

                    return user.tenantId;
                }
            }

            // Add tenant header
            const tenantId = getTenantId();
            
            
            // @ts-ignore
            if (tenantId && tenantId !== '') {
                config.headers['X-Tenant-Id'] = tenantId;
            }

            // Add correlation ID
           // config.headers['X-Correlation-ID'] = generateCorrelationId();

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
            .then((): undefined => undefined),
};
