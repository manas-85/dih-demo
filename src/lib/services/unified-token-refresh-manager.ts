import { useAuthStore } from 'src/lib/stores/auth-store';
import {
  refreshTokenCookieService,
  SessionRefreshError,
  type RefreshSessionResult,
} from './refresh-token-cookie-service';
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
    private refreshPromise: Promise<AxiosResponse | void> | null = null;
    private readonly REFRESH_BUFFER_MINUTES = 1;
    private readonly CHECK_INTERVAL_MS = 30000;
    private readonly MAX_TRANSIENT_RETRIES = 2;
    private readonly RETRY_DELAY_MS = 3000;
    private refreshTimer: NodeJS.Timeout | null = null;
    private isStopped = false;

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

        this.isStopped = false;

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
        this.isStopped = true;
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
        if (this.isStopped || this.isRefreshing) {
            return;
        }

        // Get auth store state safely
        const authStore = this.getAuthStoreState();
        if (!authStore) {
            console.log('⚠️ Auth store not available, skipping token refresh check');
            return;
        }

        const { token, sessionExpiry, isAuthenticated, expiresAt } = authStore;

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

        if (dateExpiry <= bufferTime) {
            console.log('🔄 Token expires soon, refreshing...');
            await this.performTokenRefresh('background');
        }
    }

    /**
     * Handle token refresh for a specific request (used by HTTP interceptors)
     * This method coordinates with the unified refresh system to handle multiple simultaneous 401s
     */
    async refreshTokenForRequest(config: AxiosRequestConfig): Promise<AxiosResponse | void> {
        if (this.isStopped) {
            throw new Error('Token refresh service is stopped');
        }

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

    private async refreshWithRetry(tenantId?: string): Promise<RefreshSessionResult> {
        let lastError: SessionRefreshError | null = null;

        for (let attempt = 0; attempt <= this.MAX_TRANSIENT_RETRIES; attempt++) {
            try {
                if (attempt > 0) {
                    console.log(`🔄 Retry attempt ${attempt}/${this.MAX_TRANSIENT_RETRIES}...`);
                    await new Promise((r) => setTimeout(r, this.RETRY_DELAY_MS * attempt));
                }
                return await refreshTokenCookieService.refreshSession(tenantId);
            } catch (error) {
                if (error instanceof SessionRefreshError && error.isTransient) {
                    lastError = error;
                    console.warn(`⚠️ Transient error on attempt ${attempt + 1}:`, error.message);
                    continue;
                }
                throw error;
            }
        }

        throw lastError!;
    }

    private async _doTokenRefresh(source: 'background' | 'request' | 'manual', config?: AxiosRequestConfig): Promise<AxiosResponse | void> {
        try {
            console.log(`🔄 Performing token refresh (source: ${source})`);

            const authStore = this.getAuthStoreState();
            if (!authStore) {
                throw new Error('Auth store not available');
            }

            const sessionResult = await this.refreshWithRetry(authStore.user?.tenantId);

            console.log('✅ Token refresh successful, updating auth store');

            await authStore.setAuth({
                token: sessionResult.accessToken,
                expiresAt: new Date(sessionResult.expiresAt || Date.now() + 15 * 60 * 1000),
                user: authStore.user!,
            });

            await requestQueueManager.processQueuedRequests(sessionResult.accessToken);

            if (source === 'request' && config) {
                const updatedConfig = {
                    ...config,
                    headers: {
                        ...config.headers,
                        Authorization: `Bearer ${sessionResult.accessToken}`,
                    },
                };

                console.log('🔄 Retrying original request with new token');
                return axios.request(updatedConfig);
            }

            console.log('✅ Token refresh completed successfully');
        } catch (error) {
            console.error('❌ Token refresh failed:', error);
            requestQueueManager.rejectAllRequests(error);

            const isTransient =
                error instanceof SessionRefreshError && error.isTransient;

            if (isTransient) {
                console.warn('⚠️ All retries exhausted for transient error — will retry on next cycle');
                throw error;
            }

            await this.handleRefreshFailure();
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
    private async handleRefreshFailure(): Promise<void> {
        console.log('🚪 Refresh failed, logging out user...');

        this.isStopped = true;

        try {
            const authStore = this.getAuthStoreState();
            if (authStore && typeof authStore.clearAuth === 'function') {
                await authStore.clearAuth();
            }
        } catch (error) {
            console.error('Failed to clear auth during refresh failure:', error);
        }

        // Auth guards handle client navigation after clearAuth — avoid hard
        // redirects that can fight middleware when the refresh cookie lingers.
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
        this.isStopped = true;
        this.refreshPromise = null;
        requestQueueManager.clearQueue();
        console.log('🛑 Force stopped all refresh operations and cleared request queue');
    }
}

// Create singleton instance
export const unifiedTokenRefreshManager = new UnifiedTokenRefreshManager();

// Export the class for testing
export { UnifiedTokenRefreshManager };
