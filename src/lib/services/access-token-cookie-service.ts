import { safeFetch } from '@/lib/api/safe-fetch';

class AccessTokenCookieService {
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

  async setAccessToken(accessToken: string, tenantId: string): Promise<boolean> {
    try {
      const response = await safeFetch(this.getApiUrl('/api/auth/set-access-token'), {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken, tenantId }),
        skipAuth: true,
        skipTokenRefresh: true,
        skipRateLimit: true,
        timeout: 15000,
      });

      if (!response.ok) {
        console.error('Failed to set access token cookie:', response.statusText);
        return false;
      }

      const result = await response.json();
      return result.success;
    } catch (error) {
      console.error('Error setting access token cookie:', error);
      return false;
    }
  }

  async clearAccessToken(): Promise<boolean> {
    try {
      const response = await safeFetch(this.getApiUrl('/api/auth/clear-access-token'), {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        skipAuth: true,
        skipTokenRefresh: true,
        skipRateLimit: true,
        timeout: 15000,
      });

      if (!response.ok) {
        console.error('Failed to clear access token cookie:', response.statusText);
        return false;
      }

      const result = await response.json();
      return result.success;
    } catch (error) {
      console.error('Error clearing access token cookie:', error);
      return false;
    }
  }
}

export const accessTokenCookieService = new AccessTokenCookieService();
export { AccessTokenCookieService };
