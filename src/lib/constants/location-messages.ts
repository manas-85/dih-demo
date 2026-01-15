/**
 * Centralized messages for location listing/grid operations
 * Used in locations listing page and related components
 */
export const LOCATION_MESSAGES = {
  // Loading errors
  LOAD_ERROR: 'Failed to load locations',
  FILTER_OPTIONS_ERROR: 'Failed to load filter options',

  // Delete operations
  DELETE_SUCCESS_SINGLE: 'Location deleted successfully',
  DELETE_SUCCESS_MULTIPLE: (count: number) => `${count} locations deleted successfully`,
  DELETE_PARTIAL: (success: number, failed: number) => `${success} locations deleted successfully, ${failed} failed. Check console for details.`,
  DELETE_ERROR: 'Failed to delete locations. Check console for details.',
  DELETE_NO_SELECTION: 'No locations selected for deletion',

  // Export operations
  EXPORT_SUCCESS: 'Export completed successfully',
  EXPORT_ERROR: 'Failed to export locations',
  EXPORT_STARTED: 'Export started. Processing...',
  EXPORT_PROGRESS: (percent: number) => `Exporting... ${percent}%`,
  EXPORT_DOWNLOADING: 'Downloading export file...',

  // Dialog confirmations
  CONFIRM_DELETE_TITLE: 'Delete Locations',
  CONFIRM_DELETE_SINGLE: 'Are you sure you want to delete this location?',
  CONFIRM_DELETE_MULTIPLE: (count: number) => `Are you sure you want to delete ${count} locations?`,

  // Progress messages
  PROGRESS_DELETING: 'Deleting...',
  PROGRESS_DELETING_COUNT: (current: number, total: number) => `Deleting... ${current}/${total}`,
  PROGRESS_EXPORTING: 'Exporting...',

  // General errors
  UNEXPECTED_ERROR: 'An unexpected error occurred',
} as const;

export type LocationMessageKey = keyof typeof LOCATION_MESSAGES;

/**
 * Helper to get a message - handles both static strings and functions
 */
export function getLocationMessage(key: LocationMessageKey, ...args: number[]): string {
  const message = LOCATION_MESSAGES[key];
  if (typeof message === 'function') {
    return message(args[0], args[1]);
  }
  return message;
}
