'use client';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import Tooltip from '@mui/material/Tooltip';
import Fade from '@mui/material/Fade';
import Typography from '@mui/material/Typography';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GridColDef, GridDensity, GridRenderCellParams, useGridApiRef } from '@mui/x-data-grid-pro';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowsRotate, faDownload, faEllipsisStrokeVertical, faPlus, faTrash } from '@fortawesome/pro-light-svg-icons';
import { paths } from 'src/paths';
import { useRouter } from 'src/lib/hooks/use-router';
import { useUI } from 'src/lib/hooks/use-ui';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import {
  StyledDataGrid,
  CustomNoResultOverlay,
  formatCustomCompleteDate,
  formatCustomTime,
  formatExportTimestamp,
} from 'src/custom-components/reusable-functions/functions';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { AdminPermissionGuard } from 'src/components/guards/admin-permission-guard';
import RoleDetailDrawer, { RoleDetailDrawerRef } from 'src/sections/dashboard/roles/role-detail-drawer';
import { rolesApi } from 'src/app/api/roles';
import { RoleDTO } from '@/types/role';
import useDateTimeFormats from '@/custom-hooks/useDateTimeFormats';
import { RoleStatsWidgets } from '@/sections/dashboard/roles/role-stats-widgets';
import { RoleEmptyState } from '@/sections/dashboard/roles/role-empty-state';

/**
 * Module: Roles Listing Page
 * Renders the roles management grid with bulk actions, export, and role-level navigation.
 * Coordinates DataGrid interactions with role API operations and drawer-based detail views.
 */
const ellipsisStyle = { overflow: 'hidden', textOverflow: 'ellipsis' } as const;

/**
 * Displays the roles list with selection-based actions and contextual row actions.
 * Integrates MUI DataGrid, role APIs, and shared UI feedback (snackbar/dialog/drawer).
 */
const Page = () => {
  // ── Grid, Routing, and Shared UI ─────────────────────────
  const apiRef = useGridApiRef();
  const router = useRouter();
  const loading = useLoadingDelay(1000);
  const { showSnackbar } = useUI();
  const [isDialogOpen, setDialogOpen] = useState(false);

  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = useState(true);
  const [filterButtonEl, setFilterButtonEl] = useState<HTMLButtonElement | null>(null);

  // const [storedDateFormat] = useState(() => (typeof window !== 'undefined' ? localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)' : 'USA (MM/DD/YYYY)'));

  const { dateFormat: storedDateFormat, timeFormat: storedTimeFormat } = useDateTimeFormats();

  const [roles, setRoles] = useState<RoleDTO[]>([]);
  const [isFetching, setIsFetching] = useState(true);
  const [isRowLevelAction, setRowLevelAction] = useState(false);
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);
  const [rowSelectionModel, setRowSelectionModel] = useState(false);
  const [density, setDensity] = useState<GridDensity>('standard');
  const [exportAnchorEl, setExportAnchorEl] = useState<null | HTMLElement>(null);

  const [anchorRoleMenu, setAnchorRoleMenu] = useState<HTMLElement | null>(null);
  const openRoleMenu = Boolean(anchorRoleMenu);

  // Imperative bridge for opening drawer tabs from grid chips.
  const drawerRef = useRef<RoleDetailDrawerRef>(null);

  const handleChipClick = useCallback((roleId: string, roleName: string, type: 'permissions' | 'users') => {
    drawerRef.current?.open(roleId, roleName, type);
  }, []);

  const fetchRoles = useCallback(async () => {
    try {
      setIsFetching(true);
      const data = await rolesApi.getRoles();
      setRoles(data);
    } catch {
      showSnackbar('error', 'Failed to fetch roles');
    } finally {
      setIsFetching(false);
    }
  }, [showSnackbar]);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  // Keep pagination hidden for small datasets to reduce toolbar/control noise.
  const showPagination = roles.length >= 100;

  // ── Dialog and Row Action State ──────────────────────────
  const handleDialogClose = () => {
    setDialogOpen(false);
    // Delay cleanup to avoid visual state jumps while the dialog close animation completes.
    setTimeout(() => {
      setRowLevelAction(false);
      setSelectedRoleId(null);
    }, 1000);
  };

  const handleRoleMenuBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: string) => {
    setAnchorRoleMenu(event.currentTarget);
    setSelectedRoleId(rowId);
  };

  const handleClose = () => {
    setAnchorRoleMenu(null);
  };

  // ── Delete Workflows (Row + Bulk) ────────────────────────
  const handleDeleteRole = async () => {
    try {
      if (isRowLevelAction && selectedRoleId) {
        await rolesApi.deleteRole(selectedRoleId);
        showSnackbar('success', 'Role deleted successfully');
      } else if (selectedRowIds.length > 0) {
        // Preserve successful deletions even if some requests fail, then report partial failure.
        const results = await Promise.allSettled(selectedRowIds.map(id => rolesApi.deleteRole(id)));
        const failed = results.filter(r => r.status === 'rejected');
        if (failed.length === 0) {
          showSnackbar('success', 'Role(s) deleted successfully');
        } else if (failed.length < selectedRowIds.length) {
          showSnackbar('warning', `${failed.length} role(s) failed to delete`);
        } else {
          showSnackbar('error', 'Failed to delete role(s)');
        }
      }
      fetchRoles();
    } catch {
      showSnackbar('error', 'Failed to delete role(s)');
    } finally {
      setDialogOpen(false);
      setSelectedRowIds([]);
      setTimeout(() => {
        setRowLevelAction(false);
        setSelectedRoleId(null);
      }, 1000);
    }
  };

  const isLoading = loading || isFetching;

  // ── Toolbar and Export Actions ───────────────────────────
  const handleCreateButtonClick = useCallback(() => {
    router.push(paths.dashboard.users.createRole.index);
  }, [router]);

  const handleExportMenuClose = useCallback(() => {
    setExportAnchorEl(null);
  }, []);

  const handleExport = useCallback(
    async (format: 'CSV' | 'Print' = 'CSV') => {
      try {
        const timestamp = formatExportTimestamp();
        const fileName = `Roles Export - ${timestamp}`;
        // Limit exports to business-facing fields and exclude internal/action columns.
        const fields = ['name', 'description', 'permissionCount', 'userCount', 'createdAt', 'updatedAt'];

        if (format === 'CSV') {
          apiRef.current.exportDataAsCsv({
            fileName,
            includeHeaders: true,
            includeColumnGroupsHeaders: false,
            allColumns: false,
            fields,
            delimiter: ',',
            utf8WithBom: true,
          });
          showSnackbar('success', 'Roles exported successfully');
          return;
        }

        apiRef.current.exportDataAsPrint({
          fileName,
          allColumns: false,
          fields,
        });
        showSnackbar('success', 'Print preview opened successfully');
      } catch {
        showSnackbar('error', 'Failed to export roles');
      }
    },
    [apiRef, showSnackbar]
  );

  const handleRowSelectionModelChange = useCallback((newRowSelectionModel: any) => {
    setSelectedRowIds(newRowSelectionModel as string[]);
    // Toolbar expects a simple "has selection" flag for bulk-action button visibility.
    setRowSelectionModel(newRowSelectionModel.length > 0);
  }, []);

  // ── Date/Time Formatting ─────────────────────────────────
  const formatDateTimeDisplay = useCallback(
    (value: string | undefined) => {
      if (!value) return '—';

      const dateObj = new Date(value);
      if (isNaN(dateObj.getTime())) return '—';

      const formattedDate = formatCustomCompleteDate(dateObj, storedDateFormat);
      const localeTime = dateObj.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      });
      const formattedTime = formatCustomTime(localeTime, storedTimeFormat);

      return `${formattedDate} - ${formattedTime}`;
    },
    [storedDateFormat, storedTimeFormat]
  );

  // ── Grid Columns ──────────────────────────────────────────
  const columns: GridColDef[] = useMemo(
    () => [
      {
        field: 'name',
        headerName: 'Role Name',
        minWidth: 160,
        flex: 0.5,
        display: 'flex',
        renderHeader: () => (
          <>
            {isLoading ? (
              <Skeleton animation='wave' variant='rounded' width={250} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                ROLE NAME
              </Typography>
            )}
          </>
        ),
        renderCell: (params: GridRenderCellParams) => (
          <>
            {isLoading ? (
              <Skeleton animation='wave' variant='rounded' width={200} />
            ) : (
              <Box
                sx={{
                  '& a': {
                    color: 'text.primary',
                    textDecoration: 'none',
                    fontWeight: '500',
                    '&:hover': { textDecoration: 'underline' },
                  },
                }}
              >
                <Link href={`${paths.dashboard.users.createRole.index}?roleId=${params.row.id}`}>{params.value}</Link>
              </Box>
            )}
          </>
        ),
      },
      {
        field: 'description',
        headerName: 'Description',
        type: 'string',
        editable: false,
        minWidth: 300,
        flex: 0.5,
        display: 'flex',
        renderHeader: () => (
          <>
            {isLoading ? (
              <Skeleton animation='wave' variant='rounded' width={200} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                DESCRIPTION
              </Typography>
            )}
          </>
        ),
        renderCell: (params: GridRenderCellParams) => (
          <>
            {isLoading ? (
              <Skeleton animation='wave' variant='rounded' width={180} />
            ) : (
              <Tooltip title={params.value}>
                <span style={ellipsisStyle}>{params.value}</span>
              </Tooltip>
            )}
          </>
        ),
      },
      {
        field: 'permissionCount',
        headerName: 'Permissions',
        type: 'number',
        editable: false,
        minWidth: 140,
        flex: 0.3,
        align: 'left',
        headerAlign: 'left',
        display: 'flex',
        renderHeader: () => (
          <>
            {isLoading ? (
              <Skeleton animation='wave' variant='rounded' width={150} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                PERMISSIONS
              </Typography>
            )}
          </>
        ),
        renderCell: (params: GridRenderCellParams) => (
          <>
            {isLoading ? (
              <Skeleton animation='wave' variant='rounded' width={130} />
            ) : (
              <Chip
                label={`${params.value ?? 0} Permissions`}
                size='small'
                variant='outlined'
                clickable
                onClick={() => handleChipClick(params.row.id, params.row.name, 'permissions')}
              />
            )}
          </>
        ),
      },
      {
        field: 'userCount',
        headerName: 'User Counts',
        type: 'number',
        editable: false,
        minWidth: 140,
        flex: 0.3,
        align: 'left',
        headerAlign: 'left',
        display: 'flex',
        renderHeader: () => (
          <>
            {isLoading ? (
              <Skeleton animation='wave' variant='rounded' width={150} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                USER COUNTS
              </Typography>
            )}
          </>
        ),
        renderCell: (params: GridRenderCellParams) => (
          <>
            {isLoading ? (
              <Skeleton animation='wave' variant='rounded' width={130} />
            ) : (
              <Chip
                label={`${params.value ?? 0} Users`}
                size='small'
                variant='outlined'
                clickable
                onClick={() => handleChipClick(params.row.id, params.row.name, 'users')}
              />
            )}
          </>
        ),
      },
      {
        field: 'createdAt',
        headerName: 'Created At',
        type: 'string',
        editable: false,
        minWidth: 160,
        flex: 0.4,
        display: 'flex',
        renderHeader: () => (
          <>
            {isLoading ? (
              <Skeleton animation='wave' variant='rounded' width={200} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                CREATED AT
              </Typography>
            )}
          </>
        ),
        renderCell: (params: GridRenderCellParams) => (
          <>
            {isLoading ? (
              <Skeleton animation='wave' variant='rounded' width={180} />
            ) : (
              <Tooltip title={params.value ? formatDateTimeDisplay(params.value) : ''}>
                <span style={ellipsisStyle}>{formatDateTimeDisplay(params.value)}</span>
              </Tooltip>
            )}
          </>
        ),
      },
      {
        field: 'updatedAt',
        headerName: 'Updated At',
        type: 'string',
        editable: false,
        minWidth: 160,
        flex: 0.4,
        display: 'flex',
        renderHeader: () => (
          <>
            {isLoading ? (
              <Skeleton animation='wave' variant='rounded' width={200} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                UPDATED AT
              </Typography>
            )}
          </>
        ),
        renderCell: (params: GridRenderCellParams) => (
          <>
            {isLoading ? (
              <Skeleton animation='wave' variant='rounded' width={180} />
            ) : (
              <Tooltip title={params.value ? formatDateTimeDisplay(params.value) : ''}>
                <span style={ellipsisStyle}>{formatDateTimeDisplay(params.value)}</span>
              </Tooltip>
            )}
          </>
        ),
      },
      {
        field: 'Actions',
        filterable: false,
        hideable: false,
        headerName: '',
        type: 'string',
        editable: false,
        disableColumnMenu: true,
        sortable: false,
        minWidth: 60,
        maxWidth: 60,
        flex: 0.1,
        align: 'center',
        cellClassName: 'option-cell',
        display: 'flex',
        renderCell: (params: GridRenderCellParams) => (
          <>
            {isLoading ? (
              <Skeleton animation='wave' variant='rounded' width={30} height={30} />
            ) : (
              <IconButton
                aria-label='role-menu'
                sx={{ width: '34px' }}
                onClick={e => {
                  handleRoleMenuBtn(e, params.row.id);
                }}
              >
                <FontAwesomeIcon icon={faEllipsisStrokeVertical} fontSize='18px' />
              </IconButton>
            )}
          </>
        ),
      },
    ],
    [isLoading, formatDateTimeDisplay, handleChipClick]
  );

  // ── Render ────────────────────────────────────────────────
  return (
    <AdminPermissionGuard>
      <RoleStatsWidgets
        roles={roles}
        isLoading={isLoading}
      />
      <Fade in={!isLoading} timeout={400}>
        <Card sx={{ minHeight: 'calc(100dvh - 242px)' }}>
          <div style={{ height: 'calc(100dvh - 242px)' }}>
            <StyledDataGrid
            apiRef={apiRef}
            rows={roles}
            columns={columns}
            getRowId={(row: any) => row.id}
            getRowClassName={(params: any) => (params.id === selectedRoleId && openRoleMenu ? 'Mui-hovered' : '')}
            loading={isLoading}
            density={density}
            onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
            sx={dataGridStylesListView}
            pagination={showPagination}
            initialState={{
              pagination: {
                paginationModel: { pageSize: 100 },
              },
            }}
            pageSizeOptions={[25, 50, 100]}
            checkboxSelection
            disableRowSelectionOnClick
            disableAggregation
            disableRowGrouping
            // Keeps all rows mounted so dynamic row content behaves consistently during loading toggles.
            disableVirtualization
            slots={{
              toolbar: CustomToolbar,
              noRowsOverlay: () => <RoleEmptyState onCreateClick={handleCreateButtonClick} />,
              noResultsOverlay: CustomNoResultOverlay,
            }}
            slotProps={{
              panel: {
                anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
                placement: 'bottom-end',
              },
              toolbar: {
                setFilterButtonEl,
                setColumnsButtonEl,
                setFilterActive,
                loadingState: isLoading,
                showCreateButton: true,
                showFilterButton: true,
                buttonText: 'Create',
                singleButtonIcon: faPlus,
                onCreateButtonClick: handleCreateButtonClick,
                showExportButton: true,
                onExportButtonClick: (event: React.MouseEvent<HTMLButtonElement>) => setExportAnchorEl(event.currentTarget),
                RowSelectionModel: rowSelectionModel,
                onTrashButtonClick: () => {
                  setDialogOpen(true);
                },
                showEllipsisButton: false,
                showEllipsisMenuButton: false,
              } as any,
              columnsPanel: {
                sx: {
                  [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]: { display: 'none' },
                },
              },
            }}
            onRowSelectionModelChange={handleRowSelectionModelChange}
          />
          </div>
        </Card>
      </Fade>

      {/* ── Contextual Menus ─────────────────────────────────── */}
      <Menu id='role-menu' anchorEl={anchorRoleMenu} open={openRoleMenu} onClose={handleClose} MenuListProps={{ 'aria-labelledby': 'role-menu' }}>
        <MenuItem
          onClick={() => {
            handleClose();
            if (selectedRoleId) {
              router.push(`${paths.dashboard.users.createRole.index}?roleId=${selectedRoleId}`);
            }
          }}
        >
          Edit
        </MenuItem>
        <MenuItem
          onClick={() => {
            handleClose();
            if (selectedRoleId) {
              router.push(`${paths.dashboard.rolePermission.createRole.users}?roleId=${selectedRoleId}`);
            }
          }}
        >
          Assign User
        </MenuItem>
        <MenuItem
          onClick={() => {
            setRowLevelAction(true);
            setDialogOpen(true);
            handleClose();
          }}
        >
          Delete
        </MenuItem>
      </Menu>

      <Menu id='export-options-menu' anchorEl={exportAnchorEl} open={Boolean(exportAnchorEl)} onClose={handleExportMenuClose}>
        <MenuItem
          onClick={() => {
            handleExport('CSV');
            handleExportMenuClose();
          }}
        >
          <FontAwesomeIcon icon={faDownload} style={{ marginRight: '8px' }} />
          Export
        </MenuItem>
        <MenuItem
          onClick={() => {
            handleExport('Print');
            handleExportMenuClose();
          }}
        >
          <FontAwesomeIcon icon={faArrowsRotate} style={{ marginRight: '8px' }} />
          Print
        </MenuItem>
      </Menu>

      {/* ── Destructive Action Confirmation ─────────────────── */}
      <CustomDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor='error.main'
        title={isRowLevelAction ? 'Delete Role' : 'Delete Role(s)'}
        content={isRowLevelAction ? 'Are you sure you want to delete this role?' : 'Are you sure you want to delete the selected role(s)?'}
        button1Text='No'
        button2Text='Yes'
        Button1={() => {
          setDialogOpen(false);
          // Mirror dialog-close cleanup timing to keep row-level actions from leaking into next open.
          setTimeout(() => {
            setRowLevelAction(false);
            setSelectedRoleId(null);
          }, 1000);
        }}
        Button2={handleDeleteRole}
      />

      {/* ── Drawer (Permissions/Users Detail) ───────────────── */}
      <RoleDetailDrawer ref={drawerRef} onError={msg => showSnackbar('error', msg)} />
    </AdminPermissionGuard>
  );
};

export default Page;
