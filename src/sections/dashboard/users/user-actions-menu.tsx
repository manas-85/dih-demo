'use client';

import React, { useMemo } from 'react';
import { Menu, MenuItem } from '@mui/material';
import { UserGridDTO, UserStatus } from '@/types/user';
import { UserDialogType } from '@/lib/hooks/use-user-dialogs';

/**
 * Action item for the menu
 */
export interface ActionItem {
  text: string;
  onClick: () => void;
}

interface UserActionsMenuProps {
  /**
   * Anchor element for the menu
   */
  anchorEl: HTMLElement | null;
  /**
   * Whether the menu is open
   */
  open: boolean;
  /**
   * Close handler
   */
  onClose: () => void;
  /**
   * Selected user IDs
   */
  selectedUserIds: string[];
  /**
   * All users list
   */
  allUsers: UserGridDTO[];
  /**
   * Whether current user is system admin (for password reset action)
   */
  isCurrentUserSystemAdmin: boolean;
  /**
   * Handler to open a specific dialog
   */
  onOpenDialog: (type: UserDialogType) => void;
}

/**
 * Multi-select actions menu for user operations
 *
 * Shows available actions based on the status of selected users.
 * Actions are only shown when all selected users have a compatible status.
 *
 * @example
 * <UserActionsMenu
 *   anchorEl={anchorEl}
 *   open={isOpen}
 *   onClose={handleClose}
 *   selectedUserIds={selectedRowIds}
 *   allUsers={allUsersList}
 *   isCurrentUserSystemAdmin={isSystemAdmin}
 *   onOpenDialog={dialogs.openDialogFor}
 * />
 */
export function UserActionsMenu({
  anchorEl,
  open,
  onClose,
  selectedUserIds,
  allUsers,
  isCurrentUserSystemAdmin,
  onOpenDialog,
}: UserActionsMenuProps) {
  /**
   * Get available multi-select actions based on selected users' status
   */
  const actions = useMemo((): ActionItem[] => {
    if (selectedUserIds.length === 0) return [];

    const selectedUsers = allUsers.filter(user => selectedUserIds.includes(user.id));
    if (selectedUsers.length === 0) return [];

    const actionsList: ActionItem[] = [];
    const statusCounts = selectedUsers.reduce(
      (acc, user) => {
        acc[user.statusId] = (acc[user.statusId] || 0) + 1;
        return acc;
      },
      {} as Record<number, number>
    );

    const hasAllSameStatus = Object.keys(statusCounts).length === 1;
    const commonStatusId = hasAllSameStatus ? parseInt(Object.keys(statusCounts)[0]) : null;

    // Resend Activation Email - only if all selected users are Pending Activation
    if (hasAllSameStatus && commonStatusId === UserStatus.PendingActivation) {
      actionsList.push({
        text: 'Resend Activation Email',
        onClick: () => {
          onClose();
          onOpenDialog('resend-activation');
        },
      });
    }

    // Deactivate - only if all selected users are Active
    if (hasAllSameStatus && commonStatusId === UserStatus.Active) {
      actionsList.push({
        text: 'Deactivate',
        onClick: () => {
          onClose();
          onOpenDialog('deactivate');
        },
      });
    }

    // Reactivate - only if all selected users are Disabled
    if (hasAllSameStatus && commonStatusId === UserStatus.Disabled) {
      actionsList.push({
        text: 'Reactivate',
        onClick: () => {
          onClose();
          onOpenDialog('reactivate');
        },
      });
    }

    // Unlock - only if all selected users are Locked
    if (hasAllSameStatus && commonStatusId === UserStatus.Locked) {
      actionsList.push({
        text: 'Unlock',
        onClick: () => {
          onClose();
          onOpenDialog('unlock');
        },
      });
    }

    // Reset Password - only if all selected users are Active or Pending Activation AND current user is System Admin
    const eligibleForPasswordReset = selectedUsers.every(
      user => user.statusId === UserStatus.Active || user.statusId === UserStatus.PendingActivation
    );

    if (eligibleForPasswordReset && selectedUsers.length > 0 && isCurrentUserSystemAdmin) {
      actionsList.push({
        text: 'Reset Password',
        onClick: () => {
          onClose();
          onOpenDialog('password-reset');
        },
      });
    }

    return actionsList;
  }, [selectedUserIds, allUsers, isCurrentUserSystemAdmin, onClose, onOpenDialog]);

  if (actions.length === 0) {
    return null;
  }

  return (
    <Menu
      id="multi-select-actions-menu"
      anchorEl={anchorEl}
      open={open}
      onClose={onClose}
      MenuListProps={{
        'aria-labelledby': 'multi-select-actions-menu',
      }}
    >
      {actions.map((action, index) => (
        <MenuItem key={index} onClick={action.onClick}>
          {action.text}
        </MenuItem>
      ))}
    </Menu>
  );
}

/**
 * Get available row-level actions for a specific user
 *
 * @param user - The user to get actions for
 * @param isCurrentUserSystemAdmin - Whether current user is system admin
 * @param onOpenDialog - Handler to open dialog (with userId set)
 * @param onEdit - Handler to navigate to edit page
 */
export function getRowLevelActions(
  user: UserGridDTO,
  isCurrentUserSystemAdmin: boolean,
  onOpenDialog: (type: UserDialogType) => void,
  onEdit: () => void
): ActionItem[] {
  const statusId = user.statusId;
  const actions: ActionItem[] = [];

  // Resend Activation Email - only for Pending Activation
  if (statusId === UserStatus.PendingActivation) {
    actions.push({
      text: 'Resend Activation Email',
      onClick: () => onOpenDialog('resend-activation'),
    });
  }

  // Deactivate - only for Active users
  if (statusId === UserStatus.Active) {
    actions.push({
      text: 'Deactivate',
      onClick: () => onOpenDialog('deactivate'),
    });
  }

  // Reactivate - only for Disabled users
  if (statusId === UserStatus.Disabled) {
    actions.push({
      text: 'Reactivate',
      onClick: () => onOpenDialog('reactivate'),
    });
  }

  // Edit - always available
  actions.push({
    text: 'Edit',
    onClick: onEdit,
  });

  // Unlock - only for Locked users
  if (statusId === UserStatus.Locked) {
    actions.push({
      text: 'Unlock',
      onClick: () => onOpenDialog('unlock'),
    });
  }

  // Reset Password - for Active and Pending Activation users (if current user is System Admin)
  if ((statusId === UserStatus.Active || statusId === UserStatus.PendingActivation) && isCurrentUserSystemAdmin) {
    actions.push({
      text: 'Reset Password',
      onClick: () => onOpenDialog('password-reset'),
    });
  }

  // Delete - only for pending activation, disabled, or locked users
  if (statusId === UserStatus.PendingActivation || statusId === UserStatus.Disabled || statusId === UserStatus.Locked) {
    actions.push({
      text: 'Delete',
      onClick: () => onOpenDialog('delete-individual'),
    });
  }

  return actions;
}
