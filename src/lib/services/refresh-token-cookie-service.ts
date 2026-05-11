/**
 * Service for managing refresh token cookies
 * Handles secure storage and retrieval of refresh tokens via httpOnly cookies
 */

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

  /**
   * Set refresh token in httpOnly cookie
   * @param refreshToken - The refresh token to store
   * @returns Promise<boolean> - Success status
   */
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
      console.log('✅ Refresh token cookie set successfully');
      return result.success;
    } catch (error) {
      console.error('Error setting refresh token cookie:', error);
      return false;
    }
  }

  /**
   * Clear refresh token from httpOnly cookie
   * @returns Promise<boolean> - Success status
   */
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
      console.log('✅ Refresh token cookie cleared successfully');
      return result.success;
    } catch (error) {
      console.error('Error clearing refresh token cookie:', error);
      return false;
    }
  }

  /**
   * Get refresh token from httpOnly cookie
   * @returns Promise<string | null> - The refresh token or null if not found
   */
  async getRefreshToken(): Promise<string | null> {
    try {
      const response = await fetch(this.getApiUrl('/api/auth/get-refresh-token'), {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          console.log('No refresh token cookie found');
          return null;
        }
        console.error('Failed to get refresh token cookie:', response.statusText);
        return null;
      }

      const result = await response.json();
      return result.refreshToken ?? null;
    } catch (error) {
      console.error('Error getting refresh token cookie:', error);
      return null;
    }
  }

  /**
   * Check if refresh token cookie exists
   * @returns Promise<boolean> - Whether refresh token cookie exists
   */
  async hasRefreshToken(): Promise<boolean> {
    const token = await this.getRefreshToken();
    return token !== null;
  }
}

// Create singleton instance
export const refreshTokenCookieService = new RefreshTokenCookieService();

// Export the class for testing
export { RefreshTokenCookieService };
