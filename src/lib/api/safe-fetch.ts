import { useAuthStore } from '@/lib/stores/auth-store';
import { defaultRateLimiter } from '@/lib/utils/rateLimiter';

export interface SafeFetchOptions extends RequestInit {
  skipAuth?: boolean;
  skipTenant?: boolean;
  skipCorrelationId?: boolean;
  skipRateLimit?: boolean;
}

function getAuthToken(): string | null {
  try {
    return useAuthStore.getState().token ?? null;
  } catch {
    return null;
  }
}

function getTenantId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return useAuthStore.getState().user?.tenantId ?? null;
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

export async function safeFetch(
  input: RequestInfo | URL,
  init?: SafeFetchOptions,
): Promise<Response> {
  const {
    skipAuth = false,
    skipTenant = false,
    skipCorrelationId = false,
    skipRateLimit = false,
    headers: callerHeaders,
    ...restInit
  } = init ?? {};

  const headers = new Headers(callerHeaders);

  if (!skipAuth) {
    const token = getAuthToken();
    if (token && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  if (!skipTenant) {
    const tenantId = getTenantId();
    if (tenantId && !headers.has('X-Tenant-Id')) {
      headers.set('X-Tenant-Id', tenantId);
    }
  }

  if (!skipCorrelationId && !headers.has('X-Correlation-ID')) {
    headers.set('X-Correlation-ID', generateCorrelationId());
  }

  if (!skipRateLimit) {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : (input as Request).url;
    await defaultRateLimiter.checkRateLimit({
      url,
      method: restInit.method ?? 'GET',
    } as import('axios').AxiosRequestConfig);
  }

  return fetch(input, { ...restInit, headers });
}
