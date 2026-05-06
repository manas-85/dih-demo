import { HubConnection, HubConnectionBuilder, HubConnectionState, LogLevel } from '@microsoft/signalr';

type ConnectionStateChangeCallback = (state: HubConnectionState) => void;

/**
 * WebSocket Service for real-time notifications using SignalR
 *
 * Provides WebSocket connectivity for real-time events from the backend,
 * including notifications and force logout. Automatically handles:
 * - Connection lifecycle management
 * - Automatic reconnection with exponential backoff
 * - Authentication token injection
 * - Event subscription/unsubscription
 *
 * @example
 * ```typescript
 * import { webSocketService } from '@/lib/services/websocket-service';
 *
 * // Connect with authentication token
 * await webSocketService.connect(accessToken);
 *
 * // Subscribe to events
 * webSocketService.on('NotificationCreated', (payload) => {
 *   console.log('New notification:', payload);
 * });
 *
 * // Check connection status
 * const isConnected = webSocketService.isWebSocketConnected();
 *
 * // Disconnect
 * await webSocketService.disconnect();
 * ```
 */
class WebSocketService {
  private connection: HubConnection | null = null;
  private _isConnected = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private stateChangeCallbacks: ConnectionStateChangeCallback[] = [];
  private currentToken: string | null = null;

  constructor() {
    // Validate WebSocket URL is configured
    if (!process.env.NEXT_PUBLIC_WS_URL) {
      console.warn('[SignalR] NEXT_PUBLIC_WS_URL not configured, WebSocket service disabled');
    }
  }

  /**
   * Setup connection lifecycle handlers
   */
  private setupConnectionHandlers(): void {
    if (!this.connection) return;

    this.connection.onclose((error) => {
      console.log('[SignalR] Connection closed', error?.message);
      this._isConnected = false;
      this.notifyStateChange(HubConnectionState.Disconnected);
    });

    this.connection.onreconnecting((error) => {
      console.warn('[SignalR] Reconnecting...', error?.message);
      this._isConnected = false;
      this.notifyStateChange(HubConnectionState.Reconnecting);
    });

    this.connection.onreconnected((connectionId) => {
      console.log('[SignalR] Reconnected:', connectionId);
      this._isConnected = true;
      this.reconnectAttempts = 0;
      this.notifyStateChange(HubConnectionState.Connected);
    });
  }

  /**
   * Notify all state change callbacks
   */
  private notifyStateChange(state: HubConnectionState): void {
    this.stateChangeCallbacks.forEach((cb) => cb(state));
  }

  /**
   * Establishes WebSocket connection to the server
   *
   * @param accessToken - JWT access token for authentication
   * @throws Error if connection fails after max retry attempts
   */
  async connect(accessToken: string): Promise<void> {
    const hubUrl = process.env.NEXT_PUBLIC_WS_URL;

    if (!hubUrl) {
      console.warn('[SignalR] WebSocket connection not initialized - NEXT_PUBLIC_WS_URL not configured');
      return;
    }

    // If already connected with same token, skip
    if (this._isConnected && this.currentToken === accessToken) {
      console.log('[SignalR] WebSocket already connected');
      return;
    }

    // If connected with different token, disconnect first
    if (this.connection && this.currentToken !== accessToken) {
      await this.disconnect();
    }

    this.currentToken = accessToken;

    try {
      console.log('[SignalR] Connecting to:', `${hubUrl}/hubs/notifications`);

      // Build connection with access token for authentication
      // Token is passed via accessTokenFactory which adds it to negotiate request
      this.connection = new HubConnectionBuilder()
        .withUrl(`${hubUrl}/hubs/notifications`, {
          accessTokenFactory: () => {
            console.log('[SignalR] Providing access token for connection');
            return accessToken;
          },
          // Pass token in headers for negotiate request
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        })
        .withAutomaticReconnect({
          nextRetryDelayInMilliseconds: (retryContext) => {
            // Exponential backoff: 0, 2s, 4s, 8s, 16s, max 30s
            if (retryContext.previousRetryCount >= this.maxReconnectAttempts) {
              return null; // Stop retrying
            }
            return Math.min(
              1000 * Math.pow(2, retryContext.previousRetryCount),
              30000
            );
          },
        })
        .configureLogging(
          process.env.NODE_ENV === 'development'
            ? LogLevel.Information
            : LogLevel.Warning
        )
        .build();

      this.setupConnectionHandlers();

      await this.connection.start();
      this._isConnected = true;
      this.reconnectAttempts = 0;
      this.notifyStateChange(HubConnectionState.Connected);
      console.log('[SignalR] WebSocket connected successfully');
    } catch (error) {
      console.error('[SignalR] Failed to connect to WebSocket:', error);
      this._isConnected = false;
      this.notifyStateChange(HubConnectionState.Disconnected);

      // Attempt to reconnect with exponential backoff
      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        this.reconnectAttempts++;
        const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
        console.log(`[SignalR] Retrying connection in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
        setTimeout(() => {
          this.connect(accessToken);
        }, delay);
      } else {
        console.error('[SignalR] Max reconnection attempts reached');
      }
    }
  }

  /**
   * Gracefully disconnects the WebSocket connection
   */
  async disconnect(): Promise<void> {
    if (!this.connection) return;

    try {
      await this.connection.stop();
      this._isConnected = false;
      this.currentToken = null;
      this.reconnectAttempts = 0;
      this.notifyStateChange(HubConnectionState.Disconnected);
      console.log('[SignalR] WebSocket disconnected');
    } catch (error) {
      console.error('[SignalR] Error disconnecting WebSocket:', error);
    }
  }

  /**
   * Subscribe to a hub event
   *
   * @param event - Event name to subscribe to
   * @param callback - Callback function to invoke when event is received
   */
  on<T>(event: string, callback: (data: T) => void): void {
    if (!this.connection) {
      console.warn(`[SignalR] Cannot subscribe to "${event}" - no connection`);
      return;
    }
    this.connection.on(event, callback);
  }

  /**
   * Unsubscribe from a hub event
   *
   * @param event - Event name to unsubscribe from
   * @param callback - Optional specific callback to remove
   */
  off(event: string, callback?: (...args: unknown[]) => void): void {
    if (!this.connection) return;

    if (callback) {
      this.connection.off(event, callback);
    } else {
      this.connection.off(event);
    }
  }

  /**
   * Register connection state change callback
   *
   * @param callback - Callback to invoke on state change
   * @returns Cleanup function to unregister callback
   */
  onStateChange(callback: ConnectionStateChangeCallback): () => void {
    this.stateChangeCallbacks.push(callback);
    return () => {
      this.stateChangeCallbacks = this.stateChangeCallbacks.filter(
        (cb) => cb !== callback
      );
    };
  }

  /**
   * Checks if WebSocket is currently connected
   *
   * @returns true if connected, false otherwise
   */
  isWebSocketConnected(): boolean {
    return this._isConnected;
  }

  /**
   * Get current connection state
   */
  get state(): HubConnectionState {
    return this.connection?.state ?? HubConnectionState.Disconnected;
  }

  /**
   * Get the underlying HubConnection for advanced usage
   */
  get hubConnection(): HubConnection | null {
    return this.connection;
  }

  /**
   * Sends a message to the server via WebSocket
   *
   * @param methodName - SignalR hub method name to invoke
   * @param args - Arguments to pass to the hub method
   * @throws Error if WebSocket is not connected
   */
  async send(methodName: string, ...args: unknown[]): Promise<void> {
    if (!this.connection || !this._isConnected) {
      throw new Error('WebSocket not connected');
    }

    await this.connection.invoke(methodName, ...args);
  }
}

// Export singleton instance
export const webSocketService = new WebSocketService();

// Re-export connection state for convenience
export { HubConnectionState };
