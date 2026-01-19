/**
 * Centralized messages for user listing/grid operations
 * Used in users listing page and related components
 */
export const USER_MESSAGES = {
  // Loading errors
  LOAD_ERROR: 'Failed to load users',
  FILTER_OPTIONS_ERROR: 'Failed to load filter options',
  USER_COUNT_ERROR: 'Failed to load user statistics',

  // Delete operations
  DELETE_SUCCESS_SINGLE: 'User deleted successfully',
  DELETE_SUCCESS_MULTIPLE: (count: number) => `${count} users deleted successfully`,
  DELETE_PARTIAL: (success: number, failed: number) => `${success} users deleted successfully, ${failed} failed. Check console for details.`,
  DELETE_ERROR: 'Failed to delete users. Check console for details.',
  DELETE_NO_SELECTION: 'No users selected for deletion',

  // Deactivate operations
  DEACTIVATE_SUCCESS_SINGLE: 'User has been deactivated',
  DEACTIVATE_SUCCESS_MULTIPLE: (count: number) => `${count} users have been deactivated`,
  DEACTIVATE_PARTIAL: (success: number, failed: number) => `${success} users deactivated successfully, ${failed} failed.`,
  DEACTIVATE_ERROR: 'Failed to deactivate users. Please try again later.',
  DEACTIVATE_NO_SELECTION: 'No users selected for deactivation',

  // Reactivate operations
  REACTIVATE_SUCCESS_SINGLE: 'User has been reactivated',
  REACTIVATE_SUCCESS_MULTIPLE: (count: number) => `${count} users have been reactivated`,
  REACTIVATE_PARTIAL: (success: number, failed: number) => `${success} users reactivated successfully, ${failed} failed.`,
  REACTIVATE_ERROR: 'Failed to reactivate users. Please try again later.',
  REACTIVATE_NO_SELECTION: 'No users selected for reactivation',

  // Unlock operations
  UNLOCK_SUCCESS_SINGLE: 'User has been unlocked',
  UNLOCK_SUCCESS_MULTIPLE: (count: number) => `${count} users have been unlocked`,
  UNLOCK_PARTIAL: (success: number, failed: number) => `${success} users unlocked successfully, ${failed} failed.`,
  UNLOCK_ERROR: 'Failed to unlock users. Please try again later.',
  UNLOCK_NO_SELECTION: 'No users selected for unlocking',

  // Resend activation
  RESEND_SUCCESS_SINGLE: 'Activation email sent successfully',
  RESEND_SUCCESS_MULTIPLE: (count: number) => `Activation emails sent to ${count} users`,
  RESEND_PARTIAL: (success: number, failed: number) => `${success} emails sent successfully, ${failed} failed.`,
  RESEND_ERROR: 'Failed to send activation emails. Please try again later.',
  RESEND_NO_SELECTION: 'No users selected for resending activation',

  // Password reset
  PASSWORD_RESET_SUCCESS_SINGLE: 'Password reset email sent successfully',
  PASSWORD_RESET_SUCCESS_MULTIPLE: (count: number) => `Password reset emails sent to ${count} users`,
  PASSWORD_RESET_PARTIAL: (success: number, failed: number) => `${success} emails sent successfully, ${failed} failed.`,
  PASSWORD_RESET_ERROR: 'Failed to send password reset emails. Please try again later.',
  PASSWORD_RESET_NO_SELECTION: 'No users selected for password reset',

  // Export operations
  EXPORT_SUCCESS: 'Export completed successfully',
  EXPORT_ERROR: 'Failed to export users',

  // Dialog confirmations
  CONFIRM_DELETE_TITLE: 'Delete Users',
  CONFIRM_DELETE_SINGLE: 'Are you sure you want to delete this user?',
  CONFIRM_DELETE_MULTIPLE: (count: number) => `Are you sure you want to delete ${count} users?`,
  CONFIRM_DEACTIVATE_TITLE: 'Deactivate Users',
  CONFIRM_DEACTIVATE_SINGLE: 'Are you sure you want to deactivate this user?',
  CONFIRM_DEACTIVATE_MULTIPLE: (count: number) => `Are you sure you want to deactivate ${count} users?`,
  CONFIRM_REACTIVATE_TITLE: 'Reactivate Users',
  CONFIRM_REACTIVATE_SINGLE: 'Are you sure you want to reactivate this user?',
  CONFIRM_REACTIVATE_MULTIPLE: (count: number) => `Are you sure you want to reactivate ${count} users?`,
  CONFIRM_UNLOCK_TITLE: 'Unlock Users',
  CONFIRM_UNLOCK_SINGLE: 'Are you sure you want to unlock this user?',
  CONFIRM_UNLOCK_MULTIPLE: (count: number) => `Are you sure you want to unlock ${count} users?`,
  CONFIRM_RESEND_TITLE: 'Resend Activation',
  CONFIRM_RESEND_SINGLE: 'Are you sure you want to resend the activation email?',
  CONFIRM_RESEND_MULTIPLE: (count: number) => `Are you sure you want to resend activation emails to ${count} users?`,
  CONFIRM_PASSWORD_RESET_TITLE: 'Reset Password',
  CONFIRM_PASSWORD_RESET_SINGLE: 'Are you sure you want to send a password reset email?',
  CONFIRM_PASSWORD_RESET_MULTIPLE: (count: number) => `Are you sure you want to send password reset emails to ${count} users?`,

  // Progress messages
  PROGRESS_DELETING: 'Deleting...',
  PROGRESS_DELETING_COUNT: (current: number, total: number) => `Deleting... ${current}/${total}`,
  PROGRESS_DEACTIVATING: 'Deactivating...',
  PROGRESS_REACTIVATING: 'Reactivating...',
  PROGRESS_UNLOCKING: 'Unlocking...',
  PROGRESS_RESENDING: 'Sending emails...',

  // General errors
  UNEXPECTED_ERROR: 'An unexpected error occurred',
} as const;

export type UserMessageKey = keyof typeof USER_MESSAGES;

/**
 * Helper to get a message - handles both static strings and functions
 */
export function getUserMessage(key: UserMessageKey, ...args: number[]): string {
  const message = USER_MESSAGES[key];
  if (typeof message === 'function') {
    return message(args[0], args[1]);
  }
  return message;
}
