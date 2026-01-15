'use client';

import React from 'react';
import { Stack, Typography } from '@mui/material';
import { faTrash, faArrowsRotate, faUserSlash, faUsersSlash } from '@fortawesome/pro-light-svg-icons';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { UserDialogType } from '@/lib/hooks/use-user-dialogs';
import { USER_MESSAGES } from '@/lib/constants/user-messages';
import { UserGridDTO } from '@/types/user';

/**
 * Dialog configuration type
 */
interface DialogConfig {
  type: UserDialogType;
  icon: typeof faTrash;
  iconColor: 'error.main' | 'warning.main' | 'info.main' | 'success.main' | 'primary.main';
  getSingularTitle: () => string;
  getPluralTitle: () => string;
  getSingularContent: () => string;
  getPluralContent: () => string;
}

/**
 * Dialog configuration map
 */
const DIALOG_CONFIG: Record<UserDialogType, DialogConfig> = {
  delete: {
    type: 'delete',
    icon: faTrash,
    iconColor: 'error.main',
    getSingularTitle: () => 'Delete User',
    getPluralTitle: () => 'Delete User(s)',
    getSingularContent: () => USER_MESSAGES.CONFIRM_DELETE_SINGLE,
    getPluralContent: () => 'Are you sure you want to delete the selected user(s)?',
  },
  'delete-individual': {
    type: 'delete-individual',
    icon: faTrash,
    iconColor: 'error.main',
    getSingularTitle: () => 'Delete User',
    getPluralTitle: () => 'Delete User',
    getSingularContent: () => 'Are you sure you want to delete the selected user?',
    getPluralContent: () => 'Are you sure you want to delete the selected user?',
  },
  restore: {
    type: 'restore',
    icon: faArrowsRotate,
    iconColor: 'info.main',
    getSingularTitle: () => 'Restore User',
    getPluralTitle: () => 'Restore User(s)',
    getSingularContent: () => 'Are you sure you want to restore this user?',
    getPluralContent: () => 'Are you sure you want to restore the selected user(s)?',
  },
  disable: {
    type: 'disable',
    icon: faUserSlash,
    iconColor: 'warning.main',
    getSingularTitle: () => 'Disable User',
    getPluralTitle: () => 'Disable User(s)',
    getSingularContent: () => 'Are you sure you want to disable this user?',
    getPluralContent: () => 'Are you sure you want to disable the selected user(s)?',
  },
  deactivate: {
    type: 'deactivate',
    icon: faUserSlash,
    iconColor: 'warning.main',
    getSingularTitle: () => USER_MESSAGES.CONFIRM_DEACTIVATE_TITLE.replace('Users', 'User'),
    getPluralTitle: () => 'Deactivate User(s)',
    getSingularContent: () => USER_MESSAGES.CONFIRM_DEACTIVATE_SINGLE,
    getPluralContent: () => 'Are you sure you want to deactivate the selected user(s)?',
  },
  reactivate: {
    type: 'reactivate',
    icon: faArrowsRotate,
    iconColor: 'success.main',
    getSingularTitle: () => USER_MESSAGES.CONFIRM_REACTIVATE_TITLE.replace('Users', 'User'),
    getPluralTitle: () => 'Reactivate User(s)',
    getSingularContent: () => USER_MESSAGES.CONFIRM_REACTIVATE_SINGLE,
    getPluralContent: () => 'Are you sure you want to reactivate the selected user(s)?',
  },
  'resend-activation': {
    type: 'resend-activation',
    icon: faArrowsRotate,
    iconColor: 'info.main',
    getSingularTitle: () => USER_MESSAGES.CONFIRM_RESEND_TITLE,
    getPluralTitle: () => 'Resend Activation Email(s)',
    getSingularContent: () => USER_MESSAGES.CONFIRM_RESEND_SINGLE,
    getPluralContent: () => 'Are you sure you want to resend activation emails to the selected user(s)?',
  },
  'password-reset': {
    type: 'password-reset',
    icon: faArrowsRotate,
    iconColor: 'primary.main',
    getSingularTitle: () => USER_MESSAGES.CONFIRM_PASSWORD_RESET_TITLE,
    getPluralTitle: () => 'Reset Password(s)',
    getSingularContent: () => USER_MESSAGES.CONFIRM_PASSWORD_RESET_SINGLE,
    getPluralContent: () => 'Are you sure you want to send password reset emails to the selected user(s)?',
  },
  unlock: {
    type: 'unlock',
    icon: faArrowsRotate,
    iconColor: 'success.main',
    getSingularTitle: () => USER_MESSAGES.CONFIRM_UNLOCK_TITLE.replace('Users', 'User'),
    getPluralTitle: () => 'Unlock User(s)',
    getSingularContent: () => USER_MESSAGES.CONFIRM_UNLOCK_SINGLE,
    getPluralContent: () => 'Are you sure you want to unlock the selected user(s)?',
  },
};

interface UserConfirmationDialogsProps {
  /**
   * Currently open dialog type
   */
  openDialog: UserDialogType | null;
  /**
   * Whether this is a row-level action (single user)
   */
  isRowLevel: boolean;
  /**
   * Close the current dialog
   */
  onClose: () => void;
  /**
   * Selected user IDs for the operation
   */
  selectedUserIds: string[];
  /**
   * All users list (for displaying user info in delete-individual dialog)
   */
  allUsers: UserGridDTO[];
  /**
   * Handler callbacks for each action type
   */
  onDelete: () => Promise<void>;
  onDeleteIndividual: () => Promise<void>;
  onDisable?: () => Promise<void>;
  onRestore?: () => Promise<void>;
  onDeactivate: () => Promise<void>;
  onReactivate: () => Promise<void>;
  onResendActivation: () => Promise<void>;
  onPasswordReset: () => Promise<void>;
  onUnlock: () => Promise<void>;
}

/**
 * Consolidated confirmation dialogs for user operations
 *
 * Renders all 9 user action confirmation dialogs using a configuration-driven approach.
 * Only the currently open dialog is rendered (via conditional check).
 *
 * @example
 * <UserConfirmationDialogs
 *   openDialog={dialogs.openDialog}
 *   isRowLevel={dialogs.isRowLevel}
 *   onClose={dialogs.closeDialog}
 *   selectedUserIds={selectedRowIds}
 *   allUsers={allUsersList}
 *   onDelete={handleDeleteUsers}
 *   onDeleteIndividual={handleDeleteIndividualUser}
 *   onDeactivate={handleDeactivateUsers}
 *   onReactivate={handleReactivateUsers}
 *   onResendActivation={handleResendActivationEmail}
 *   onPasswordReset={handleResetUserPasswords}
 *   onUnlock={handleUnlockUsers}
 * />
 */
export function UserConfirmationDialogs({
  openDialog,
  isRowLevel,
  onClose,
  selectedUserIds,
  allUsers,
  onDelete,
  onDeleteIndividual,
  onDisable,
  onRestore,
  onDeactivate,
  onReactivate,
  onResendActivation,
  onPasswordReset,
  onUnlock,
}: UserConfirmationDialogsProps) {
  // Get the handler for the action
  const getHandler = (type: UserDialogType): (() => Promise<void>) | undefined => {
    switch (type) {
      case 'delete':
        return onDelete;
      case 'delete-individual':
        return onDeleteIndividual;
      case 'disable':
        return onDisable;
      case 'restore':
        return onRestore;
      case 'deactivate':
        return onDeactivate;
      case 'reactivate':
        return onReactivate;
      case 'resend-activation':
        return onResendActivation;
      case 'password-reset':
        return onPasswordReset;
      case 'unlock':
        return onUnlock;
      default:
        return undefined;
    }
  };

  // Handle cancel button
  const handleCancel = () => {
    onClose();
  };

  // Handle confirm button
  const handleConfirm = async (type: UserDialogType) => {
    const handler = getHandler(type);
    onClose();
    if (handler) {
      await handler();
    }
  };

  // Render a single dialog
  const renderDialog = (type: UserDialogType) => {
    const config = DIALOG_CONFIG[type];
    if (!config) return null;

    const isOpen = openDialog === type;
    const isSingular = isRowLevel || selectedUserIds.length === 1;
    const title = isSingular ? config.getSingularTitle() : config.getPluralTitle();

    // Special content for delete-individual dialog
    let content: React.ReactNode;
    if (type === 'delete-individual' && selectedUserIds.length > 0) {
      const selectedUser = allUsers.find(user => user.id === selectedUserIds[0]);
      content = (
        <Stack gap={1} alignItems="center">
          <Typography variant="body2">{config.getSingularContent()}</Typography>
          {selectedUser && (
            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
              {selectedUser.fullName} ({selectedUser.email})
            </Typography>
          )}
        </Stack>
      );
    } else {
      content = (
        <Stack gap={1} alignItems="center">
          <Typography variant="body2">{isSingular ? config.getSingularContent() : config.getPluralContent()}</Typography>
        </Stack>
      );
    }

    // Use different icon for bulk disable
    const icon = type === 'disable' && !isRowLevel ? faUsersSlash : config.icon;

    return (
      <CustomDialog
        key={type}
        id={`dialog-${type}`}
        isOpen={isOpen}
        onClose={handleCancel}
        icon={icon}
        iconBackgroundColor={config.iconColor}
        title={title}
        content={content}
        button1Text="No"
        button2Text="Yes"
        Button1={handleCancel}
        Button2={() => handleConfirm(type)}
      />
    );
  };

  // Only render the currently open dialog for performance
  if (!openDialog) return null;

  return <>{renderDialog(openDialog)}</>;
}
