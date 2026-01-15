import { useState, useCallback } from 'react';

/**
 * Types of dialogs available in the user management flow
 */
export type UserDialogType =
  | 'delete'
  | 'delete-individual'
  | 'restore'
  | 'disable'
  | 'deactivate'
  | 'reactivate'
  | 'resend-activation'
  | 'password-reset'
  | 'unlock';

interface UseUserDialogsReturn {
  /**
   * Currently open dialog type, or null if no dialog is open
   */
  openDialog: UserDialogType | null;
  /**
   * Whether this is a row-level action (single user) vs bulk action
   */
  isRowLevel: boolean;
  /**
   * Open a specific dialog
   */
  openDialogFor: (type: UserDialogType, isRowLevel?: boolean) => void;
  /**
   * Close the current dialog
   */
  closeDialog: () => void;
  /**
   * Helper to check if a specific dialog is open
   */
  isDialogOpen: (type: UserDialogType) => boolean;
}

/**
 * Hook for managing user dialog states
 *
 * Consolidates the 9 individual dialog states into a single state object
 * with helper methods for opening/closing dialogs
 *
 * @example
 * const dialogs = useUserDialogs();
 *
 * // Open delete dialog for bulk action
 * dialogs.openDialogFor('delete');
 *
 * // Open delete dialog for single user
 * dialogs.openDialogFor('delete-individual', true);
 *
 * // Check if a dialog is open
 * if (dialogs.isDialogOpen('delete')) { ... }
 *
 * // Close current dialog
 * dialogs.closeDialog();
 */
export function useUserDialogs(): UseUserDialogsReturn {
  const [openDialog, setOpenDialog] = useState<UserDialogType | null>(null);
  const [isRowLevel, setIsRowLevel] = useState<boolean>(false);

  const openDialogFor = useCallback((type: UserDialogType, rowLevel: boolean = false) => {
    setOpenDialog(type);
    setIsRowLevel(rowLevel);
  }, []);

  const closeDialog = useCallback(() => {
    setOpenDialog(null);
    setIsRowLevel(false);
  }, []);

  const isDialogOpen = useCallback(
    (type: UserDialogType): boolean => {
      return openDialog === type;
    },
    [openDialog]
  );

  return {
    openDialog,
    isRowLevel,
    openDialogFor,
    closeDialog,
    isDialogOpen,
  };
}
