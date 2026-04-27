'use client';

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';
import toast from 'react-hot-toast';
import { useShallow } from 'zustand/shallow';
import { webSocketService, HubConnectionState } from '@/lib/services/websocket-service';
import { useNotificationStore } from '@/lib/stores/notification-store';
import { useAuthStore } from '@/lib/stores/auth-store';
import { notificationApi } from '@/lib/api/notifications';
import type {
  NotificationCreatedPayload,
  ForceLogoutPayload,
  TicketAssignedPayload,
  TicketUnassignedPayload,
} from '@/types/notifications';

// ============================================================================
// Context
// ============================================================================

interface NotificationContextValue {
  isConnected: boolean;
  unreadCount: number;
  refreshNotifications: () => Promise<void>;
  loadMore: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

// ============================================================================
// Provider
// ============================================================================

interface NotificationProviderProps {
  children: ReactNode;
}

export function NotificationProvider({ children }: NotificationProviderProps) {
  const isInitialized = useRef(false);
  const currentPage = useRef(0);
  const forceLogoutTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pageSize = 100;

  // Get auth state - use useShallow to prevent infinite loops
  const { token, isAuthenticated } = useAuthStore(
    useShallow((state) => ({
      token: state.token,
      isAuthenticated: state.isAuthenticated,
    }))
  );

  // Get notification store state - use useShallow to prevent unnecessary re-renders
  const { unreadCount, isConnected, hasMore } = useNotificationStore(
    useShallow((state) => ({
      unreadCount: state.unreadCount,
      isConnected: state.isConnected,
      hasMore: state.hasMore,
    }))
  );

  // Get notification store actions - use useShallow for consistency
  const {
    setNotifications,
    appendNotifications,
    addRealtimeNotification,
    setConnected,
    setConnectionError,
    setLoading,
    reset,
  } = useNotificationStore(
    useShallow((state) => ({
      setNotifications: state.setNotifications,
      appendNotifications: state.appendNotifications,
      addRealtimeNotification: state.addRealtimeNotification,
      setConnected: state.setConnected,
      setConnectionError: state.setConnectionError,
      setLoading: state.setLoading,
      reset: state.reset,
    }))
  );

  // --------------------------------------------------------------------------
  // API Operations
  // --------------------------------------------------------------------------

  const refreshNotifications = useCallback(async () => {
    try {
      setLoading(true);
      currentPage.current = 0;

      const response = await notificationApi.getNotifications({
        take: pageSize,
      });

      setNotifications(
        response.items,
        response.totalCount,
        response.unreadCount
      );
    } catch (error) {
      console.error('[Notifications] Failed to fetch:', error);
      toast.error('Failed to load notifications');
    }
  }, [setNotifications, setLoading]);

  const loadMore = useCallback(async () => {
    if (!hasMore) return;

    try {
      setLoading(true);
      currentPage.current += 1;

      const response = await notificationApi.getNotifications({
        skip: currentPage.current * pageSize,
        take: pageSize,
      });

      const hasMoreItems =
        (currentPage.current + 1) * pageSize < response.totalCount;
      appendNotifications(response.items, hasMoreItems);
    } catch (error) {
      console.error('[Notifications] Failed to load more:', error);
      currentPage.current -= 1; // Rollback page increment
    }
  }, [hasMore, appendNotifications, setLoading]);

  // --------------------------------------------------------------------------
  // SignalR Event Handlers
  // --------------------------------------------------------------------------

  const handleNotificationCreated = useCallback(
    (payload: NotificationCreatedPayload) => {
      console.debug('[SignalR] NotificationCreated:', payload);
      addRealtimeNotification(payload);

      // Show toast notification
      toast(payload.title, {
        icon: getCategoryIcon(payload.category),
        duration: 5000,
      });
    },
    [addRealtimeNotification]
  );

  const handleForceLogout = useCallback((payload: ForceLogoutPayload) => {
    console.warn('[SignalR] ForceLogout:', payload);

    toast.error(payload.message || 'Your session has ended', {
      duration: 10000,
    });

    // Clear any existing timeout
    if (forceLogoutTimeoutRef.current) {
      clearTimeout(forceLogoutTimeoutRef.current);
    }

    // Clear session and redirect after a short delay
    forceLogoutTimeoutRef.current = setTimeout(async () => {
      const { clearAuth } = useAuthStore.getState();
      await clearAuth();

      if (typeof window !== 'undefined') {
        window.location.href = `/auth/login?reason=${encodeURIComponent(payload.reason)}`;
      }
    }, 2000);
  }, []);

  const handleTicketAssigned = useCallback(
    (payload: TicketAssignedPayload) => {
      console.debug('[SignalR] TicketAssigned:', payload);
      toast.success(`Ticket ${payload.ticketDisplayId} assigned to you`, {
        duration: 5000,
      });
    },
    []
  );

  const handleTicketUnassigned = useCallback(
    (payload: TicketUnassignedPayload) => {
      console.debug('[SignalR] TicketUnassigned:', payload);
      toast(`Ticket ${payload.ticketDisplayId} unassigned`, {
        icon: 'ℹ️',
        duration: 5000,
      });
    },
    []
  );

  // --------------------------------------------------------------------------
  // Connection Lifecycle
  // --------------------------------------------------------------------------

  useEffect(() => {
    const abortController = new AbortController();

    // Only initialize when authenticated with a valid token
    if (!isAuthenticated || !token) {
      // If we were previously initialized, clean up
      if (isInitialized.current) {
        webSocketService.disconnect();
        reset();
        isInitialized.current = false;
      }
      return;
    }

    // Prevent double initialization in React StrictMode
    if (isInitialized.current) {
      return;
    }
    isInitialized.current = true;

    const initialize = async () => {
      try {
        console.debug('[Notifications] Initializing SignalR connection...');

        // Start SignalR connection
        await webSocketService.connect(token);

        // Check if aborted before updating state
        if (abortController.signal.aborted) return;

        setConnected(webSocketService.isWebSocketConnected());

        // Subscribe to events
        webSocketService.on<NotificationCreatedPayload>(
          'NotificationCreated',
          handleNotificationCreated
        );
        webSocketService.on<ForceLogoutPayload>(
          'ForceLogout',
          handleForceLogout
        );
        webSocketService.on<TicketAssignedPayload>(
          'TicketAssigned',
          handleTicketAssigned
        );
        webSocketService.on<TicketUnassignedPayload>(
          'TicketUnassigned',
          handleTicketUnassigned
        );

        // Monitor connection state
        webSocketService.onStateChange((state) => {
          if (abortController.signal.aborted) return;
          setConnected(state === HubConnectionState.Connected);
        });

        // Load initial notifications
        await refreshNotifications();
      } catch (error) {
        // Skip error handling if component unmounted
        if (abortController.signal.aborted) return;

        console.error('[Notifications] Initialization failed:', error);
        setConnectionError(
          error instanceof Error ? error.message : 'Connection failed'
        );
      }
    };

    initialize();

    // Cleanup on unmount
    return () => {
      abortController.abort();
      if (forceLogoutTimeoutRef.current) {
        clearTimeout(forceLogoutTimeoutRef.current);
      }
      webSocketService.off('NotificationCreated');
      webSocketService.off('ForceLogout');
      webSocketService.off('TicketAssigned');
      webSocketService.off('TicketUnassigned');
      webSocketService.disconnect();
      reset();
      isInitialized.current = false;
    };
  }, [
    isAuthenticated,
    token,
    handleNotificationCreated,
    handleForceLogout,
    handleTicketAssigned,
    handleTicketUnassigned,
    refreshNotifications,
    setConnected,
    setConnectionError,
    reset,
  ]);

  // --------------------------------------------------------------------------
  // Render
  // --------------------------------------------------------------------------

  const contextValue: NotificationContextValue = useMemo(
    () => ({
      isConnected,
      unreadCount,
      refreshNotifications,
      loadMore,
    }),
    [isConnected, unreadCount, refreshNotifications, loadMore]
  );

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
    </NotificationContext.Provider>
  );
}

// ============================================================================
// Hook
// ============================================================================

export function useNotifications(): NotificationContextValue {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      'useNotifications must be used within a NotificationProvider'
    );
  }

  return context;
}

// ============================================================================
// Constants
// ============================================================================

const CATEGORY_ICONS: Record<string, string> = {
  Ticket: '🎫',
  Asset: '📦',
  Location: '📍',
  User: '👤',
  System: '⚙️',
  Report: '📊',
};

// ============================================================================
// Helper Functions
// ============================================================================

function getCategoryIcon(category: string): string {
  return CATEGORY_ICONS[category] || '🔔';
}
