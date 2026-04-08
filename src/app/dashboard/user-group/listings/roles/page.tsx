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
import Typography from '@mui/material/Typography';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GridColDef, GridRenderCellParams } from '@mui/x-data-grid-pro';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import CircularProgress from '@mui/material/CircularProgress';
import Button from '@mui/material/Button';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEllipsisStrokeVertical,
  faPlus,
  faTrash,
} from '@fortawesome/pro-light-svg-icons';
import { paths } from 'src/paths';
import { useRouter } from 'src/lib/hooks/use-router';
import { useUI } from 'src/lib/hooks/use-ui';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import {
  StyledDataGrid,
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  formatCustomCompleteDate,
} from 'src/custom-components/reusable-functions/functions';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { AdminPermissionGuard } from 'src/components/guards/admin-permission-guard';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { rolesApi } from 'src/app/api/roles';
import { RoleDTO, RoleUserDTO } from '@/types/role';

const ellipsisStyle = { overflow: 'hidden', textOverflow: 'ellipsis' } as const;

const Page = () => {
  const router = useRouter();
  const loading = useLoadingDelay(1000);
  const { showSnackbar } = useUI();
  const [isDialogOpen, setDialogOpen] = useState(false);

  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = useState(true);
  const [filterButtonEl, setFilterButtonEl] = useState<HTMLButtonElement | null>(null);

  const [storedDateFormat] = useState(() =>
    typeof window !== 'undefined'
      ? localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'
      : 'USA (MM/DD/YYYY)'
  );

  const [roles, setRoles] = useState<RoleDTO[]>([]);
  const [isFetching, setIsFetching] = useState(true);
  const [isRowLevelAction, setRowLevelAction] = useState(false);
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);
  const [rowSelectionModel, setRowSelectionModel] = useState(false);

  const [anchorRoleMenu, setAnchorRoleMenu] = useState<HTMLElement | null>(null);
  const openRoleMenu = Boolean(anchorRoleMenu);

  // Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerType, setDrawerType] = useState<'permissions' | 'users' | null>(null);
  const [drawerRoleName, setDrawerRoleName] = useState('');
  const [drawerPermissions, setDrawerPermissions] = useState<string[]>([]);
  const [drawerUsers, setDrawerUsers] = useState<RoleUserDTO[]>([]);
  const [isDrawerLoading, setIsDrawerLoading] = useState(false);
  const drawerRequestRef = useRef(0);

  const handleChipClick = useCallback(async (roleId: string, roleName: string, type: 'permissions' | 'users') => {
    setDrawerType(type);
    setDrawerRoleName(roleName);
    setDrawerOpen(true);
    setIsDrawerLoading(true);

    const requestId = ++drawerRequestRef.current;

    try {
      if (type === 'permissions') {
        const role = await rolesApi.getRoleById(roleId);
        if (requestId === drawerRequestRef.current) {
          setDrawerPermissions(role.permissions || []);
        }
      } else {
        const users = await rolesApi.getRoleUsers(roleId);
        if (requestId === drawerRequestRef.current) {
          setDrawerUsers(users);
        }
      }
    } catch {
      if (requestId === drawerRequestRef.current) {
        showSnackbar('error', `Failed to load ${type}`);
      }
    } finally {
      if (requestId === drawerRequestRef.current) {
        setIsDrawerLoading(false);
      }
    }
  }, [showSnackbar]);

  const handleDrawerClose = useCallback(() => {
    setDrawerOpen(false);
    setDrawerType(null);
    setDrawerPermissions([]);
    setDrawerUsers([]);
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

  const showPagination = roles.length >= 100;

  const handleDialogClose = () => {
    setDialogOpen(false);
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

  const handleDeleteRole = async () => {
    try {
      if (isRowLevelAction && selectedRoleId) {
        await rolesApi.deleteRole(selectedRoleId);
        showSnackbar('success', 'Role deleted successfully');
      } else if (selectedRowIds.length > 0) {
        const results = await Promise.allSettled(
          selectedRowIds.map((id) => rolesApi.deleteRole(id))
        );
        const failed = results.filter((r) => r.status === 'rejected');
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

  const handleCreateButtonClick = useCallback(() => {
    router.push(paths.dashboard.users.createRole.index);
  }, [router]);

  const handleRowSelectionModelChange = useCallback((newRowSelectionModel: any) => {
    setSelectedRowIds(newRowSelectionModel as string[]);
    setRowSelectionModel(newRowSelectionModel.length > 0);
  }, []);

  const columns: GridColDef[] = useMemo(() => [
    {
      field: 'name',
      headerName: 'Role Name',
      minWidth: 160,
      flex: 0.5,
      display: 'flex',
      renderHeader: () => (
        <>
          {isLoading ? (
            <Skeleton animation="wave" variant="rounded" width={250} />
          ) : (
            <Typography variant="subtitle2" fontWeight={600}>
              ROLE NAME
            </Typography>
          )}
        </>
      ),
      renderCell: (params: GridRenderCellParams) => (
        <>
          {isLoading ? (
            <Skeleton animation="wave" variant="rounded" width={200} />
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
              <Link href={`${paths.dashboard.users.createRole.index}?roleId=${params.row.id}`}>
                {params.value}
              </Link>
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
            <Skeleton animation="wave" variant="rounded" width={200} />
          ) : (
            <Typography variant="subtitle2" fontWeight={600}>
              DESCRIPTION
            </Typography>
          )}
        </>
      ),
      renderCell: (params: GridRenderCellParams) => (
        <>
          {isLoading ? (
            <Skeleton animation="wave" variant="rounded" width={180} />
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
            <Skeleton animation="wave" variant="rounded" width={150} />
          ) : (
            <Typography variant="subtitle2" fontWeight={600}>
              PERMISSIONS
            </Typography>
          )}
        </>
      ),
      renderCell: (params: GridRenderCellParams) => (
        <>
          {isLoading ? (
            <Skeleton animation="wave" variant="rounded" width={130} />
          ) : (
            <Chip
              label={`${params.value ?? 0} Permissions`}
              size="small"
              variant="outlined"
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
            <Skeleton animation="wave" variant="rounded" width={150} />
          ) : (
            <Typography variant="subtitle2" fontWeight={600}>
              USER COUNTS
            </Typography>
          )}
        </>
      ),
      renderCell: (params: GridRenderCellParams) => (
        <>
          {isLoading ? (
            <Skeleton animation="wave" variant="rounded" width={130} />
          ) : (
            <Chip
              label={`${params.value ?? 0} Users`}
              size="small"
              variant="outlined"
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
            <Skeleton animation="wave" variant="rounded" width={200} />
          ) : (
            <Typography variant="subtitle2" fontWeight={600}>
              CREATED AT
            </Typography>
          )}
        </>
      ),
      renderCell: (params: GridRenderCellParams) => (
        <>
          {isLoading ? (
            <Skeleton animation="wave" variant="rounded" width={180} />
          ) : (
            <Tooltip title={params.value ? formatCustomCompleteDate(params.value, storedDateFormat) : ''}>
              <span style={ellipsisStyle}>
                {params.value ? formatCustomCompleteDate(params.value, storedDateFormat) : '—'}
              </span>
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
            <Skeleton animation="wave" variant="rounded" width={30} height={30} />
          ) : (
            <IconButton
              aria-label="role-menu"
              sx={{ width: '34px' }}
              onClick={(e) => {
                handleRoleMenuBtn(e, params.row.id);
              }}
            >
              <FontAwesomeIcon icon={faEllipsisStrokeVertical} fontSize="18px" />
            </IconButton>
          )}
        </>
      ),
    },
  ], [isLoading, storedDateFormat, handleChipClick]);

  return (
    <AdminPermissionGuard>
      <Card sx={{ minHeight: 'calc(100vh - 142px)' }}>
        <div style={{ height: 'calc(100vh - 142px)' }}>
          <StyledDataGrid
            rows={roles}
            columns={columns}
            getRowId={(row) => row.id}
            getRowClassName={(params) =>
              params.id === selectedRoleId && openRoleMenu ? 'Mui-hovered' : ''
            }
            loading={isLoading}
            density="standard"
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
            disableVirtualization
            slots={{
              toolbar: CustomToolbar,
              noRowsOverlay: CustomNoRowsOverlay,
              noResultsOverlay: CustomNoResultOverlay,
            }}
            slotProps={{
              panel: {
                anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
                ...(isFilterActive === false && { placement: 'bottom-end' }),
              },
              toolbar: {
                setFilterButtonEl,
                setColumnsButtonEl,
                setFilterActive,
                loadingState: isLoading,
                showCreateButton: true,
                showFilterButton: false,
                buttonText: 'Create',
                singleButtonIcon: faPlus,
                onCreateButtonClick: handleCreateButtonClick,
                RowSelectionModel: rowSelectionModel,
                onTrashButtonClick: () => {
                  setDialogOpen(true);
                },
                showEllipsisButton: false,
                showEllipsisMenuButton: false,
              } as any,
              columnsPanel: {
                sx: {
                  [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                    { display: 'none' },
                },
              },
            }}
            onRowSelectionModelChange={handleRowSelectionModelChange}
          />
        </div>
      </Card>

      <Menu
        id="role-menu"
        anchorEl={anchorRoleMenu}
        open={openRoleMenu}
        onClose={handleClose}
        MenuListProps={{ 'aria-labelledby': 'role-menu' }}
      >
        <MenuItem
          onClick={() => {
            handleClose();
            if (selectedRoleId) {
              router.push(
                `${paths.dashboard.users.createRole.index}?roleId=${selectedRoleId}`
              );
            }
          }}
        >
          Edit
        </MenuItem>
        <MenuItem
          onClick={() => {
            handleClose();
            if (selectedRoleId) {
              router.push(
                `${paths.dashboard.rolePermission.createRole.users}?roleId=${selectedRoleId}`
              );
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

      <CustomDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor="error.main"
        title={isRowLevelAction ? 'Delete Role' : 'Delete Role(s)'}
        content={
          isRowLevelAction
            ? 'Are you sure you want to delete this role?'
            : 'Are you sure you want to delete the selected role(s)?'
        }
        button1Text="No"
        button2Text="Yes"
        Button1={() => {
          setDialogOpen(false);
          setTimeout(() => {
            setRowLevelAction(false);
            setSelectedRoleId(null);
          }, 1000);
        }}
        Button2={handleDeleteRole}
      />

      <CustomDrawer
        isOpen={drawerOpen}
        onClose={handleDrawerClose}
        title="Roles"
        subTitle={drawerType === 'permissions'
          ? `Permissions — ${drawerRoleName}`
          : `Users — ${drawerRoleName}`
        }
        drawerWidth={480}
        actionButton={
          <Button onClick={handleDrawerClose} variant="text" sx={{ color: 'inherit' }}>
            Dismiss
          </Button>
        }
        content={
          isDrawerLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
              <CircularProgress />
            </Box>
          ) : drawerType === 'permissions' ? (
            drawerPermissions.length === 0 ? (
              <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                No permissions assigned to this role.
              </Typography>
            ) : (
              <List dense disablePadding>
                {drawerPermissions.map((permission) => (
                  <ListItem key={permission} divider>
                    <ListItemText primary={permission} />
                  </ListItem>
                ))}
              </List>
            )
          ) : (
            drawerUsers.length === 0 ? (
              <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                No users assigned to this role.
              </Typography>
            ) : (
              <List dense disablePadding>
                {drawerUsers.map((user) => (
                  <ListItem key={user.id} divider>
                    <ListItemText
                      primary={user.name || user.email || user.id}
                      secondary={user.email}
                    />
                  </ListItem>
                ))}
              </List>
            )
          )
        }
      />
    </AdminPermissionGuard>
  );
};

export default Page;
