import { authApi } from 'src/app/api/auth';
import { useAuthStore } from 'src/lib/stores/auth-store';

class TokenRefreshService {
  private refreshTimer: NodeJS.Timeout | null = null;
  private isRefreshing = false;
  private readonly REFRESH_BUFFER_MINUTES = 1; // Refresh 1 minute before expiry
  private readonly CHECK_INTERVAL_MS = 30000; // Check every 30 seconds

  /**
   * Start the background token refresh service
   */
  start(): void {
    if (this.refreshTimer) {
      this.stop(); // Stop existing timer if any
    }

    // Check if user is authenticated before starting
    const authStore = useAuthStore.getState();
    if (!authStore.isAuthenticated) {
      console.log('🚪 User not authenticated, skipping token refresh service start');
      return;
    }

    console.log('🔄 Token refresh service started');
    
    this.refreshTimer = setInterval(() => {
      this.checkAndRefreshToken();
    }, this.CHECK_INTERVAL_MS);

    // Initial check
    this.checkAndRefreshToken();
  }

  /**
   * Stop the background token refresh service
   */
  stop(): void {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
      this.refreshTimer = null;
      console.log('⏹️ Token refresh service stopped');
    }
  }

  /**
   * Check if token needs refresh and refresh if necessary
   */
  private async checkAndRefreshToken(): Promise<void> {
    if (this.isRefreshing) {
      return; // Prevent multiple simultaneous refresh attempts
    }

    const authStore = useAuthStore.getState();
    const { token, refreshToken, sessionExpiry, isAuthenticated } = authStore;

    // Skip if user is logged out or not authenticated
    if (!isAuthenticated) {
      console.log('🚪 User not authenticated, stopping token refresh service');
      this.stop();
      return;
    }

    // Skip if missing required data (refresh token will be in httpOnly cookie)
    if (!token || !sessionExpiry) {
      console.log('⚠️ Missing token data, skipping refresh check');
      return;
    }

    // Check if token expires within the buffer time
    const now = new Date();
    const bufferTime = new Date(now.getTime() + this.REFRESH_BUFFER_MINUTES * 60 * 1000);
    
    if (sessionExpiry <= bufferTime) {
      console.log('🔄 Token expires soon, refreshing...');
      await this.refreshToken();
    }
  }

  /**
   * Refresh the JWT token using the refresh token
   */
  private async refreshToken(): Promise<void> {
    if (this.isRefreshing) {
      return;
    }

    this.isRefreshing = true;

    try {
      console.log('🔄 Refreshing JWT token...');

      // Call your refresh API endpoint (refresh token is in httpOnly cookie)
      const refreshResponse = await authApi.refreshToken();
      
      if (refreshResponse && refreshResponse.accessToken) {
        // Update auth store with new tokens
        authStore.setAuth({
          token: refreshResponse.accessToken,
          refreshToken: '', // Refresh token is in httpOnly cookie, not in state
          expiresAt: new Date(refreshResponse.expiresAt || new Date(Date.now() + 15 * 60 * 1000)), // Default 15 min if not provided
          user: authStore.user!, // Keep existing user data
        });

        // Update cookies for middleware
        if (typeof window !== 'undefined') {
          const expiresAt = new Date(refreshResponse.expiresAt || new Date(Date.now() + 15 * 60 * 1000));
          const maxAge = Math.floor((expiresAt.getTime() - Date.now()) / 1000);
          
          document.cookie = `auth-token=${refreshResponse.accessToken}; path=/; max-age=${maxAge}; secure; samesite=strict`;
          
          // Note: Removed sessionStorage update - no longer used
          // sessionStorage.setItem('accessToken', refreshResponse.accessToken);
        }

        console.log('✅ JWT token refreshed successfully');
      } else {
        throw new Error('Invalid refresh response');
      }

    } catch (error) {
      console.error('❌ Token refresh failed:', error);
      
      // If refresh fails, clear auth and redirect to login
      this.handleRefreshFailure();
    } finally {
      this.isRefreshing = false;
    }
  }

  /**
   * Handle refresh failure by clearing auth and redirecting to login
   */
  private handleRefreshFailure(): void {
    console.log('🚪 Refresh failed, logging out user...');
    
    const authStore = useAuthStore.getState();
    authStore.clearAuth();

    // Clear cookies (simplified cleanup)
    if (typeof window !== 'undefined') {
      document.cookie = 'auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; secure; samesite=strict';
      // Note: Removed sessionStorage cleanup - no longer used
      // sessionStorage.removeItem('accessToken');
      // sessionStorage.removeItem('user');
      // sessionStorage.removeItem('role');
    }

    // Redirect to login
    if (typeof window !== 'undefined') {
      window.location.href = '/auth/login';
    }
  }

  /**
   * Force refresh token (useful for manual refresh)
   */
  async forceRefresh(): Promise<boolean> {
    try {
      await this.refreshToken();
      return true;
    } catch (error) {
      console.error('Force refresh failed:', error);
      return false;
    }
  }

  /**
   * Check if service should be running based on auth status
   */
  private shouldBeRunning(): boolean {
    const authStore = useAuthStore.getState();
    return authStore.isAuthenticated && !!authStore.refreshToken;
  }

  /**
   * Get service status
   */
  getStatus(): { isRunning: boolean; isRefreshing: boolean; shouldBeRunning: boolean } {
    return {
      isRunning: this.refreshTimer !== null,
      isRefreshing: this.isRefreshing,
      shouldBeRunning: this.shouldBeRunning(),
    };
  }
}

// Create singleton instance
export const tokenRefreshService = new TokenRefreshService();

// Export for testing or manual control
export { TokenRefreshService };
