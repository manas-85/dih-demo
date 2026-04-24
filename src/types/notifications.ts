// ============================================================================
// Notification Types for In-App Notification System
// ============================================================================

/**
 * Notification categories matching backend enum
 */
export type NotificationCategory =
  | 'Ticket'
  | 'Asset'
  | 'Location'
  | 'User'
  | 'System'
  | 'Report';

/**
 * Force logout reasons for security events
 */
export type ForceLogoutReason =
  | 'AccountDeactivated'
  | 'PasswordChanged'
  | 'SessionRevoked'
  | 'SecurityAlert';

// ============================================================================
// API Response Types
// ============================================================================

/**
 * Single notification item from API
 */
export interface NotificationItem {
  id: string;
  category: NotificationCategory;
  sourceEntityId: string | null;
  sourceEntityType: string | null;
  title: string;
  message: string;
  actionUrl: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

/**
 * Paginated notification inbox response
 */
export interface NotificationInboxResponse {
  items: NotificationItem[];
  totalCount: number;
  unreadCount: number;
  skip: number;
  take: number;
}

/**
 * Unread count response
 */
export interface UnreadCountResponse {
  unreadCount: number;
}

/**
 * Mark all as read response
 */
export interface MarkAllAsReadResponse {
  updatedCount: number;
}

// ============================================================================
// SignalR Event Payloads
// ============================================================================

/**
 * Payload for "NotificationCreated" SignalR event
 * Sent when a new in-app notification is created
 */
export interface NotificationCreatedPayload {
  notificationInboxId: string;
  category: NotificationCategory;
  title: string;
  message: string;
  actionUrl: string | null;
  timestamp: string;
}

/**
 * Payload for "ForceLogout" SignalR event
 * Sent when user session should be terminated
 */
export interface ForceLogoutPayload {
  reason: ForceLogoutReason;
  message: string;
}

/**
 * Payload for "TicketAssigned" SignalR event
 */
export interface TicketAssignedPayload {
  type: 'TicketAssigned';
  ticketId: string;
  ticketDisplayId: string;
  summary: string;
  assignedBy: string;
  message: string;
  timestamp: string;
}

/**
 * Payload for "TicketUnassigned" SignalR event
 */
export interface TicketUnassignedPayload {
  type: 'TicketUnassigned';
  ticketId: string;
  ticketDisplayId: string;
  summary: string;
  unassignedBy: string;
  message: string;
  timestamp: string;
}

// ============================================================================
// Store Types
// ============================================================================

/**
 * Notification store state
 */
export interface NotificationState {
  notifications: NotificationItem[];
  unreadCount: number;
  isLoading: boolean;
  hasMore: boolean;
  isConnected: boolean;
  connectionError: string | null;
}

// ============================================================================
// API Query Parameters
// ============================================================================

/**
 * Parameters for fetching notifications
 */
export interface GetNotificationsParams {
  unreadOnly?: boolean;
  skip?: number;
  take?: number;
}
