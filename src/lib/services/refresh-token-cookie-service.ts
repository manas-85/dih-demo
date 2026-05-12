/**
 * Service for managing refresh token cookies
 * Handles secure storage and retrieval of refresh tokens via httpOnly cookies.
 * The raw refresh token never leaves the server — refreshSession() delegates
 * the token exchange to a server-side API route.
 */

export interface RefreshSessionResult {
  accessToken: string;
  expiresAt?: string;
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
      const response = await fetch(this.getApiUrl('/api/auth/set-refresh-token'), {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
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
      const response = await fetch(this.getApiUrl('/api/auth/clear-refresh-token'), {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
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

  async refreshSession(tenantId?: string): Promise<RefreshSessionResult | null> {
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (tenantId) {
        headers['X-Tenant-Id'] = tenantId;
      }

      const response = await fetch(this.getApiUrl('/api/auth/refresh-session'), {
        method: 'POST',
        credentials: 'include',
        headers,
      });

      if (!response.ok) {
        return null;
      }

      const result = await response.json();
      if (!result.success || !result.accessToken) {
        return null;
      }

      return {
        accessToken: result.accessToken,
        expiresAt: result.expiresAt,
      };
    } catch (error) {
      console.error('Error refreshing session:', error);
      return null;
    }
  }
}

// Create singleton instance
export const refreshTokenCookieService = new RefreshTokenCookieService();

// Export the class for testing
export { RefreshTokenCookieService };
