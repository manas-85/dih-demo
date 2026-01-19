/**
 * Centralized messages for profile-related operations
 * Used in account page and profile-settings page
 */
export const PROFILE_MESSAGES = {
  // Loading errors
  LOAD_ERROR: 'Failed to load user details',

  // Profile picture
  UPLOAD_SUCCESS: 'Profile picture uploaded successfully',
  UPLOAD_ERROR: 'Failed to upload profile picture. Please try again.',

  // Profile update
  UPDATE_SUCCESS: 'Profile updated successfully',
  UPDATE_ERROR: 'Failed to update profile. Please try again.',

  // Validation
  USER_ID_NOT_FOUND: 'User ID not found',
} as const;

export type ProfileMessageKey = keyof typeof PROFILE_MESSAGES;

/**
 * Centralized messages for user details page (admin viewing/editing users)
 * Used in user-details page and user-general-settings component
 */
export const USER_DETAILS_MESSAGES = {
  // Loading errors
  LOAD_ERROR: 'Failed to load user details',
  WORKSPACES_LOAD_ERROR: 'Failed to load workspaces',

  // User update
  UPDATE_SUCCESS: 'User updated successfully',
  UPDATE_ERROR: 'Failed to update user. Please try again.',

  // Profile picture
  UPLOAD_SUCCESS: 'Profile picture uploaded successfully',
  UPLOAD_ERROR: 'Failed to upload profile picture',

  // User delete
  DELETE_SUCCESS: 'User deleted successfully',
  DELETE_ERROR: 'Failed to delete user',

  // Password reset
  RESET_PASSWORD_SUCCESS: 'Password reset email sent successfully',
  RESET_PASSWORD_ERROR: 'Failed to send password reset email',

  // Validation
  USER_ID_NOT_FOUND: 'User ID not found',
  USER_EMAIL_NOT_AVAILABLE: 'User email not available',
  USER_ID_NOT_AVAILABLE: 'User ID not available',
  AUTH_TOKEN_NOT_AVAILABLE: 'Authentication token or tenant ID not available',

  // Account actions
  ACCOUNT_DISABLED: 'You disabled the Account!',
} as const;

export type UserDetailsMessageKey = keyof typeof USER_DETAILS_MESSAGES;
