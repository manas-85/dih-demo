import {unifiedTokenRefreshManager} from './unified-token-refresh-manager';
import axios, {AxiosRequestConfig, AxiosResponse} from 'axios';

class TokenRefreshService {
    /**
     * Start the background token refresh service
     */
    start = (): void => {
        unifiedTokenRefreshManager.start();
    };

    /**
     * Stop the background token refresh service
     */
    stop(): void {
        unifiedTokenRefreshManager.stop();
    }



    /**
     * Handle token refresh for a specific request (used by HTTP interceptors)
     * This method delegates to the unified token refresh manager
     */
    async refreshTokenForRequest(config: AxiosRequestConfig): Promise<AxiosResponse | void> {
        return unifiedTokenRefreshManager.refreshTokenForRequest(config);
    }

    /**
     * Get refresh status for debugging
     */
    getRefreshStatus() {
        return unifiedTokenRefreshManager.getRefreshStatus();
    }

    /**
     * Manual refresh for testing
     */
    async manualRefresh() {
        return unifiedTokenRefreshManager.manualRefresh();
    }

}

// Create singleton instance
export const tokenRefreshService = new TokenRefreshService();

// Export for testing or manual control
export {TokenRefreshService};
