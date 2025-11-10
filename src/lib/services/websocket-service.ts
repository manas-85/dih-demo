import { HubConnection, HubConnectionBuilder, LogLevel } from '@microsoft/signalr';

/**
 * WebSocket Service for real-time notifications using SignalR
 *
 * Provides WebSocket connectivity for real-time events from the backend,
 * including force logout notifications. Automatically handles:
 * - Connection lifecycle management
 * - Automatic reconnection with exponential backoff
 * - Authentication token injection
 * - Event handling for server-pushed notifications
 *
 * @example
 * ```typescript
 * import { webSocketService } from '@/lib/services/websocket-service';
 *
 * // Connect with authentication token
 * await webSocketService.connect(accessToken);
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
  private isConnected = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000; // Start with 1 second

  constructor() {
    this.initializeConnection();
  }

  private initializeConnection() {
    const hubUrl = process.env.NEXT_PUBLIC_WS_URL;

    if (!hubUrl) {
      console.warn('NEXT_PUBLIC_WS_URL not configured, WebSocket service disabled');
      return;
    }

    this.connection = new HubConnectionBuilder()
      .withUrl(`${hubUrl}/hubs/notifications`) // Adjust hub name as needed
      .withAutomaticReconnect()
      .configureLogging(LogLevel.Information)
      .build();

    this.setupEventHandlers();
  }

  private setupEventHandlers() {
    if (!this.connection) return;

    this.connection.onclose(() => {
      console.log('SignalR connection closed');
      this.isConnected = false;
    });

    this.connection.onreconnecting(() => {
      console.log('SignalR reconnecting...');
    });

    this.connection.onreconnected(() => {
      console.log('SignalR reconnected');
      this.isConnected = true;
      this.reconnectAttempts = 0;
    });

    // Listen for force logout event
    this.connection.on('ForceLogout', (message?: string) => {
      console.log('Received force logout event:', message);
      this.handleForceLogout();
    });
  }

  private async handleForceLogout() {
    // Import auth store actions dynamically to avoid circular dependencies
    const { useAuthStore } = await import('src/lib/stores/auth-store');
    
    // Clear authentication
    await useAuthStore.getState().clearAuth();
    
    // Redirect to login page
    if (typeof window !== 'undefined') {
      window.location.href = '/auth/login';
    }
  }

  /**
   * Establishes WebSocket connection to the server
   *
   * @param accessToken - Optional JWT access token for authentication
   * @throws Error if connection fails after max retry attempts
   */
  async connect(accessToken?: string): Promise<void> {
    if (!this.connection) {
      console.warn('WebSocket connection not initialized');
      return;
    }

    if (this.isConnected) {
      console.log('WebSocket already connected');
      return;
    }

    try {
      // Add authorization header if token provided
      if (accessToken) {
        this.connection = new HubConnectionBuilder()
          .withUrl(`${process.env.NEXT_PUBLIC_WS_URL}/hubs/notifications`, {
            accessTokenFactory: () => accessToken,
          })
          .withAutomaticReconnect()
          .configureLogging(LogLevel.Information)
          .build();

        this.setupEventHandlers();
      }

      await this.connection.start();
      this.isConnected = true;
      this.reconnectAttempts = 0;
      console.log('WebSocket connected successfully');
    } catch (error) {
      console.error('Failed to connect to WebSocket:', error);
      this.isConnected = false;
      
      // Attempt to reconnect
      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        this.reconnectAttempts++;
        setTimeout(() => {
          this.connect(accessToken);
        }, this.reconnectDelay * this.reconnectAttempts);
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
      this.isConnected = false;
      console.log('WebSocket disconnected');
    } catch (error) {
      console.error('Error disconnecting WebSocket:', error);
    }
  }

  /**
   * Checks if WebSocket is currently connected
   *
   * @returns true if connected, false otherwise
   */
  isWebSocketConnected(): boolean {
    return this.isConnected;
  }

  /**
   * Sends a message to the server via WebSocket
   *
   * @param methodName - SignalR hub method name to invoke
   * @param args - Arguments to pass to the hub method
   * @throws Error if WebSocket is not connected
   */
  async send(methodName: string, ...args: any[]): Promise<void> {
    if (!this.connection || !this.isConnected) {
      throw new Error('WebSocket not connected');
    }

    await this.connection.invoke(methodName, ...args);
  }
}

// Export singleton instance
export const webSocketService = new WebSocketService();
