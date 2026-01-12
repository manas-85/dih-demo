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
