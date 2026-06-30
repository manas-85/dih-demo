export interface SafeFetchOptions extends RequestInit {
  skipAuth?: boolean;
  skipTenant?: boolean;
  skipCorrelationId?: boolean;
  skipRateLimit?: boolean;
  skipTokenRefresh?: boolean;
  maxRetries?: number;
  retryDelay?: number;
  timeout?: number;
}

const DEFAULT_MAX_RETRIES = 3;
const DEFAULT_RETRY_DELAY = 1000;
const DEFAULT_TIMEOUT = 30000;

type AuthStoreModule = typeof import('@/lib/stores/auth-store');

let authStoreModule: AuthStoreModule | undefined;

function getAuthStore() {
  if (!authStoreModule) {
    // Lazy require breaks safe-fetch <-> auth-store circular dependency at module init.
    authStoreModule = require('@/lib/stores/auth-store') as AuthStoreModule;
  }
  return authStoreModule.useAuthStore;
}

function getAuthToken(): string | null {
  try {
    return getAuthStore().getState().token ?? null;
  } catch {
    return null;
  }
}

function getTenantId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return getAuthStore().getState().user?.tenantId ?? null;
  } catch {
    return null;
  }
}

function generateCorrelationId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function resolveUrl(input: RequestInfo | URL): string {
  if (typeof input === 'string') return input;
  if (input instanceof URL) return input.href;
  return (input as Request).url;
}

function isRetryableMethod(method: string): boolean {
  return ['GET', 'HEAD', 'OPTIONS'].includes(method.toUpperCase());
}

function isRetryableStatus(status: number): boolean {
  return status >= 500 || status === 408 || status === 429;
}

function buildHeaders(
  callerHeaders: HeadersInit | undefined,
  options: { skipAuth: boolean; skipTenant: boolean; skipCorrelationId: boolean },
): Headers {
  const headers = new Headers(callerHeaders);

  if (!options.skipAuth) {
    const token = getAuthToken();
    if (token && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  if (!options.skipTenant) {
    const tenantId = getTenantId();
    if (tenantId && !headers.has('X-Tenant-Id')) {
      headers.set('X-Tenant-Id', tenantId);
    }
  }

  if (!options.skipCorrelationId && !headers.has('X-Correlation-ID')) {
    headers.set('X-Correlation-ID', generateCorrelationId());
  }

  return headers;
}

export async function safeFetch(
  input: RequestInfo | URL,
  init?: SafeFetchOptions,
): Promise<Response> {
  const {
    skipAuth = false,
    skipTenant = false,
    skipCorrelationId = false,
    skipRateLimit = false,
    skipTokenRefresh = false,
    maxRetries = DEFAULT_MAX_RETRIES,
    retryDelay = DEFAULT_RETRY_DELAY,
    timeout = DEFAULT_TIMEOUT,
    headers: callerHeaders,
    signal: callerSignal,
    ...restInit
  } = init ?? {};

  const method = restInit.method ?? 'GET';
  const url = resolveUrl(input);

  if (!skipRateLimit) {
    const { defaultRateLimiter } = await import('@/lib/utils/rateLimiter');
    await defaultRateLimiter.checkRateLimit({
      url,
      method,
    } as import('axios').AxiosRequestConfig);
  }

  const headers = buildHeaders(callerHeaders, { skipAuth, skipTenant, skipCorrelationId });

  const doFetch = (fetchHeaders: Headers, fetchSignal?: AbortSignal | null): Promise<Response> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(new DOMException('Request timed out', 'TimeoutError')), timeout);

    const combinedSignal = fetchSignal
      ? AbortSignal.any([fetchSignal, controller.signal])
      : controller.signal;

    return fetch(input, { ...restInit, headers: fetchHeaders, signal: combinedSignal }).finally(() =>
      clearTimeout(timeoutId),
    );
  };

  let response = await doFetch(headers, callerSignal);

  // 401 token refresh: refresh once then retry the request with the new token
  if (response.status === 401 && !skipAuth && !skipTokenRefresh) {
    try {
      const { unifiedTokenRefreshManager } = await import('@/lib/services/unified-token-refresh-manager');
      await unifiedTokenRefreshManager.manualRefresh();
      const refreshedHeaders = buildHeaders(callerHeaders, { skipAuth, skipTenant, skipCorrelationId });
      response = await doFetch(refreshedHeaders, callerSignal);
    } catch {
      return response;
    }
  }

  // Retry with exponential backoff for idempotent methods on transient errors
  if (isRetryableMethod(method) && isRetryableStatus(response.status)) {
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      const delay = retryDelay * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delay));

      const retryHeaders = buildHeaders(callerHeaders, { skipAuth, skipTenant, skipCorrelationId });
      response = await doFetch(retryHeaders, callerSignal);

      if (!isRetryableStatus(response.status)) break;
    }
  }

  return response;
}
