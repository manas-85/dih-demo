'use client';

import React, { useMemo } from 'react';
import { Box, IconButton, Menu, MenuItem, Skeleton, Typography } from '@mui/material';
import { GridColDef, GridDensity } from '@mui/x-data-grid-pro';
import { faEllipsisStrokeVertical } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import dayjs from 'dayjs';
import { SeverityPill } from 'src/components/severity-pill';
import { convertHexToRGBA } from 'src/custom-components/reusable-functions/functions';
import { UserGridDTO, UserStatus } from '@/types/user';
import { UserDialogType } from '@/lib/hooks/use-user-dialogs';
import { getRowLevelActions, ActionItem } from './user-actions-menu';
import { paths } from 'src/paths';

/**
 * Filter options for status column
 */
interface FilterOption {
  value: string;
  label: string;
}

interface UseUserColumnsParams {
  /**
   * Whether data is currently loading
   */
  isLoading: boolean;
  /**
   * Current grid density
   */
  density: GridDensity;
  /**
   * Function to get filter options for a field
   */
  getFilterOptions: (field: string) => FilterOption[];
  /**
   * Whether current user is system admin (for password reset action)
   */
  isCurrentUserSystemAdmin: boolean;
  /**
   * Handler to set selected row IDs
   */
  setSelectedRowIds: (ids: string[]) => void;
  /**
   * Handler to open a dialog
   */
  openDialogFor: (type: UserDialogType, isRowLevel?: boolean) => void;
  /**
   * Router push function for navigation
   */
  navigateTo: (path: string) => void;
}

interface RowActionsState {
  anchorEl: HTMLElement | null;
  userId: string | null;
}

/**
 * Hook to generate user grid column definitions
 *
 * @example
 * const columns = useUserColumns({
 *   isLoading,
 *   density,
 *   getFilterOptions,
 *   isCurrentUserSystemAdmin,
 *   setSelectedRowIds,
 *   openDialogFor: dialogs.openDialogFor,
 *   navigateTo: router.push,
 * });
 */
export function useUserColumns({
  isLoading,
  density,
  getFilterOptions,
  isCurrentUserSystemAdmin,
  setSelectedRowIds,
  openDialogFor,
  navigateTo,
}: UseUserColumnsParams): GridColDef[] {
  return useMemo(
    (): GridColDef[] => [
      {
        field: 'fullName',
        flex: 1,
        headerName: 'Name',
        hideable: false,
        sortable: true,
        minWidth: 150,
        renderCell: (params: any) => (
          <>
            {isLoading ? (
              <Skeleton width={30} height={30} animation="wave" variant="rounded" />
            ) : (
              <Box sx={{ py: 1 }}>
                <Typography
                  variant="body1"
                  sx={{
                    fontWeight: 500,
                    textOverflow: 'ellipsis',
                    overflow: 'hidden',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {`${params?.row?.fullName || '--'} `}
                </Typography>
                {density !== 'compact' && (
                  <Typography
                    variant="subtitle2"
                    color="text.secondary"
                    sx={{
                      mt: 0.5,
                      textOverflow: 'ellipsis',
                      overflow: 'hidden',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {params?.row?.email}
                  </Typography>
                )}
              </Box>
            )}
          </>
        ),
        type: 'string',
      },
      {
        field: 'role',
        headerName: 'Role',
        type: 'string',
        flex: 1,
        display: 'flex',
        minWidth: 150,
        hideable: false,
        sortable: true,
        renderCell: params => (
          <>
            {isLoading ? (
              <Skeleton width={30} height={30} animation="wave" variant="rounded" />
            ) : (
              <Box display="flex" alignItems="center" justifyContent="flex-start" height="100%">
                {params?.value || '--'}
              </Box>
            )}
          </>
        ),
      },
      {
        sortable: true,
        field: 'status',
        headerName: 'Status',
        flex: 1,
        display: 'flex',
        hideable: false,
        minWidth: 160,
        type: 'singleSelect',
        valueOptions: getFilterOptions('status'),
        renderCell: (params: any) => {
          let color: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success';
          let isDeactivated = false;

          switch (params.value) {
            case 'Active':
              color = 'success';
              break;
            case 'In Progress':
              color = 'primary';
              break;
            case 'Pending Activation':
              color = 'warning';
              break;
            case 'Deactivated':
              color = 'secondary';
              isDeactivated = true;
              break;
            case 'Disabled':
              color = 'error';
              break;
            case 'Locked':
              color = 'error';
              break;
            default:
              color = 'secondary';
          }

          return (
            <>
              {isLoading ? (
                <Skeleton animation="wave" variant="rounded" width={80} />
              ) : (
                <>
                  {params?.value ? (
                    <SeverityPill
                      sx={theme => ({
                        color: isDeactivated ? theme.palette.grey[600] : theme.palette[color].main,
                        backgroundColor: isDeactivated
                          ? theme.palette.mode === 'dark'
                            ? 'transparent'
                            : convertHexToRGBA(theme.palette.grey[400], 0.2)
                          : theme.palette.mode === 'dark'
                            ? 'transparent'
                            : convertHexToRGBA(theme.palette[color].main, 0.2),
                        borderColor: isDeactivated ? theme.palette.grey[400] : theme.palette[color].main,
                        borderStyle: 'solid',
                        borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                      })}
                    >
                      {params?.value}
                    </SeverityPill>
                  ) : (
                    <Box display="flex" alignItems="center" justifyContent="flex-start" height="100%">
                      {params?.value || '--'}
                    </Box>
                  )}
                </>
              )}
            </>
          );
        },
      },
      {
        field: 'lastLoginAt',
        headerName: 'Last Active',
        flex: 1,
        sortable: true,
        display: 'flex',
        hideable: false,
        minWidth: 150,
        type: 'dateTime',
        valueGetter: params => {
          if (!params) return null;
          const date = new Date(params);
          return isNaN(date.getTime()) ? null : date;
        },
        renderCell: params => (
          <>
            {isLoading ? (
              <Skeleton width={30} height={30} animation="wave" variant="rounded" />
            ) : (
              <Box display="flex" alignItems="center" justifyContent="flex-start" height="100%">
                {params?.value && dayjs(params.value).isValid() ? dayjs(params.value).format('YYYY-MMM-DD h:mm A') : '--'}
              </Box>
            )}
          </>
        ),
      },
      {
        field: 'jobTitle',
        headerName: 'Job Title',
        flex: 1,
        display: 'flex',
        hideable: true,
        minWidth: 150,
        type: 'string',
        sortable: true,
        renderCell: params => (
          <>
            {isLoading ? (
              <Skeleton width={30} height={30} animation="wave" variant="rounded" />
            ) : (
              <Box display="flex" alignItems="center" justifyContent="flex-start" height="100%">
                {params?.value || '--'}
              </Box>
            )}
          </>
        ),
      },
      {
        field: 'team',
        headerName: 'Team',
        flex: 1,
        display: 'flex',
        sortable: true,
        hideable: true,
        minWidth: 150,
        type: 'string',
        renderCell: params => (
          <>
            {isLoading ? (
              <Skeleton width={30} height={30} animation="wave" variant="rounded" />
            ) : (
              <Box display="flex" alignItems="center" justifyContent="flex-start" height="100%">
                {params?.value || '--'}
              </Box>
            )}
          </>
        ),
      },
      {
        field: 'createdAt',
        headerName: 'Created Date',
        flex: 1,
        display: 'flex',
        hideable: true,
        minWidth: 150,
        sortable: true,
        type: 'dateTime',
        valueGetter: params => {
          if (!params) return null;
          const date = new Date(params);
          return isNaN(date.getTime()) ? null : date;
        },
        renderCell: params => (
          <>
            {isLoading ? (
              <Skeleton width={30} height={30} animation="wave" variant="rounded" />
            ) : (
              <Box display="flex" alignItems="center" justifyContent="flex-start" height="100%">
                {params?.value && dayjs(params.value).isValid() ? dayjs(params.value).format('YYYY-MMM-DD h:mm A') : '--'}
              </Box>
            )}
          </>
        ),
      },
      // Hidden filterable columns - never visible but available in filters
      {
        field: 'email',
        filterable: true,
        headerName: 'Email',
        hideable: false,
        sortable: true,
        type: 'string',
      },
      {
        field: 'phoneNo',
        filterable: true,
        headerName: 'Phone Number',
        hideable: false,
        sortable: true,
        type: 'string',
      },
      {
        field: 'updatedAt',
        filterable: true,
        headerName: 'Updated At',
        hideable: false,
        sortable: true,
        type: 'dateTime',
        valueGetter: params => {
          if (!params) return null;
          const date = new Date(params);
          return isNaN(date.getTime()) ? null : date;
        },
      },
      {
        field: 'actions',
        headerName: '',
        flex: 0.1,
        display: 'flex',
        hideable: false,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        minWidth: 60,
        align: 'center',
        renderCell: (params: any) => {
          const user: UserGridDTO = params.row;

          const actions = getRowLevelActions(
            user,
            isCurrentUserSystemAdmin,
            (type: UserDialogType) => {
              setSelectedRowIds([user.id]);
              openDialogFor(type, true);
            },
            () => {
              navigateTo(`${paths.dashboard.users.userDetails.index}?userId=${user.id}`);
            }
          );

          if (actions.length === 0) {
            return null;
          }

          return (
            <>
              {isLoading ? (
                <Skeleton width={30} height={30} animation="wave" variant="rounded" />
              ) : (
                <RowActionsButton user={user} actions={actions} />
              )}
            </>
          );
        },
      },
    ],
    [isLoading, density, getFilterOptions, isCurrentUserSystemAdmin, setSelectedRowIds, openDialogFor, navigateTo]
  );
}

/**
 * Row actions button component with dropdown menu
 */
function RowActionsButton({ user, actions }: { user: UserGridDTO; actions: ActionItem[] }) {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleAction = (action: ActionItem) => {
    handleClose();
    action.onClick();
  };

  return (
    <>
      <IconButton
        aria-label="user-actions"
        sx={{
          width: '34px',
          opacity: 0,
          transition: 'opacity 0.2s ease-in-out',
          '&:hover': {
            opacity: 1,
          },
          '.MuiDataGrid-row:hover &': {
            opacity: 1,
          },
        }}
        onClick={handleClick}
      >
        <FontAwesomeIcon icon={faEllipsisStrokeVertical} />
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        MenuListProps={{
          'aria-labelledby': `user-actions-${user.id}`,
        }}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        {actions.map((action, index) => (
          <MenuItem key={index} onClick={() => handleAction(action)}>
            {action.text}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
