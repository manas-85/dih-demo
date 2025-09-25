import { authApi } from 'src/app/api/auth';
import { useAuthStore } from 'src/lib/stores/auth-store';
import { refreshTokenCookieService } from './refresh-token-cookie-service';
import { requestQueueManager } from './request-queue-manager';
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';

/**
 * Unified Token Refresh Manager
 * 
 * This service centralizes all token refresh operations to prevent conflicts
 * between background refresh, 401 error handling, and manual refresh calls.
 */
class UnifiedTokenRefreshManager {
    private isRefreshing = false;
    private refreshPromise: Promise<any> | null = null;
    private readonly REFRESH_BUFFER_MINUTES = 1; // Refresh 1 minute before expiry
    private readonly CHECK_INTERVAL_MS = 30000; // Check every 30 seconds
    private refreshTimer: NodeJS.Timeout | null = null;

    /**
     * Safely get auth store state with proper error handling
     */
    private getAuthStoreState() {
        try {
            if (!useAuthStore || typeof useAuthStore.getState !== 'function') {
                return null;
            }
            return useAuthStore.getState();
        } catch (error) {
            console.error('Failed to get auth store state:', error);
            return null;
        }
    }

    /**
     * Start the background token refresh service
     */
    start(): void {
        if (this.refreshTimer) {
            this.stop(); // Stop existing timer if any
        }

        // Check if store is available and user is authenticated before starting
        try {
            const authStore = this.getAuthStoreState();
            if (!authStore || !authStore.isAuthenticated) {
                console.log('🚪 User not authenticated, skipping token refresh service start');
                return;
            }

            console.log('🔄 Unified token refresh service started');

            this.refreshTimer = setInterval(() => {
                this.checkAndRefreshToken().catch(error => {
                    console.error('Token refresh check failed:', error);
                });
            }, this.CHECK_INTERVAL_MS);

            // Initial check
            this.checkAndRefreshToken(true).catch(error => {
                console.error('Initial token refresh check failed:', error);
            });
        } catch (error) {
            console.error('Failed to start token refresh service:', error);
        }
    }

    /**
     * Stop the background token refresh service
     */
    stop(): void {
        if (this.refreshTimer) {
            clearInterval(this.refreshTimer);
            this.refreshTimer = null;
            console.log('⏹️ Unified token refresh service stopped');
        }
    }

    /**
     * Check if token needs refresh and refresh if necessary (background refresh)
     */
    private async checkAndRefreshToken(incomingFirst = false): Promise<void> {
        if (this.isRefreshing) {
            return; // Prevent multiple simultaneous refresh attempts
        }

        // Get auth store state safely
        const authStore = this.getAuthStoreState();
        if (!authStore) {
            console.log('⚠️ Auth store not available, skipping token refresh check');
            return;
        }

        let { token, sessionExpiry, isAuthenticated, expiresAt } = authStore;

        // Fallback: If store state is incomplete after refresh, try to get from localStorage
        if (!token || !sessionExpiry || !expiresAt) {
            console.log('🔄 Store state incomplete, attempting to restore from localStorage...');
            const fallbackToken = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
            const fallbackExpiresAtStr = typeof window !== 'undefined' ? localStorage.getItem('expiresAt') : null;
            const fallbackSessionExpiryStr = typeof window !== 'undefined' ? localStorage.getItem('sessionExpiry') : null;

            if (fallbackToken && fallbackExpiresAtStr) {
                token = fallbackToken;
                expiresAt = new Date(fallbackExpiresAtStr);
                sessionExpiry = fallbackSessionExpiryStr ? new Date(fallbackSessionExpiryStr) : expiresAt;
                isAuthenticated = true;
                console.log('✅ Restored token data from localStorage');
            }
        }

        console.log("Loading First Time", incomingFirst);
        // Skip if user is logged out or not authenticated
        if (!isAuthenticated) {
            console.log('🚪 User not authenticated, stopping token refresh service');
            this.stop();
            return;
        }

        // Skip if missing required data
        if (!token || !sessionExpiry || !expiresAt) {
            console.log('⚠️ Missing token data, skipping refresh check');
            return;
        }

        // Check if token expires within the buffer time
        const now = new Date();
        const bufferTime = new Date(now.getTime() + this.REFRESH_BUFFER_MINUTES * 60 * 1000);
        let dateExpiry = sessionExpiry || expiresAt;
        console.info('⌛ Expiry Date:', dateExpiry);
        console.info('⌚ Buffer Time', bufferTime);

        console.log("Current AT", token);
        if (dateExpiry <= bufferTime) {
            console.log('🔄 Token expires soon, refreshing...');
            await this.performTokenRefresh('background');
        }
    }

    /**
     * Handle token refresh for a specific request (used by HTTP interceptors)
     * This method coordinates with the unified refresh system to handle multiple simultaneous 401s
     */
    async refreshTokenForRequest(config: AxiosRequestConfig): Promise<any> {
        // If already refreshing, queue the request and wait for refresh to complete
        if (this.isRefreshing && this.refreshPromise) {
            console.log('🔄 Token refresh already in progress, queuing request...');
            try {
                // Queue the request to be processed after refresh completes
                return await requestQueueManager.addRequest(config);
            } catch (error) {
                // If queuing fails, throw the error
                throw error;
            }
        }

        // Start a new refresh operation
        return this.performTokenRefresh('request', config);
    }

    /**
     * Perform the actual token refresh operation
     * @param source - Source of the refresh request ('background', 'request', 'manual')
     * @param config - Optional request config for retry after refresh
     */
    private async performTokenRefresh(source: 'background' | 'request' | 'manual', config?: AxiosRequestConfig): Promise<AxiosResponse | void> {
        if (this.isRefreshing) {
            // If already refreshing, wait for the existing promise
            if (this.refreshPromise) {
                await this.refreshPromise;
            }
            return;
        }

        this.isRefreshing = true;
        this.refreshPromise = this._doTokenRefresh(source, config);

        try {
            const result = await this.refreshPromise;
            return result;
        } finally {
            this.isRefreshing = false;
            this.refreshPromise = null;
        }
    }

    /**
     * Internal method to perform the actual token refresh
     */
    private async _doTokenRefresh(source: 'background' | 'request' | 'manual', config?: AxiosRequestConfig): Promise<AxiosResponse | void> {
        try {
            console.log(`🔄 Performing token refresh (source: ${source})`);

            // Get auth store state safely
            const authStore = this.getAuthStoreState();
            if (!authStore) {
                throw new Error('Auth store not available');
            }

            // Get refresh token from httpOnly cookie
            const refreshToken = await authStore.getRefreshToken();
            if (!refreshToken) {
                throw new Error('No refresh token available');
            }

            // Call the refresh API
            const refreshResponse: any = await authApi.refreshToken(refreshToken);

            if (refreshResponse && refreshResponse.accessToken) {
                console.log('✅ Token refresh successful, updating auth store');

                // Update auth store with new tokens
                await authStore.setAuth({
                    token: refreshResponse.accessToken,
                    refreshToken: refreshResponse.refreshToken || refreshToken, // Keep existing if not provided
                    expiresAt: new Date(refreshResponse.expiresAt || new Date(Date.now() + 15 * 60 * 1000)),
                    user: authStore.user!, // Keep existing user data
                });

                // Process all queued requests with the new token
                await requestQueueManager.processQueuedRequests(refreshResponse.accessToken);

                // If this was triggered by a request, retry the original request
                if (source === 'request' && config) {
                    const updatedConfig = {
                        ...config,
                        headers: {
                            ...config.headers,
                            Authorization: `Bearer ${refreshResponse.accessToken}`,
                        },
                    };

                    console.log('🔄 Retrying original request with new token');
                    return axios.request(updatedConfig);
                }

                console.log('✅ Token refresh completed successfully');
            } else {
                throw new Error('Invalid refresh response - no access token received');
            }

        } catch (error) {
            console.error('❌ Token refresh failed:', error);

            // Reject all queued requests with the error
            requestQueueManager.rejectAllRequests(error);

            // Handle refresh failure (logout user)
            this.handleRefreshFailure();

            // Re-throw the error
            throw error;
        }
    }

    /**
     * Manual token refresh (for testing or manual triggers)
     */
    async manualRefresh(): Promise<void> {
        await this.performTokenRefresh('manual');
    }

    /**
     * Handle refresh failure by clearing auth and redirecting to login
     */
    private handleRefreshFailure(): void {
        console.log('🚪 Refresh failed, logging out user...');

        try {
            // Get auth store state safely and clear auth
            const authStore = this.getAuthStoreState();
            if (authStore && typeof authStore.clearAuth === 'function') {
                authStore.clearAuth();
            }
        } catch (error) {
            console.error('Failed to clear auth during refresh failure:', error);
        }

        // Clear cookies (simplified cleanup)
        if (typeof window !== 'undefined') {
            // document.cookie = 'auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; secure; samesite=strict';
        }

        // Redirect to login
        if (typeof window !== 'undefined') {
            window.location.href = '/auth/login';
        }
    }

    /**
     * Get the current refresh status
     */
    getRefreshStatus(): {
        isRefreshing: boolean;
        hasActivePromise: boolean;
        isTimerActive: boolean;
        queueStatus: {
            size: number;
            oldestRequestAge: number;
            isActive: boolean;
        };
    } {
        return {
            isRefreshing: this.isRefreshing,
            hasActivePromise: this.refreshPromise !== null,
            isTimerActive: this.refreshTimer !== null,
            queueStatus: requestQueueManager.getQueueStatus(),
        };
    }

    /**
     * Force stop all refresh operations (for testing or emergency)
     */
    forceStop(): void {
        this.stop();
        this.isRefreshing = false;
        this.refreshPromise = null;
        requestQueueManager.clearQueue();
        console.log('🛑 Force stopped all refresh operations and cleared request queue');
    }
}

// Create singleton instance
export const unifiedTokenRefreshManager = new UnifiedTokenRefreshManager();

// Export the class for testing
export { UnifiedTokenRefreshManager };
