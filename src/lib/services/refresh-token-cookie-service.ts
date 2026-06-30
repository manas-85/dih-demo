import { safeFetch } from '@/lib/api/safe-fetch';

export interface RefreshSessionResult {
  accessToken: string;
  expiresAt?: string;
}

export class SessionRefreshError extends Error {
  constructor(
    message: string,
    public readonly isTransient: boolean,
    public readonly status?: number,
  ) {
    super(message);
    this.name = 'SessionRefreshError';
  }
}

class RefreshTokenCookieService {
  private getAppBaseUrl(): string {
    if (typeof window !== 'undefined' && window.location?.origin) {
      return window.location.origin;
    }

    return process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  }

  private getApiUrl(path: string): string {
    if (typeof window !== 'undefined') {
      return path;
    }

    return new URL(path, this.getAppBaseUrl()).toString();
  }

  async setRefreshToken(refreshToken: string): Promise<boolean> {
    try {
      const response = await safeFetch(this.getApiUrl('/api/auth/set-refresh-token'), {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
        skipAuth: true,
        skipTokenRefresh: true,
        skipRateLimit: true,
        timeout: 15000,
      });

      if (!response.ok) {
        console.error('Failed to set refresh token cookie:', response.statusText);
        return false;
      }

      const result = await response.json();
      return result.success;
    } catch (error) {
      console.error('Error setting refresh token cookie:', error);
      return false;
    }
  }

  async clearRefreshToken(): Promise<boolean> {
    try {
      const response = await safeFetch(this.getApiUrl('/api/auth/clear-refresh-token'), {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        skipAuth: true,
        skipTokenRefresh: true,
        skipRateLimit: true,
        timeout: 15000,
      });

      if (!response.ok) {
        console.error('Failed to clear refresh token cookie:', response.statusText);
        return false;
      }

      const result = await response.json();
      return result.success;
    } catch (error) {
      console.error('Error clearing refresh token cookie:', error);
      return false;
    }
  }

  async refreshSession(tenantId?: string): Promise<RefreshSessionResult> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (tenantId) {
      headers['X-Tenant-Id'] = tenantId;
    }

    let response: Response;
    try {
      response = await safeFetch(this.getApiUrl('/api/auth/refresh-session'), {
        method: 'POST',
        credentials: 'include',
        headers,
        skipAuth: true,
        skipTokenRefresh: true,
        skipRateLimit: true,
        timeout: 15000,
      });
    } catch (error) {
      const isTimeout =
        error instanceof DOMException && error.name === 'TimeoutError';
      const isNetwork = error instanceof TypeError;
      throw new SessionRefreshError(
        isTimeout ? 'Request timed out' : `Network error: ${(error as Error).message}`,
        isTimeout || isNetwork,
      );
    }

    if (!response.ok) {
      const isTransient =
        response.status >= 500 ||
        response.status === 408 ||
        response.status === 429;
      throw new SessionRefreshError(
        `Server returned ${response.status}`,
        isTransient,
        response.status,
      );
    }

    const result = await response.json();
    if (!result.success || !result.accessToken) {
      throw new SessionRefreshError('No access token in response', false);
    }

    return {
      accessToken: result.accessToken,
      expiresAt: result.expiresAt,
    };
  }
}

// Create singleton instance
export const refreshTokenCookieService = new RefreshTokenCookieService();

// Export the class for testing
export { RefreshTokenCookieService };
