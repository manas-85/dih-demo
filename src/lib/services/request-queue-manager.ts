import { AxiosRequestConfig, AxiosResponse } from 'axios';

/**
 * Request Queue Manager
 * 
 * Manages a queue of pending HTTP requests during token refresh operations.
 * Ensures all requests wait for token refresh to complete and are retried with the new token.
 */
class RequestQueueManager {
    private requestQueue: Array<{
        config: AxiosRequestConfig;
        resolve: (value: AxiosResponse) => void;
        reject: (error: any) => void;
        timestamp: number;
    }> = [];
    
    private readonly MAX_QUEUE_SIZE = 50;
    private readonly MAX_QUEUE_AGE_MS = 30000; // 30 seconds
    private readonly CLEANUP_INTERVAL_MS = 5000; // 5 seconds
    private cleanupTimer: NodeJS.Timeout | null = null;

    constructor() {
        this.startCleanupTimer();
    }

    /**
     * Add a request to the queue
     */
    addRequest(config: AxiosRequestConfig): Promise<AxiosResponse> {
        debugger;
        return new Promise((resolve, reject) => {
            // Prevent queue overflow
            if (this.requestQueue.length >= this.MAX_QUEUE_SIZE) {
                reject(new Error('Request queue is full. Too many pending requests.'));
                return;
            }

            // Add request to queue
            this.requestQueue.push({
                config,
                resolve,
                reject,
                timestamp: Date.now()
            });

            console.log(`📋 Request queued. Queue size: ${this.requestQueue.length}`);
        });
    }

    /**
     * Process all queued requests with a new token
     */
    async processQueuedRequests(newToken: string): Promise<void> {
        debugger;
        if (this.requestQueue.length === 0) {
            console.log('📋 No queued requests to process');
            return;
        }

        console.log(`🔄 Processing ${this.requestQueue.length} queued requests with new token`);

        // Process all queued requests
        const requestsToProcess = [...this.requestQueue];
        this.requestQueue = []; // Clear the queue

        // Process requests in parallel with a reasonable concurrency limit
        const concurrencyLimit = 5;
        const chunks = this.chunkArray(requestsToProcess, concurrencyLimit);

        for (const chunk of chunks) {
            await Promise.allSettled(
                chunk.map(({ config, resolve, reject }) => 
                    this.retryRequest(config, newToken)
                        .then(resolve)
                        .catch(reject)
                )
            );
        }

        console.log('✅ All queued requests processed');
    }

    /**
     * Reject all queued requests with an error
     */
    rejectAllRequests(error: any): void {
        console.log(`❌ Rejecting ${this.requestQueue.length} queued requests`);
        
        this.requestQueue.forEach(({ reject }) => {
            reject(error);
        });
        
        this.requestQueue = [];
    }

    /**
     * Get current queue status
     */
    getQueueStatus(): {
        size: number;
        oldestRequestAge: number;
        isActive: boolean;
    } {
        const now = Date.now();
        const oldestRequest = this.requestQueue.reduce((oldest, current) => 
            current.timestamp < oldest.timestamp ? current : oldest, 
            { timestamp: now }
        );

        return {
            size: this.requestQueue.length,
            oldestRequestAge: this.requestQueue.length > 0 ? now - oldestRequest.timestamp : 0,
            isActive: this.requestQueue.length > 0
        };
    }

    /**
     * Clear all queued requests
     */
    clearQueue(): void {
        console.log(`🧹 Clearing ${this.requestQueue.length} queued requests`);
        this.requestQueue = [];
    }

    /**
     * Retry a single request with new token
     */
    private async retryRequest(config: AxiosRequestConfig, newToken: string): Promise<AxiosResponse> {
        const updatedConfig = {
            ...config,
            headers: {
                ...config.headers,
                Authorization: `Bearer ${newToken}`,
            },
        };

        // Import axios dynamically to avoid circular dependencies
        const axios = (await import('axios')).default;
        return axios.request(updatedConfig);
    }

    /**
     * Split array into chunks for controlled concurrency
     */
    private chunkArray<T>(array: T[], chunkSize: number): T[][] {
        const chunks: T[][] = [];
        for (let i = 0; i < array.length; i += chunkSize) {
            chunks.push(array.slice(i, i + chunkSize));
        }
        return chunks;
    }

    /**
     * Start cleanup timer to remove stale requests
     */
    private startCleanupTimer(): void {
        this.cleanupTimer = setInterval(() => {
            this.cleanupStaleRequests();
        }, this.CLEANUP_INTERVAL_MS);
    }

    /**
     * Remove stale requests from queue
     */
    private cleanupStaleRequests(): void {
        const now = Date.now();
        const initialSize = this.requestQueue.length;
        
        this.requestQueue = this.requestQueue.filter(({ timestamp, reject }) => {
            const age = now - timestamp;
            if (age > this.MAX_QUEUE_AGE_MS) {
                reject(new Error('Request timed out while waiting for token refresh'));
                return false;
            }
            return true;
        });

        const removedCount = initialSize - this.requestQueue.length;
        if (removedCount > 0) {
            console.log(`🧹 Cleaned up ${removedCount} stale requests`);
        }
    }

    /**
     * Stop cleanup timer
     */
    stop(): void {
        if (this.cleanupTimer) {
            clearInterval(this.cleanupTimer);
            this.cleanupTimer = null;
        }
        this.clearQueue();
    }
}

// Create singleton instance
export const requestQueueManager = new RequestQueueManager();

// Export the class for testing
export { RequestQueueManager };
