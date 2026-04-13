'use client';

import type { SelectChangeEvent } from '@mui/material/Select';
import type { GridColDef, GridRenderCellParams } from '@mui/x-data-grid-premium';
import { useMemo, useState } from 'react';
import {
  Box,
  Button,
  Card,
  Chip,
  Fade,
  FormControl,
  Grow,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  GridToolbarColumnsButton,
  GridToolbarContainer,
  GridToolbarDensitySelector,
  GridToolbarExport,
} from '@mui/x-data-grid-premium';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars, faEye, faFileArrowUp, faMagnifyingGlass, faTableColumns } from '@fortawesome/pro-light-svg-icons';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { CustomNoRowsOverlay, StyledDataGrid } from 'src/custom-components/reusable-functions/functions';

type PermissionMode = 'Edit' | 'Read-only';
type StatusKey = 'draft' | 'review' | 'approved' | 'archived';
type RoleId = 'admin' | 'ops-manager' | 'auditor';

interface FieldPermissionRow {
  id: string;
  roleId: RoleId;
  roleName: string;
  rowType: 'summary' | 'field';
  fieldName: string;
  module: string;
  draft: PermissionMode;
  review: PermissionMode;
  approved: PermissionMode;
  archived: PermissionMode;
  lastUpdatedBy: string;
  updatedAt: string;
}

const ALL_ROLES = 'all';
const STATUS_COLUMNS: { key: StatusKey; label: string }[] = [
  { key: 'draft', label: 'Draft' },
  { key: 'review', label: 'In Review' },
  { key: 'approved', label: 'Approved' },
  { key: 'archived', label: 'Archived' },
];

const seedRows: FieldPermissionRow[] = [
  {
    id: 'admin-summary',
    roleId: 'admin',
    roleName: 'System Administrator',
    rowType: 'summary',
    fieldName: 'System Administrator Summary',
    module: 'All Modules',
    draft: 'Edit',
    review: 'Edit',
    approved: 'Edit',
    archived: 'Read-only',
    lastUpdatedBy: 'Priya Nair',
    updatedAt: 'Apr 12, 2026 10:41 AM',
  },
  {
    id: 'admin-cost-center',
    roleId: 'admin',
    roleName: 'System Administrator',
    rowType: 'field',
    fieldName: 'Cost Center',
    module: 'Asset Registry',
    draft: 'Edit',
    review: 'Edit',
    approved: 'Read-only',
    archived: 'Read-only',
    lastUpdatedBy: 'Priya Nair',
    updatedAt: 'Apr 12, 2026 10:41 AM',
  },
  {
    id: 'admin-vendor-contact',
    roleId: 'admin',
    roleName: 'System Administrator',
    rowType: 'field',
    fieldName: 'Vendor Contact Number',
    module: 'Procurement',
    draft: 'Edit',
    review: 'Read-only',
    approved: 'Read-only',
    archived: 'Read-only',
    lastUpdatedBy: 'Priya Nair',
    updatedAt: 'Apr 10, 2026 04:02 PM',
  },
  {
    id: 'ops-summary',
    roleId: 'ops-manager',
    roleName: 'Operations Manager',
    rowType: 'summary',
    fieldName: 'Operations Manager Summary',
    module: 'Operational Scope',
    draft: 'Edit',
    review: 'Edit',
    approved: 'Read-only',
    archived: 'Read-only',
    lastUpdatedBy: 'John Mendez',
    updatedAt: 'Apr 11, 2026 02:15 PM',
  },
  {
    id: 'ops-location-code',
    roleId: 'ops-manager',
    roleName: 'Operations Manager',
    rowType: 'field',
    fieldName: 'Location Code',
    module: 'Locations',
    draft: 'Edit',
    review: 'Edit',
    approved: 'Read-only',
    archived: 'Read-only',
    lastUpdatedBy: 'John Mendez',
    updatedAt: 'Apr 11, 2026 02:15 PM',
  },
  {
    id: 'ops-maint-window',
    roleId: 'ops-manager',
    roleName: 'Operations Manager',
    rowType: 'field',
    fieldName: 'Maintenance Window',
    module: 'Work Orders',
    draft: 'Edit',
    review: 'Read-only',
    approved: 'Read-only',
    archived: 'Read-only',
    lastUpdatedBy: 'John Mendez',
    updatedAt: 'Apr 09, 2026 09:34 AM',
  },
  {
    id: 'auditor-summary',
    roleId: 'auditor',
    roleName: 'Compliance Auditor',
    rowType: 'summary',
    fieldName: 'Compliance Auditor Summary',
    module: 'Compliance',
    draft: 'Read-only',
    review: 'Read-only',
    approved: 'Read-only',
    archived: 'Read-only',
    lastUpdatedBy: 'Sarah Lee',
    updatedAt: 'Apr 08, 2026 05:20 PM',
  },
  {
    id: 'auditor-audit-id',
    roleId: 'auditor',
    roleName: 'Compliance Auditor',
    rowType: 'field',
    fieldName: 'Audit Identifier',
    module: 'Audit Logs',
    draft: 'Read-only',
    review: 'Read-only',
    approved: 'Read-only',
    archived: 'Read-only',
    lastUpdatedBy: 'Sarah Lee',
    updatedAt: 'Apr 08, 2026 05:20 PM',
  },
];

interface RoleFilterToolbarProps {
  selectedRole: RoleId | typeof ALL_ROLES;
  onRoleChange: (value: RoleId | typeof ALL_ROLES) => void;
  searchTerm: string;
  onSearchTermChange: (value: string) => void;
  onOpenDrawer: () => void;
}

function RoleFilterToolbar({
  selectedRole,
  onRoleChange,
  searchTerm,
  onSearchTermChange,
  onOpenDrawer,
}: RoleFilterToolbarProps) {
  const handleChange = (event: SelectChangeEvent<string>) => {
    onRoleChange(event.target.value as RoleId | typeof ALL_ROLES);
  };

  return (
    <GridToolbarContainer
      sx={{
        px: 3,
        py: 2,
        borderBottom: theme => `1px solid ${theme.palette.divider}`,
        borderTopLeftRadius: '20px',
        borderTopRightRadius: '20px',
      }}
    >
      <Stack direction='row' spacing={2} alignItems='center' sx={{ width: '100%', flexWrap: 'wrap' }}>
        <TextField
          size='small'
          variant='outlined'
          value={searchTerm}
          onChange={event => onSearchTermChange(event.target.value)}
          placeholder='Search fields, modules, or role names'
          sx={{
            width: { xs: '100%', md: 320 },
            '& .MuiInputBase-input': { py: 1.375 },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position='start'>
                <FontAwesomeIcon icon={faMagnifyingGlass} />
              </InputAdornment>
            ),
          }}
        />
        <FormControl size='small' sx={{ minWidth: 240 }}>
          <InputLabel id='field-role-filter-label'>Role Filter</InputLabel>
          <Select
            labelId='field-role-filter-label'
            value={selectedRole}
            label='Role Filter'
            onChange={handleChange}
          >
            <MenuItem value={ALL_ROLES}>All Roles</MenuItem>
            <MenuItem value='admin'>System Administrator</MenuItem>
            <MenuItem value='ops-manager'>Operations Manager</MenuItem>
            <MenuItem value='auditor'>Compliance Auditor</MenuItem>
          </Select>
        </FormControl>
        <Button
          variant='outlined'
          startIcon={<FontAwesomeIcon icon={faEye} />}
          onClick={onOpenDrawer}
        >
          View Role Matrix
        </Button>
        <Box sx={{ ml: 'auto', display: 'flex', gap: 1 }}>
          <GridToolbarColumnsButton
            slotProps={{
              button: { startIcon: <FontAwesomeIcon icon={faTableColumns} />, sx: { fontSize: 14 } },
            }}
          />
          <GridToolbarDensitySelector
            slotProps={{
              button: { startIcon: <FontAwesomeIcon icon={faBars} />, sx: { fontSize: 0, minWidth: 40 } },
            }}
          />
          <GridToolbarExport
            slotProps={{
              button: { startIcon: <FontAwesomeIcon icon={faFileArrowUp} />, sx: { fontSize: 0, minWidth: 40 } },
            }}
          />
        </Box>
      </Stack>
    </GridToolbarContainer>
  );
}

export function FieldVisibilityRulesMockup() {
  const [rows, setRows] = useState<FieldPermissionRow[]>(seedRows);
  const [selectedRole, setSelectedRole] = useState<RoleId | typeof ALL_ROLES>('admin');
  const [searchTerm, setSearchTerm] = useState('');
  const [drawerRole, setDrawerRole] = useState<RoleId | null>(null);

  const roleSummaryMap = useMemo(
    () =>
      rows
        .filter(row => row.rowType === 'summary')
        .reduce<Record<RoleId, FieldPermissionRow>>((acc, row) => {
          acc[row.roleId] = row;
          return acc;
        }, {} as Record<RoleId, FieldPermissionRow>),
    [rows]
  );

  const visibleRows = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    if (selectedRole === ALL_ROLES) {
      return rows.filter(row => {
        if (!normalizedSearch) return true;
        return (
          row.fieldName.toLowerCase().includes(normalizedSearch) ||
          row.module.toLowerCase().includes(normalizedSearch) ||
          row.roleName.toLowerCase().includes(normalizedSearch)
        );
      });
    }

    const summaryRow = rows.find(row => row.roleId === selectedRole && row.rowType === 'summary');
    const candidateFieldRows = rows.filter(row => row.roleId === selectedRole && row.rowType === 'field');
    const filteredFieldRows = candidateFieldRows.filter(row => {
      if (!normalizedSearch) return true;
      return (
        row.fieldName.toLowerCase().includes(normalizedSearch) ||
        row.module.toLowerCase().includes(normalizedSearch) ||
        row.roleName.toLowerCase().includes(normalizedSearch)
      );
    });

    return summaryRow ? [summaryRow, ...filteredFieldRows] : filteredFieldRows;
  }, [rows, searchTerm, selectedRole]);

  const selectedRoleSummary = selectedRole === ALL_ROLES ? null : roleSummaryMap[selectedRole];
  const drawerRows = rows.filter(row => row.roleId === drawerRole);

  const handlePermissionChange = (rowId: string, status: StatusKey, value: PermissionMode) => {
    setRows(currentRows => currentRows.map(row => (row.id === rowId ? { ...row, [status]: value } : row)));
  };

  const statusCell = (params: GridRenderCellParams<FieldPermissionRow>, status: StatusKey) => {
    const value = params.row[status];
    const disabled = params.row.rowType === 'summary';

    return (
      <FormControl
        size='small'
        variant='filled'
        sx={{
          minWidth: 124,
          width: '100%',
          maxWidth: 136,
          '& .MuiFilledInput-root': {
            borderRadius: '8px',
            border: theme => `1px solid ${theme.palette.divider}`,
            backgroundColor: 'background.paper',
            minHeight: 36,
          },
          '& .MuiSelect-select': {
            py: '6px',
            px: '12px',
            display: 'flex',
            alignItems: 'center',
            fontWeight: 500,
            fontSize: 14,
          },
        }}
      >
        <Select
          value={value}
          disabled={disabled}
          onChange={event => handlePermissionChange(params.row.id, status, event.target.value as PermissionMode)}
          disableUnderline
        >
          <MenuItem value='Edit'>Edit</MenuItem>
          <MenuItem value='Read-only'>Read-only</MenuItem>
        </Select>
      </FormControl>
    );
  };

  const columns = useMemo<GridColDef<FieldPermissionRow>[]>(
    () => [
      {
        field: 'fieldName',
        headerName: 'Field',
        minWidth: 260,
        flex: 1.2,
        cellClassName: params => (params.row.rowType === 'summary' ? 'field-summary-cell' : ''),
        renderCell: params => (
          <Stack
            direction='row'
            spacing={1}
            alignItems='center'
            sx={{
              width: '100%',
              minHeight: 40,
              px: params.row.rowType === 'summary' ? 1 : 0,
              py: params.row.rowType === 'summary' ? 0.5 : 0,
            }}
          >
            <Typography
              variant='subtitle2'
              noWrap
              sx={{
                fontWeight: params.row.rowType === 'summary' ? 600 : 500,
                maxWidth: params.row.rowType === 'summary' ? 'calc(100% - 92px)' : '100%',
              }}
            >
              {params.row.fieldName}
            </Typography>
            {params.row.rowType === 'summary' && (
              <Chip
                label='Summary'
                size='small'
                color='primary'
                sx={{
                  height: 24,
                  borderRadius: '999px',
                  '& .MuiChip-label': {
                    px: 1.25,
                    fontSize: 11,
                    fontWeight: 600,
                    lineHeight: 1,
                  },
                }}
              />
            )}
          </Stack>
        ),
      },
      {
        field: 'module',
        headerName: 'Module',
        minWidth: 180,
        flex: 0.7,
        renderCell: params => (
          <Typography variant='body2' noWrap sx={{ width: '100%' }}>
            {params.value as string}
          </Typography>
        ),
      },
      {
        field: 'draft',
        headerName: 'Draft',
        minWidth: 145,
        flex: 0.5,
        sortable: false,
        renderCell: params => statusCell(params, 'draft'),
      },
      {
        field: 'review',
        headerName: 'In Review',
        minWidth: 145,
        flex: 0.5,
        sortable: false,
        renderCell: params => statusCell(params, 'review'),
      },
      {
        field: 'approved',
        headerName: 'Approved',
        minWidth: 145,
        flex: 0.5,
        sortable: false,
        renderCell: params => statusCell(params, 'approved'),
      },
      {
        field: 'archived',
        headerName: 'Archived',
        minWidth: 145,
        flex: 0.5,
        sortable: false,
        renderCell: params => statusCell(params, 'archived'),
      },
      {
        field: 'updatedAt',
        headerName: 'Last Updated',
        minWidth: 170,
        flex: 0.65,
        renderCell: params => (
          <Typography variant='body2' noWrap sx={{ width: '100%' }}>
            {params.value as string}
          </Typography>
        ),
      },
      {
        field: 'lastUpdatedBy',
        headerName: 'Updated By',
        minWidth: 160,
        flex: 0.65,
        renderCell: params => (
          <Typography variant='body2' noWrap sx={{ width: '100%', fontWeight: 500 }}>
            {params.value as string}
          </Typography>
        ),
      },
    ],
    []
  );

  return (
    <>
      <Box
        sx={{
          px: { xs: 2, sm: 3, md: 4 },
          pt: { xs: 10, md: 11 },
          pb: { xs: 4, md: 5 },
          maxWidth: '100%',
        }}
      >
        <Fade in timeout={400}>
          <Stack spacing={3}>
            <Box
              sx={{
                px: { xs: 1, md: 0.5 },
              }}
            >
              <Typography variant='h3' sx={{ mb: 1 }}>
                Field Visibility Rules
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                Configure role-level field access per lifecycle status. Changes apply immediately for the selected role.
              </Typography>
            </Box>

            <Grow in timeout={500}>
              <Card
                sx={{
                  borderRadius: '20px',
                  p: '16px 24px',
                  boxShadow: theme => theme.shadows[2],
                }}
              >
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} justifyContent='space-between' alignItems={{ md: 'center' }}>
                  <Box>
                    <Typography variant='h6'>{selectedRoleSummary?.roleName ?? 'Role Overview'}</Typography>
                    <Typography variant='body2' color='text.secondary'>
                      Summary row is pinned first, followed by all fields in the selected role.
                    </Typography>
                  </Box>
                  {selectedRoleSummary && <Chip label={`Last Updated by ${selectedRoleSummary.lastUpdatedBy}`} color='info' variant='outlined' />}
                </Stack>
              </Card>
            </Grow>

            <Grow in timeout={650}>
              <Card
                sx={{
                  borderRadius: '20px',
                  minHeight: 'calc(100vh - 320px)',
                  boxShadow: theme => theme.shadows[3],
                  overflow: 'hidden',
                }}
              >
                <Box sx={{ height: 'calc(100vh - 320px)' }}>
                  <StyledDataGrid
                    rows={visibleRows}
                    columns={columns}
                    getRowId={row => row.id}
                    disableRowSelectionOnClick
                    getRowClassName={params => (params.row.rowType === 'summary' ? 'super-app-theme--Inactive' : '')}
                    slots={{
                      toolbar: RoleFilterToolbar,
                      noRowsOverlay: CustomNoRowsOverlay,
                    }}
                    slotProps={{
                      toolbar: {
                        selectedRole,
                        searchTerm,
                        onSearchTermChange: setSearchTerm,
                        onOpenDrawer: () => {
                          if (selectedRole !== ALL_ROLES) {
                            setDrawerRole(selectedRole);
                          }
                        },
                        onRoleChange: (role: RoleId | typeof ALL_ROLES) => {
                          setSelectedRole(role);
                          if (role !== ALL_ROLES) {
                            setDrawerRole(role);
                          }
                        },
                      },
                      noRowsOverlay: {
                        text: 'No field permissions found',
                        description: 'Try a different role filter or search keyword.',
                      },
                    }}
                    initialState={{
                      sorting: { sortModel: [] },
                    }}
                    sx={{
                      border: theme => `1px solid ${theme.palette.divider}`,
                      borderRadius: '20px',
                      '& .MuiDataGrid-columnHeaders .MuiDataGrid-columnHeaderTitle': {
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                      },
                      '& .MuiDataGrid-columnHeaders': {
                        minHeight: '48px !important',
                        maxHeight: '48px !important',
                      },
                      '& .MuiDataGrid-columnHeader': {
                        py: 1,
                      },
                      '& .MuiDataGrid-row': {
                        maxHeight: '64px !important',
                        minHeight: '64px !important',
                        alignItems: 'center',
                      },
                      '& .MuiDataGrid-cell': {
                        display: 'flex',
                        alignItems: 'center',
                      },
                      '& .MuiDataGrid-row': {
                        transition: theme => theme.transitions.create('background-color', { duration: 180 }),
                      },
                      '& .MuiDataGrid-row:hover': { backgroundColor: 'rgb(252, 232, 240)' },
                      '& .MuiDataGrid-cell, & .MuiDataGrid-columnHeader': { px: '16px' },
                      '& .field-summary-cell': {
                        pl: '22px !important',
                        pr: '20px !important',
                      },
                    }}
                  />
                </Box>
              </Card>
            </Grow>
          </Stack>
        </Fade>
      </Box>

      <CustomDrawer
        isOpen={Boolean(drawerRole)}
        onClose={() => setDrawerRole(null)}
        title='Role to Field Permissions'
        subTitle={drawerRole ? roleSummaryMap[drawerRole]?.roleName ?? '' : ''}
        drawerWidth={1000}
        contentPadding={0}
        content={
          <Stack spacing={0} sx={{ p: 3 }}>
            {drawerRows.map(row => (
              <Box
                key={`${row.id}-drawer`}
                sx={{
                  py: 2,
                  borderBottom: theme => `1px solid ${theme.palette.divider}`,
                }}
              >
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} justifyContent='space-between'>
                  <Box>
                    <Typography variant='subtitle1'>{row.fieldName}</Typography>
                    <Typography variant='body2' color='text.secondary'>
                      {row.module}
                    </Typography>
                  </Box>
                  <Stack direction='row' spacing={1} flexWrap='wrap'>
                    {STATUS_COLUMNS.map(status => (
                      <Chip
                        key={`${row.id}-${status.key}`}
                        label={`${status.label}: ${row[status.key]}`}
                        color={row[status.key] === 'Edit' ? 'primary' : 'default'}
                        variant={row[status.key] === 'Edit' ? 'filled' : 'outlined'}
                        size='small'
                      />
                    ))}
                  </Stack>
                </Stack>
              </Box>
            ))}
          </Stack>
        }
      />
    </>
  );
}
