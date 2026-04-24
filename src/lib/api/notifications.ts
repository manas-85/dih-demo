import { apiClient } from './client';
import type {
  NotificationInboxResponse,
  UnreadCountResponse,
  MarkAllAsReadResponse,
  GetNotificationsParams,
} from '@/types/notifications';

/**
 * Notification API service for managing in-app notifications
 */
export const notificationApi = {
  /**
   * Get paginated notifications for current user
   * GET /api/v1/notifications
   */
  getNotifications: async (
    params: GetNotificationsParams = {}
  ): Promise<NotificationInboxResponse> => {
    const searchParams = new URLSearchParams();

    if (params.unreadOnly) {
      searchParams.set('unreadOnly', 'true');
    }
    if (params.skip !== undefined) {
      searchParams.set('skip', params.skip.toString());
    }
    if (params.take !== undefined) {
      searchParams.set('take', Math.min(params.take, 100).toString());
    }

    const queryString = searchParams.toString();
    const url = queryString
      ? `/api/v1/notifications?${queryString}`
      : '/api/v1/notifications';

    const response = await apiClient.get<NotificationInboxResponse>(url);
    return response.data;
  },

  /**
   * Get unread notification count
   * GET /api/v1/notifications/unread-count
   */
  getUnreadCount: async (): Promise<number> => {
    const response = await apiClient.get<UnreadCountResponse>(
      '/api/v1/notifications/unread-count'
    );
    return response.data.unreadCount;
  },

  /**
   * Mark single notification as read
   * PATCH /api/v1/notifications/:id/read
   */
  markAsRead: async (id: string): Promise<void> => {
    await apiClient.patch(`/api/v1/notifications/${id}/read`);
  },

  /**
   * Mark all notifications as read
   * POST /api/v1/notifications/read-all
   */
  markAllAsRead: async (): Promise<number> => {
    const response = await apiClient.post<MarkAllAsReadResponse>(
      '/api/v1/notifications/read-all'
    );
    return response.data.updatedCount;
  },

  /**
   * Delete (soft-delete) a notification
   * DELETE /api/v1/notifications/:id
   */
  deleteNotification: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/v1/notifications/${id}`);
  },
};
