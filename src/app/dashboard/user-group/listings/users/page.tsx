'use client';

import React, { useCallback, useMemo, useState, useRef, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  IconButton,
  Menu,
  MenuItem,
  Snackbar,
  LinearProgress,
  SnackbarContent,
  SvgIcon,
  Typography,
} from '@mui/material';
import { GridDensity, GridFilterModel, GridLogicOperator, useGridApiRef } from '@mui/x-data-grid-pro';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEllipsisStrokeVertical, faArrowsRotate, faDownload, faAngleDown } from '@fortawesome/pro-light-svg-icons';
import { faUsers, faUser, faPlus } from '@fortawesome/pro-light-svg-icons';
import { useRouter } from 'src/lib/hooks/use-router';
import { useTheme } from '@mui/material/styles';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { formatExportTimestamp } from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { StyledDataGrid, CustomNoResultOverlay, CustomNoRowsOverlay } from 'src/custom-components/reusable-functions/functions';
import { useUI } from 'src/lib/hooks/use-ui';
import { paths } from 'src/paths';
import { Scrollbar } from 'src/components/scrollbar';
import { AdminPermissionGuard } from 'src/components/guards/admin-permission-guard';
import { UserStatus } from '@/types/user';
import { useAuthStore } from '@/lib/stores/auth-store';
import { BulkCreationDrawer } from '@/app/dashboard/user-group/listings/users-bulk-creation/customBulkCreation';

/**
 * Returns a stable debounced callback that always executes the latest function reference.
 * This avoids stale-closure bugs when the original callback changes between renders.
 */
function useDebouncedCallback<T extends (...args: any[]) => any>(callback: T, delay: number): T {
  const timeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const debouncedCallback = useCallback(
    (...args: Parameters<T>) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      // Reset the timer on rapid input changes so only the most recent intent is applied.
      timeoutRef.current = setTimeout(() => {
        callbackRef.current(...args);
      }, delay);
    },
    [delay]
  ) as T;

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return debouncedCallback;
}

// Refactored imports
import { useUserGrid, useUserCount, useUserFilterOptions, useUserGridCache } from '@/lib/hooks/use-user-grid';
import { useDeleteUsers, useDeactivateUsers, useReactivateUsers, useUnlockUsers, useResendActivation, useResetUserPasswords, useLogUserExport } from '@/lib/hooks/use-user-mutations';
import { useUserGridState } from '@/lib/hooks/use-user-grid-state';
import { useUserDialogs } from '@/lib/hooks/use-user-dialogs';
import { USER_MESSAGES } from '@/lib/constants/user-messages';
import { UserStatsWidgets, WidgetClickData } from '@/sections/dashboard/users/user-stats-widgets';
import { UserConfirmationDialogs } from '@/sections/dashboard/users/user-confirmation-dialogs';
import { UserActionsMenu } from '@/sections/dashboard/users/user-actions-menu';
import { useUserColumns } from '@/sections/dashboard/users/user-grid-columns';

/**
 * Module: User Listings Page
 * Hosts the user management list view with server-driven grid state,
 * bulk actions, export flows, and status-based management actions.
 */
/**
 * Renders the user listings dashboard with server-side pagination, sorting, filtering,
 * bulk management actions, and export capabilities for administrators.
 */
const Page = () => {
  const router = useRouter();
  const theme = useTheme();
  const apiRef = useGridApiRef();
  const { showSnackbar } = useUI();

  // Get current user from auth store
  const currentUser = useAuthStore(state => state.user);
  const isCurrentUserSystemAdmin = currentUser?.isSystemAdmin || false;

  // ========== State Management Hooks ==========
  const gridState = useUserGridState();
  const dialogs = useUserDialogs();

  // ========== TanStack Query Hooks ==========
  const { data: filterOptions } = useUserFilterOptions();
  console.log('[Page] filterOptions loaded:', !!filterOptions, filterOptions?.columns?.length || 0, 'columns');
  console.log('[Page] gridState.queryParams:', JSON.stringify(gridState.queryParams, null, 2));
  const { data: gridData, isLoading: isGridLoading } = useUserGrid(gridState.queryParams, filterOptions);
  const { data: userStats } = useUserCount();
  const { invalidateUserGrid } = useUserGridCache();

  // ========== Mutation Hooks ==========
  const deleteUsersMutation = useDeleteUsers();
  const deactivateUsersMutation = useDeactivateUsers();
  const reactivateUsersMutation = useReactivateUsers();
  const unlockUsersMutation = useUnlockUsers();
  const resendActivationMutation = useResendActivation();
  const resetPasswordsMutation = useResetUserPasswords();
  const logExportMutation = useLogUserExport();

  // ========== Local UI State ==========
  const [openBulkCreationDrawer, setOpenBulkCreationDrawer] = useState(false);
  const [isBulkSaveDisabled, setIsBulkSaveDisabled] = useState(true);
  const [bulkSaveHandler, setBulkSaveHandler] = useState<(() => void) | null>(null);

  // Progress snackbar state
  const [openProgressSnackbar, setOpenProgressSnackbar] = useState(false);
  const [progressMessage, setProgressMessage] = useState('');
  const [progress, setProgress] = useState(0);

  // Menu anchors
  const [anchorMultiSelectBtn, setAnchorMultiSelectBtn] = useState<null | HTMLElement>(null);
  const [exportAnchorEl, setExportAnchorEl] = useState<null | HTMLElement>(null);
  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [filterButtonEl, setFilterButtonEl] = useState<HTMLButtonElement | null>(null);
  const [isFilterActive, setFilterActive] = useState(false);

  // ========== Derived State ==========
  const allUsersList = useMemo(() => gridData?.data || [], [gridData]);
  const rowCount = gridData?.totalCount || 0;
  const isDataLoading = isGridLoading;

  // ========== Filter Options Helper ==========
  const getFilterOptions = useCallback(
    (field: string) => {
      if (!filterOptions?.columns) return [];
      const column = filterOptions.columns.find(col => col.field === field);
      return column?.filterOperators?.map(op => ({ value: op.value || '', label: op.label || '' })) || [];
    },
    [filterOptions]
  );

  // ========== Column Definitions ==========
  const columns = useUserColumns({
    isLoading: isDataLoading,
    density: gridState.density,
    getFilterOptions,
    isCurrentUserSystemAdmin,
    setSelectedRowIds: gridState.setSelectedRowIds,
    openDialogFor: dialogs.openDialogFor,
    navigateTo: router.push,
  });

  // ========== Handler Functions ==========

  // Widget click handler
  const handleWidgetClick = useCallback(
    (data: WidgetClickData) => {
      console.log('[Page] handleWidgetClick called with:', JSON.stringify(data, null, 2));
      gridState.setSelectedWidget(data.type);
      gridState.applyWidgetFilter(data.filter);
    },
    [gridState]
  );

  // Pagination handler
  const handlePaginationModelChange = useCallback(
    (newModel: { page: number; pageSize: number }) => {
      gridState.setPaginationModel(newModel);
    },
    [gridState]
  );

  // Sort handler
  const handleSortModelChange = useCallback(
    (newSortModel: any) => {
      gridState.setSortModel(newSortModel);
    },
    [gridState]
  );

  // Filter handler with debounce
  const handleFilterChange = useDebouncedCallback(
    (newFilterModel: GridFilterModel) => {
      gridState.setFilterModel(newFilterModel);
      // Any filter change can alter total pages, so always jump back to the first page.
      gridState.setPaginationModel({ ...gridState.paginationModel, page: 0 });
    },
    1000
  );

  // Search handler
  const handleSearchSubmit = useDebouncedCallback(
    (query: string) => {
      console.log('[Page] handleSearchSubmit called with:', query);
      gridState.setSearchQuery(query);
      // Keep search UX deterministic by showing results from page 1 after query changes.
      gridState.setPaginationModel({ ...gridState.paginationModel, page: 0 });
    },
    500
  );

  // Last active filter handler
  const handleLastActiveFilter = useCallback(
    (value?: string) => {
      gridState.setSelectedLastActiveFilter(value || '');
    },
    [gridState]
  );

  // Menu handlers
  const handleClose = useCallback(() => {
    setAnchorMultiSelectBtn(null);
  }, []);

  const handleExportMenuClose = useCallback(() => {
    setExportAnchorEl(null);
  }, []);

  // ========== Bulk Action Handlers ==========

  const handleDeleteUsers = async () => {
    if (gridState.selectedRowIds.length === 0) {
      showSnackbar('error', USER_MESSAGES.DELETE_NO_SELECTION);
      return;
    }

    setOpenProgressSnackbar(true);
    setProgressMessage(USER_MESSAGES.PROGRESS_DELETING);

    try {
      const result = await deleteUsersMutation.mutateAsync({
        userIds: gridState.selectedRowIds,
        onProgress: p => {
          setProgress(p.percent);
          setProgressMessage(USER_MESSAGES.PROGRESS_DELETING_COUNT(p.current, p.total));
        },
      });

      setOpenProgressSnackbar(false);
      gridState.clearSelection();

      if (result.errorCount === 0) {
        showSnackbar('success', result.successCount === 1 ? USER_MESSAGES.DELETE_SUCCESS_SINGLE : USER_MESSAGES.DELETE_SUCCESS_MULTIPLE(result.successCount));
      } else if (result.successCount > 0) {
        showSnackbar('warning', USER_MESSAGES.DELETE_PARTIAL(result.successCount, result.errorCount));
      } else {
        showSnackbar('error', USER_MESSAGES.DELETE_ERROR);
      }
    } catch (error) {
      setOpenProgressSnackbar(false);
      showSnackbar('error', USER_MESSAGES.UNEXPECTED_ERROR);
    }
  };

  const handleDeleteIndividualUser = async () => {
    if (gridState.selectedRowIds.length === 0) return;

    const userId = gridState.selectedRowIds[0];
    const user = allUsersList.find(u => u.id === userId);
    const userName = user?.fullName || 'User';

    try {
      await deleteUsersMutation.mutateAsync({ userIds: [userId] });
      showSnackbar('success', `${userName} deleted successfully`);
      gridState.clearSelection();
    } catch (error: any) {
      showSnackbar('error', `Failed to delete ${userName}: ${error?.message || 'Unknown error'}`);
    }
  };

  const handleDeactivateUsers = async () => {
    if (gridState.selectedRowIds.length === 0) {
      showSnackbar('error', USER_MESSAGES.DEACTIVATE_NO_SELECTION);
      return;
    }

    setOpenProgressSnackbar(true);
    setProgressMessage(USER_MESSAGES.PROGRESS_DEACTIVATING);

    try {
      const result = await deactivateUsersMutation.mutateAsync({
        userIds: gridState.selectedRowIds,
        onProgress: p => setProgress(p.percent),
      });

      setOpenProgressSnackbar(false);
      gridState.clearSelection();

      if (result.errorCount === 0) {
        showSnackbar('success', result.successCount === 1 ? USER_MESSAGES.DEACTIVATE_SUCCESS_SINGLE : USER_MESSAGES.DEACTIVATE_SUCCESS_MULTIPLE(result.successCount));
      } else if (result.successCount > 0) {
        showSnackbar('warning', USER_MESSAGES.DEACTIVATE_PARTIAL(result.successCount, result.errorCount));
      } else {
        showSnackbar('error', USER_MESSAGES.DEACTIVATE_ERROR);
      }
    } catch (error) {
      setOpenProgressSnackbar(false);
      showSnackbar('error', USER_MESSAGES.UNEXPECTED_ERROR);
    }
  };

  const handleReactivateUsers = async () => {
    if (gridState.selectedRowIds.length === 0) {
      showSnackbar('error', USER_MESSAGES.REACTIVATE_NO_SELECTION);
      return;
    }

    setOpenProgressSnackbar(true);
    setProgressMessage(USER_MESSAGES.PROGRESS_REACTIVATING);

    try {
      const result = await reactivateUsersMutation.mutateAsync({
        userIds: gridState.selectedRowIds,
        onProgress: p => setProgress(p.percent),
      });

      setOpenProgressSnackbar(false);
      gridState.clearSelection();

      if (result.errorCount === 0) {
        showSnackbar('success', result.successCount === 1 ? USER_MESSAGES.REACTIVATE_SUCCESS_SINGLE : USER_MESSAGES.REACTIVATE_SUCCESS_MULTIPLE(result.successCount));
      } else if (result.successCount > 0) {
        showSnackbar('warning', USER_MESSAGES.REACTIVATE_PARTIAL(result.successCount, result.errorCount));
      } else {
        showSnackbar('error', USER_MESSAGES.REACTIVATE_ERROR);
      }
    } catch (error) {
      setOpenProgressSnackbar(false);
      showSnackbar('error', USER_MESSAGES.UNEXPECTED_ERROR);
    }
  };

  const handleUnlockUsers = async () => {
    if (gridState.selectedRowIds.length === 0) {
      showSnackbar('error', USER_MESSAGES.UNLOCK_NO_SELECTION);
      return;
    }

    setOpenProgressSnackbar(true);
    setProgressMessage(USER_MESSAGES.PROGRESS_UNLOCKING);

    try {
      const result = await unlockUsersMutation.mutateAsync({
        userIds: gridState.selectedRowIds,
        onProgress: p => setProgress(p.percent),
      });

      setOpenProgressSnackbar(false);
      gridState.clearSelection();

      if (result.errorCount === 0) {
        showSnackbar('success', result.successCount === 1 ? USER_MESSAGES.UNLOCK_SUCCESS_SINGLE : USER_MESSAGES.UNLOCK_SUCCESS_MULTIPLE(result.successCount));
      } else if (result.successCount > 0) {
        showSnackbar('warning', USER_MESSAGES.UNLOCK_PARTIAL(result.successCount, result.errorCount));
      } else {
        showSnackbar('error', USER_MESSAGES.UNLOCK_ERROR);
      }
    } catch (error) {
      setOpenProgressSnackbar(false);
      showSnackbar('error', USER_MESSAGES.UNEXPECTED_ERROR);
    }
  };

  const handleResendActivationEmail = async () => {
    if (gridState.selectedRowIds.length === 0) {
      showSnackbar('error', USER_MESSAGES.RESEND_NO_SELECTION);
      return;
    }

    setOpenProgressSnackbar(true);
    setProgressMessage(USER_MESSAGES.PROGRESS_RESENDING);

    try {
      const result = await resendActivationMutation.mutateAsync({
        userIds: gridState.selectedRowIds,
        onProgress: p => setProgress(p.percent),
      });

      setOpenProgressSnackbar(false);
      gridState.clearSelection();

      if (result.errorCount === 0) {
        showSnackbar('success', result.successCount === 1 ? USER_MESSAGES.RESEND_SUCCESS_SINGLE : USER_MESSAGES.RESEND_SUCCESS_MULTIPLE(result.successCount));
      } else if (result.successCount > 0) {
        showSnackbar('warning', USER_MESSAGES.RESEND_PARTIAL(result.successCount, result.errorCount));
      } else {
        showSnackbar('error', USER_MESSAGES.RESEND_ERROR);
      }
    } catch (error) {
      setOpenProgressSnackbar(false);
      showSnackbar('error', USER_MESSAGES.UNEXPECTED_ERROR);
    }
  };

  const handleResetUserPasswords = async () => {
    if (gridState.selectedRowIds.length === 0) {
      showSnackbar('error', USER_MESSAGES.PASSWORD_RESET_NO_SELECTION);
      return;
    }

    const selectedUsers = allUsersList
      .filter(user => gridState.selectedRowIds.includes(user.id))
      .map(user => ({ email: user.email, tenantId: currentUser?.tenantId || '' }));

    setOpenProgressSnackbar(true);
    setProgressMessage('Sending password reset emails...');

    try {
      const result = await resetPasswordsMutation.mutateAsync({
        users: selectedUsers,
        onProgress: p => setProgress(p.percent),
      });

      setOpenProgressSnackbar(false);
      gridState.clearSelection();

      if (result.errorCount === 0) {
        showSnackbar('success', result.successCount === 1 ? USER_MESSAGES.PASSWORD_RESET_SUCCESS_SINGLE : USER_MESSAGES.PASSWORD_RESET_SUCCESS_MULTIPLE(result.successCount));
      } else if (result.successCount > 0) {
        showSnackbar('warning', USER_MESSAGES.PASSWORD_RESET_PARTIAL(result.successCount, result.errorCount));
      } else {
        showSnackbar('error', USER_MESSAGES.PASSWORD_RESET_ERROR);
      }
    } catch (error) {
      setOpenProgressSnackbar(false);
      showSnackbar('error', USER_MESSAGES.UNEXPECTED_ERROR);
    }
  };

  // ========== Export Handler ==========
  const handleExport = async (format: 'CSV' | 'Print' = 'CSV') => {
    try {
      const timestamp = formatExportTimestamp();
      const fileName = `Users Export - ${timestamp}`;

      await logExportMutation.mutateAsync(format);

      if (format === 'CSV') {
        apiRef.current.exportDataAsCsv({
          fileName,
          includeHeaders: true,
          includeColumnGroupsHeaders: false,
          allColumns: false,
          fields: ['fullName', 'email', 'role', 'status', 'lastLoginAt', 'jobTitle', 'team', 'createdAt'],
          delimiter: ',',
          utf8WithBom: true,
        });
        showSnackbar('success', USER_MESSAGES.EXPORT_SUCCESS);
      } else if (format === 'Print') {
        apiRef.current.exportDataAsPrint({
          fileName,
          allColumns: false,
          fields: ['fullName', 'email', 'role', 'status', 'lastLoginAt', 'jobTitle', 'team', 'createdAt'],
        });
        showSnackbar('success', 'Print preview opened successfully');
      }
    } catch (error) {
      showSnackbar('error', USER_MESSAGES.EXPORT_ERROR);
    }
  };

  // ========== Bulk Creation Drawer ==========
  const BulkCreationDrawerOpen = useCallback(() => setOpenBulkCreationDrawer(true), []);
  const BulkCreationDrawerClose = useCallback(async () => {
    setOpenBulkCreationDrawer(false);
    invalidateUserGrid();
  }, [invalidateUserGrid]);

  const handleSaveHandlerReady = useCallback((saveHandler: () => void) => {
    setBulkSaveHandler(() => saveHandler);
  }, []);

  const triggerSaveBulkData = useCallback(() => {
    if (bulkSaveHandler) {
      bulkSaveHandler();
    }
  }, [bulkSaveHandler]);

  // ========== Multi-select Actions ==========
  const getMultiSelectActions = useCallback(() => {
    if (gridState.selectedRowIds.length === 0) return [];

    const selectedUsers = allUsersList.filter(user => gridState.selectedRowIds.includes(user.id));
    if (selectedUsers.length === 0) return [];

    const actions: Array<{ text: string; onClick: () => void }> = [];
    const statusCounts = selectedUsers.reduce((acc, user) => {
      acc[user.statusId] = (acc[user.statusId] || 0) + 1;
      return acc;
    }, {} as Record<number, number>);

    const hasAllSameStatus = Object.keys(statusCounts).length === 1;
    const commonStatusId = hasAllSameStatus ? parseInt(Object.keys(statusCounts)[0]) : null;

    // Restrict status-transition actions to homogeneous selections to prevent invalid mixed-state operations.
    if (hasAllSameStatus && commonStatusId === UserStatus.PendingActivation) {
      actions.push({ text: 'Resend Activation Email', onClick: () => { handleClose(); dialogs.openDialogFor('resend-activation'); } });
    }
    if (hasAllSameStatus && commonStatusId === UserStatus.Active) {
      actions.push({ text: 'Deactivate', onClick: () => { handleClose(); dialogs.openDialogFor('deactivate'); } });
    }
    if (hasAllSameStatus && commonStatusId === UserStatus.Disabled) {
      actions.push({ text: 'Reactivate', onClick: () => { handleClose(); dialogs.openDialogFor('reactivate'); } });
    }
    if (hasAllSameStatus && commonStatusId === UserStatus.Locked) {
      actions.push({ text: 'Unlock', onClick: () => { handleClose(); dialogs.openDialogFor('unlock'); } });
    }

    // Password resets are intentionally limited to active/pending users and system admins only.
    const eligibleForPasswordReset = selectedUsers.every(user => user.statusId === UserStatus.Active || user.statusId === UserStatus.PendingActivation);
    if (eligibleForPasswordReset && isCurrentUserSystemAdmin) {
      actions.push({ text: 'Reset Password', onClick: () => { handleClose(); dialogs.openDialogFor('password-reset'); } });
    }

    return actions;
  }, [gridState.selectedRowIds, allUsersList, isCurrentUserSystemAdmin, handleClose, dialogs]);

  // Check if all selected users can be deleted (for trash button visibility)
  const canDeleteSelected = useMemo(() => {
    if (gridState.selectedRowIds.length === 0) return false;
    return allUsersList
      .filter(user => gridState.selectedRowIds.includes(user.id))
      .every(user => user.statusId === UserStatus.Disabled || user.statusId === UserStatus.Locked);
  }, [gridState.selectedRowIds, allUsersList]);

  return (
    <AdminPermissionGuard>
      {/* Statistics Widget Cards */}
      <UserStatsWidgets
        stats={userStats || null}
        selectedWidget={gridState.selectedWidget as any}
        onWidgetClick={handleWidgetClick}
      />

      {/* Users Data Grid */}
      <Card
        sx={{
          marginTop: 0,
          borderRadius: 2,
          boxShadow: 0,
          border: theme => `1px solid ${theme.palette.divider}`,
        }}
      >
        <div style={{ height: 'calc(100dvh - 240px)' }}>
          <StyledDataGrid
            apiRef={apiRef}
            rows={allUsersList}
            columns={columns}
            density={gridState.density}
            onDensityChange={(newDensity: GridDensity) => gridState.setDensity(newDensity)}
            sx={dataGridStylesListView}
            initialState={{
              columns: {
                columnVisibilityModel: {
                  email: false,
                  phoneNo: false,
                  updatedAt: false,
                },
              },
            }}
            pagination
            paginationMode="server"
            paginationModel={gridState.paginationModel}
            onPaginationModelChange={handlePaginationModelChange}
            sortingMode="server"
            sortModel={gridState.sortModel}
            onSortModelChange={handleSortModelChange}
            filterMode="server"
            filterModel={gridState.filterModel}
            onFilterModelChange={handleFilterChange}
            loading={isDataLoading}
            rowCount={rowCount}
            getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
            pageSizeOptions={[100, 250, 500]}
            checkboxSelection
            disableRowSelectionOnClick
            disableAggregation
            getRowHeight={() => 'auto'}
            disableRowGrouping
            slots={{
              toolbar: CustomToolbar,
              noRowsOverlay: CustomNoRowsOverlay,
              noResultsOverlay: CustomNoResultOverlay,
            }}
            slotProps={{
              filterPanel: {
                filterFormProps: {},
              },
              logicOperators: [GridLogicOperator.And, GridLogicOperator.Or],
              panel: {
                anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
                placement: 'bottom-end',
              },
              toolbar: {
                setColumnsButtonEl,
                setFilterButtonEl,
                setFilterActive,
                loadingState: isDataLoading,
                showFilterButton: true,
                showCustomFilterButton: false,
                appliedFilterCount: gridState.appliedFilterCount,
                resetFilters: gridState.resetFilters,
                isFiltering: gridState.isFiltering,
                showInviteButton: false,
                showSearchBar: true,
                searchPlaceholder: 'Search name or email address',
                enableRealTimeFiltering: false, // Must be false for server-side search to work
                onSearchSubmit: handleSearchSubmit,
                showCustomMenuButton: false,
                showCustomGroupButton: true,
                customGroupButtonProps: {
                  buttonText: 'Create',
                  startIcon: faPlus,
                  buttonVariant: 'contained',
                  onButtonClick: () => router.push(paths.dashboard.users.createUser.index),
                  menuItems: [
                    {
                      icon: faUser,
                      title: 'Single User',
                      text: 'Set up a single user account',
                      onClick: () => router.push(paths.dashboard.users.createUser.index),
                    },
                    {
                      icon: faUsers,
                      title: 'Bulk Users',
                      text: 'Set up accounts for multiple users',
                      onClick: BulkCreationDrawerOpen,
                    },
                  ],
                },
                RowSelectionModel: gridState.hasSelection,
                showEllipsisButton: false,
                showEllipsisMenuButton: false,
                menuItems: getMultiSelectActions(),
                showButtonOnSelect: gridState.hasSelection && getMultiSelectActions().length > 0,
                customButtonIcon: faEllipsisStrokeVertical,
                customButtonText: 'Actions',
                onCustomButtonClick: (event: React.MouseEvent<HTMLButtonElement>) => {
                  setAnchorMultiSelectBtn(event.currentTarget);
                },
                showTrashButton: canDeleteSelected,
                onTrashButtonClick: () => dialogs.openDialogFor('delete'),
                showExportButton: true,
                onExportButtonClick: (event: React.MouseEvent<HTMLButtonElement>) => setExportAnchorEl(event.currentTarget),
                exportButtonText: 'Export',
                exportButtonIcon: faDownload,
                showCustomChecklistButton: true,
                customChecklistButtonProps: {
                  buttonText: 'Last Active',
                  endIcon: faAngleDown,
                  buttonColor: 'inherit',
                  buttonVariant: 'text',
                  selectedValue: gridState.selectedLastActiveFilter,
                  menuItems: [
                    { title: 'None', value: '', onClick: () => handleLastActiveFilter() },
                    { title: 'Today', value: 'today', onClick: () => handleLastActiveFilter('today') },
                    { title: 'Yesterday', value: 'yesterday', onClick: () => handleLastActiveFilter('yesterday') },
                    { title: 'Last 7 days', value: 'last7Days', onClick: () => handleLastActiveFilter('last7Days') },
                    { title: 'Last 14 days', value: 'last14Days', onClick: () => handleLastActiveFilter('last14Days') },
                    { title: 'Last 30 days', value: 'last30Days', onClick: () => handleLastActiveFilter('last30Days') },
                  ],
                },
              } as any,
              columnsPanel: {
                sx: {
                  [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]: {
                    display: 'none',
                  },
                },
              },
            }}
            rowSelectionModel={gridState.selectedRowIds}
            onRowSelectionModelChange={(newRowSelectionModel: string | any[]) => {
              gridState.setSelectedRowIds(newRowSelectionModel as string[]);
            }}
          />
        </div>
      </Card>

      {/* Multi-select Actions Menu */}
      <UserActionsMenu
        anchorEl={anchorMultiSelectBtn}
        open={Boolean(anchorMultiSelectBtn)}
        onClose={handleClose}
        selectedUserIds={gridState.selectedRowIds}
        allUsers={allUsersList}
        isCurrentUserSystemAdmin={isCurrentUserSystemAdmin}
        onOpenDialog={dialogs.openDialogFor}
      />

      {/* Export Menu */}
      <Menu
        id="export-options-menu"
        anchorEl={exportAnchorEl}
        open={Boolean(exportAnchorEl)}
        onClose={handleExportMenuClose}
        MenuListProps={{ 'aria-labelledby': 'export-options-menu' }}
      >
        <MenuItem onClick={() => { handleExport('CSV'); handleExportMenuClose(); }}>
          <FontAwesomeIcon icon={faDownload} style={{ marginRight: '8px' }} />
          Export
        </MenuItem>
        <MenuItem onClick={() => { handleExport('Print'); handleExportMenuClose(); }}>
          <FontAwesomeIcon icon={faArrowsRotate} style={{ marginRight: '8px' }} />
          Print
        </MenuItem>
      </Menu>

      {/* Confirmation Dialogs */}
      <UserConfirmationDialogs
        openDialog={dialogs.openDialog}
        isRowLevel={dialogs.isRowLevel}
        onClose={dialogs.closeDialog}
        selectedUserIds={gridState.selectedRowIds}
        allUsers={allUsersList}
        onDelete={handleDeleteUsers}
        onDeleteIndividual={handleDeleteIndividualUser}
        onDeactivate={handleDeactivateUsers}
        onReactivate={handleReactivateUsers}
        onResendActivation={handleResendActivationEmail}
        onPasswordReset={handleResetUserPasswords}
        onUnlock={handleUnlockUsers}
      />

      {/* Bulk Creation Drawer */}
      <CustomDrawer
        isOpen={openBulkCreationDrawer}
        onClose={BulkCreationDrawerClose}
        title="Users"
        subTitle="Bulk Creation"
        showComponent={false}
        fullWidthDrawer={true}
        actionButton={
          <>
            <Button id="save-btn-slider-save" variant="contained" disabled={isBulkSaveDisabled} onClick={triggerSaveBulkData}>
              Create
            </Button>
            <Button onClick={BulkCreationDrawerClose} variant="text" sx={{ color: 'inherit' }}>
              Close
            </Button>
          </>
        }
        content={
          <Scrollbar sx={{ maxHeight: 'calc(100dvh - 115px)' }}>
            <BulkCreationDrawer onSaveStatusChange={setIsBulkSaveDisabled} onSaveHandlerReady={handleSaveHandlerReady} onClose={BulkCreationDrawerClose} />
          </Scrollbar>
        }
      />

      {/* Progress Snackbar */}
      <Snackbar
        open={openProgressSnackbar}
        onClose={() => setOpenProgressSnackbar(false)}
        autoHideDuration={null}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        sx={{
          '& .MuiSnackbarContent-root': {
            backgroundColor: theme.palette.warning.main,
            color: 'white',
          },
        }}
      >
        <SnackbarContent
          message={
            <Box sx={{ width: '100%', minWidth: 200 }}>
              <Typography variant="body1" sx={{ mb: 1, color: 'white' }}>
                {progressMessage} {Math.round(progress)}%
              </Typography>
              <LinearProgress
                variant="determinate"
                value={progress}
                sx={{
                  '& .MuiLinearProgress-bar': { backgroundColor: 'white' },
                  '& .MuiLinearProgress-root': { backgroundColor: 'rgba(255, 255, 255, 0.3)' },
                }}
              />
            </Box>
          }
          action={
            <IconButton size="small" aria-label="close" color="inherit" onClick={() => setOpenProgressSnackbar(false)}>
              <SvgIcon>
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
              </SvgIcon>
            </IconButton>
          }
        />
      </Snackbar>
    </AdminPermissionGuard>
  );
};

export default Page;
