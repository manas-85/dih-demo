import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { useShallow } from 'zustand/shallow';
import type {
  NotificationItem,
  NotificationCreatedPayload,
  NotificationState,
} from '@/types/notifications';

// ============================================================================
// Store Interface
// ============================================================================

interface NotificationActions {
  // Data setters
  setNotifications: (
    items: NotificationItem[],
    total: number,
    unread: number
  ) => void;
  appendNotifications: (items: NotificationItem[], hasMore: boolean) => void;

  // Real-time handlers
  addRealtimeNotification: (payload: NotificationCreatedPayload) => void;

  // User actions
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;

  // State setters
  setUnreadCount: (count: number) => void;
  setLoading: (loading: boolean) => void;
  setConnected: (connected: boolean) => void;
  setConnectionError: (error: string | null) => void;

  // Reset
  reset: () => void;
}

type NotificationStore = NotificationState & NotificationActions;

// ============================================================================
// Initial State
// ============================================================================

const initialState: NotificationState = {
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  hasMore: true,
  isConnected: false,
  connectionError: null,
};

// Track seen notification IDs for deduplication (module-level for persistence across re-renders)
const seenNotificationIds = new Set<string>();

// ============================================================================
// Store Definition
// ============================================================================

export const useNotificationStore = create<NotificationStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      setNotifications: (items, total, unread) => {
        // Reset and rebuild seen IDs
        seenNotificationIds.clear();
        items.forEach((n) => seenNotificationIds.add(n.id));

        set(
          {
            notifications: items,
            unreadCount: unread,
            hasMore: items.length < total,
            isLoading: false,
          },
          false,
          'setNotifications'
        );
      },

      appendNotifications: (items, hasMore) => {
        items.forEach((n) => seenNotificationIds.add(n.id));

        set(
          (state) => ({
            notifications: [...state.notifications, ...items],
            hasMore,
            isLoading: false,
          }),
          false,
          'appendNotifications'
        );
      },

      addRealtimeNotification: (payload) => {
        // Deduplicate: skip if already seen
        if (seenNotificationIds.has(payload.notificationInboxId)) {
          console.debug(
            '[Notification] Skipping duplicate:',
            payload.notificationInboxId
          );
          return;
        }

        seenNotificationIds.add(payload.notificationInboxId);

        const newNotification: NotificationItem = {
          id: payload.notificationInboxId,
          category: payload.category,
          sourceEntityId: null,
          sourceEntityType: null,
          title: payload.title,
          message: payload.message,
          actionUrl: payload.actionUrl,
          isRead: false,
          readAt: null,
          createdAt: payload.timestamp,
        };

        set(
          (state) => ({
            notifications: [newNotification, ...state.notifications],
            unreadCount: state.unreadCount + 1,
          }),
          false,
          'addRealtimeNotification'
        );
      },

      markAsRead: (id) => {
        set(
          (state) => {
            const notification = state.notifications.find((n) => n.id === id);
            if (!notification || notification.isRead) {
              return state; // Already read or not found
            }

            return {
              notifications: state.notifications.map((n) =>
                n.id === id
                  ? { ...n, isRead: true, readAt: new Date().toISOString() }
                  : n
              ),
              unreadCount: Math.max(0, state.unreadCount - 1),
            };
          },
          false,
          'markAsRead'
        );
      },

      markAllAsRead: () => {
        set(
          (state) => ({
            notifications: state.notifications.map((n) => ({
              ...n,
              isRead: true,
              readAt: n.readAt ?? new Date().toISOString(),
            })),
            unreadCount: 0,
          }),
          false,
          'markAllAsRead'
        );
      },

      removeNotification: (id) => {
        seenNotificationIds.delete(id);
        set(
          (state) => {
            const notification = state.notifications.find((n) => n.id === id);
            const wasUnread = notification && !notification.isRead;

            return {
              notifications: state.notifications.filter((n) => n.id !== id),
              unreadCount: wasUnread
                ? Math.max(0, state.unreadCount - 1)
                : state.unreadCount,
            };
          },
          false,
          'removeNotification'
        );
      },

      setUnreadCount: (count) => set({ unreadCount: count }, false, 'setUnreadCount'),

      setLoading: (loading) => set({ isLoading: loading }, false, 'setLoading'),

      setConnected: (connected) =>
        set({ isConnected: connected, connectionError: null }, false, 'setConnected'),

      setConnectionError: (error) =>
        set({ connectionError: error, isConnected: false }, false, 'setConnectionError'),

      reset: () => {
        seenNotificationIds.clear();
        set(initialState, false, 'reset');
      },
    }),
    { name: 'NotificationStore' }
  )
);

// ============================================================================
// Selectors for optimized subscriptions
// ============================================================================

export const useNotificationState = () =>
  useNotificationStore(
    useShallow((state) => ({
      notifications: state.notifications,
      unreadCount: state.unreadCount,
      isLoading: state.isLoading,
      hasMore: state.hasMore,
      isConnected: state.isConnected,
      connectionError: state.connectionError,
    }))
  );

export const useNotificationActions = () =>
  useNotificationStore(
    useShallow((state) => ({
      setNotifications: state.setNotifications,
      appendNotifications: state.appendNotifications,
      addRealtimeNotification: state.addRealtimeNotification,
      markAsRead: state.markAsRead,
      markAllAsRead: state.markAllAsRead,
      removeNotification: state.removeNotification,
      setUnreadCount: state.setUnreadCount,
      setLoading: state.setLoading,
      setConnected: state.setConnected,
      setConnectionError: state.setConnectionError,
      reset: state.reset,
    }))
  );

// Simple selectors
export const selectHasUnread = (state: NotificationStore) => state.unreadCount > 0;
export const selectUnreadNotifications = (state: NotificationStore) =>
  state.notifications.filter((n) => !n.isRead);
