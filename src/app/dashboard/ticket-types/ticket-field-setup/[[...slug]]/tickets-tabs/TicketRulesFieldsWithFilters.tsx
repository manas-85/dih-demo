import React, { useCallback, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import {
  faCheckCircle,
  faEdit,
  faEyeSlash,
  faLock,
  faLockKeyhole,
  faPencil,
  faPlus,
  faTimesCircle,
  faTriangleExclamation,
} from '@fortawesome/pro-light-svg-icons';
import { useMediaQuery, useTheme } from '@mui/system';
import { dataGridStylesListView } from '@/custom-components/custom-datagridpro/dataGridStyles';
import { CustomNoResultOverlay, CustomNoRowsOverlay, StyledDataGrid } from '@/custom-components/reusable-functions/functions';
import { CustomToolbar } from '@/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { GridColDef, GridDensity } from '@mui/x-data-grid';
import { useLoadingDelay, useFilterPanel } from '@/custom-hooks';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from '@/components/scrollbar';
import { InputLabel, FormControl, MenuItem, CardContent, Tooltip } from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import Select from '@mui/material/Select';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import { CustomWidgetCard } from '@/custom-components/custom-card/widgets-cards-component/custom-widget-card';

type StatusKey = 'draft' | 'inProgress' | 'qcReview' | 'correction' | 'approved' | 'completed';
type FieldAccessValue = 'edit' | 'readOnly' | 'hidden';

interface RoleRule {
  id: string;
  role: string;
  statusFields: Record<StatusKey, Record<string, FieldAccessValue>>;
}

interface FieldMatrixRow {
  id: string;
  kind: 'summary' | 'field';
  fieldName: string;
  draft: FieldAccessValue;
  inProgress: FieldAccessValue;
  qcReview: FieldAccessValue;
  correction: FieldAccessValue;
  approved: FieldAccessValue;
  completed: FieldAccessValue;
}

export const TicketRulesFieldsVisibilityWithFilters = () => {
  const fieldNames = [
    'Summary',
    'Priority',
    'Assigned To',
    'Location',
    'Planned Date',
    'Attachments',
    'Site ID',
    'Equipment Type',
    'Tower Height',
    'Cost Estimate',
    'Inspection Score',
    'Reviewer Notes',
  ];

  const statusMeta: Array<{ key: StatusKey; label: string; dotColor: string }> = [
    { key: 'draft', label: 'Draft', dotColor: '#9CA3AF' },
    { key: 'inProgress', label: 'In Progress', dotColor: '#F59E0B' },
    { key: 'qcReview', label: 'QC Review', dotColor: '#8B5CF6' },
    { key: 'correction', label: 'Correction', dotColor: '#EF4444' },
    { key: 'approved', label: 'Approved', dotColor: '#22C55E' },
    { key: 'completed', label: 'Completed', dotColor: '#16A34A' },
  ];

  const buildStatusFields = (counts: Record<StatusKey, number>, hiddenCounts?: Partial<Record<StatusKey, number>>) => {
    const result = {} as Record<StatusKey, Record<string, FieldAccessValue>>;
    statusMeta.forEach(status => {
      const editCount = counts[status.key];
      const hiddenCount = hiddenCounts?.[status.key] ?? 0;
      result[status.key] = fieldNames.reduce<Record<string, FieldAccessValue>>((acc, field, index) => {
        if (index < editCount) {
          acc[field] = 'edit';
        } else if (index >= fieldNames.length - hiddenCount) {
          acc[field] = 'hidden';
        } else {
          acc[field] = 'readOnly';
        }
        return acc;
      }, {});
    });
    return result;
  };

  const [density, setDensity] = useState<GridDensity>('standard');
  const [rules, setRules] = useState<RoleRule[]>([
    {
      id: 'engineer',
      role: 'Engineer',
      statusFields: buildStatusFields(
        { draft: 9, inProgress: 9, qcReview: 6, correction: 6, approved: 6, completed: 6 },
        { draft: 1, inProgress: 1, qcReview: 2, correction: 2, approved: 2, completed: 2 }
      ),
    },
    {
      id: 'qc-reviewer',
      role: 'QC Reviewer',
      statusFields: buildStatusFields(
        { draft: 0, inProgress: 0, qcReview: 11, correction: 6, approved: 6, completed: 6 },
        { draft: 2, inProgress: 2, qcReview: 0, correction: 2, approved: 2, completed: 2 }
      ),
    },
    {
      id: 'supervisor',
      role: 'Supervisor',
      statusFields: buildStatusFields(
        { draft: 12, inProgress: 12, qcReview: 12, correction: 12, approved: 12, completed: 12 },
        { draft: 0, inProgress: 0, qcReview: 0, correction: 0, approved: 0, completed: 0 }
      ),
    },
    {
      id: 'manager',
      role: 'Manager',
      statusFields: buildStatusFields(
        { draft: 4, inProgress: 4, qcReview: 4, correction: 4, approved: 8, completed: 8 },
        { draft: 2, inProgress: 2, qcReview: 2, correction: 2, approved: 1, completed: 1 }
      ),
    },
  ]);
  const [activeRoleId, setActiveRoleId] = useState<string | null>(null);
  const [activeStatus, setActiveStatus] = useState<StatusKey>('draft');
  const [toolbarRoleFilter, setToolbarRoleFilter] = useState<'all' | string>('all');

  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1201));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const showPagination = true;
  const loading = useLoadingDelay(1000);
  const { filterButtonEl, setFilterButtonEl, columnsButtonEl, setColumnsButtonEl, isFilterActive, setFilterActive } = useFilterPanel();

  const handleOpenAddRolesDrawer = () => {};

  const getVisibleCount = (rule: RoleRule, status: StatusKey) =>
    Object.values(rule.statusFields[status]).filter(value => value === 'edit' || value === 'readOnly').length;

  const getStatusValue = (rule: RoleRule, status: StatusKey) => `${getVisibleCount(rule, status)}/${fieldNames.length}`;
  const getStatusBreakdown = (rule: RoleRule, status: StatusKey) =>
    Object.values(rule.statusFields[status]).reduce(
      (acc, access) => {
        if (access === 'edit') {
          acc.edit += 1;
        } else if (access === 'readOnly') {
          acc.readOnly += 1;
        } else {
          acc.hidden += 1;
        }
        return acc;
      },
      { edit: 0, readOnly: 0, hidden: 0 }
    );
  const getStatusLabel = (status: StatusKey) => statusMeta.find(item => item.key === status)?.label ?? status;

  const getValueStyles = (value: string) => {
    return {
      color: '#374151',
      borderColor: 'rgba(209,213,219,0.9)',
      backgroundColor: '#FFFFFF',
    };
  };

  const getStatusPillStyles = (_status: StatusKey) => {
    return {
      color: theme.palette.info.main,
      borderColor: theme.palette.info.light,
      backgroundColor: theme.palette.info.lighter,
    };
  };

  const closeDrawer = () => {
    setActiveRoleId(null);
  };

  const handleToolbarRoleFilterChange = useCallback((next: 'all' | string) => {
    setToolbarRoleFilter(next);
    if (next === 'all') {
      return;
    }
    setActiveRoleId(prev => (prev !== null && prev !== next ? null : prev));
  }, []);

  const openDrawer = (roleId: string, status: StatusKey) => {
    setActiveRoleId(roleId);
    setActiveStatus(status);
  };

  const getNextAccessValue = (current: FieldAccessValue): FieldAccessValue => {
    if (current === 'edit') {
      return 'readOnly';
    }
    if (current === 'readOnly') {
      return 'hidden';
    }
    return 'edit';
  };

  const getAccessChipStyles = (value: FieldAccessValue) => {
    if (value === 'edit') {
      return {
        label: 'Edit',
        icon: <EditOutlinedIcon sx={{ fontSize: 14 }} />,
        color: '#0F766E',
        borderColor: 'rgba(34,197,94,0.35)',
        backgroundColor: 'rgba(34,197,94,0.12)',
      };
    }
    if (value === 'hidden') {
      return {
        label: 'Hidden',
        icon: <VisibilityOffOutlinedIcon sx={{ fontSize: 14 }} />,
        color: '#F44336',
        borderColor: 'rgba(244,67,54,0.35)',
        backgroundColor: 'rgba(244,67,54,0.12)',
      };
    }
    return {
      label: 'Read-Only',
      icon: <LockOutlinedIcon sx={{ fontSize: 14 }} />,
      color: '#FF9800',
      borderColor: 'rgba(255,152,0,0.38)',
      backgroundColor: 'rgba(255,152,0,0.12)',
    };
  };

  const cycleFieldVisibility = (roleId: string, status: StatusKey, fieldName: string) => {
    setRules(prev =>
      prev.map(rule => {
        if (rule.id !== roleId) {
          return rule;
        }

        return {
          ...rule,
          statusFields: {
            ...rule.statusFields,
            [status]: {
              ...rule.statusFields[status],
              [fieldName]: getNextAccessValue(rule.statusFields[status][fieldName]),
            },
          },
        };
      })
    );
  };

  const renderStatusChip = (value: string, row: RoleRule, status: StatusKey, isClickable = true) => {
    const styles = getValueStyles(value);
    const statusStyles = getStatusPillStyles(status);
    const breakdown = getStatusBreakdown(row, status);
    const tooltipText = `${row.role} @ ${getStatusLabel(status)}: ${breakdown.edit} editable, ${breakdown.readOnly} read-only, ${breakdown.hidden} hidden`;

    return (
      <Tooltip title={tooltipText} arrow placement='top'>
        <Box
          component='button'
          onClick={isClickable ? () => openDrawer(row.id, status) : undefined}
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: 48,
            px: 1,
            py: 0.25,
            borderRadius: 3,
            fontSize: '1rem',
            fontWeight: 500,
            lineHeight: 1.4,
            color: isClickable ? statusStyles.color : styles.color,
            border: `1px solid ${isClickable ? statusStyles.borderColor : styles.borderColor}`,
            backgroundColor: isClickable ? statusStyles.backgroundColor : styles.backgroundColor,
            cursor: isClickable ? 'pointer' : 'default',
            fontFamily: 'inherit',
            '&:hover': isClickable
              ? {
                  opacity: 0.88,
                }
              : undefined,
          }}
        >
          {value}
        </Box>
      </Tooltip>
    );
  };

  const selectedRole = useMemo(() => rules.find(rule => rule.id === toolbarRoleFilter) ?? null, [rules, toolbarRoleFilter]);

  const renderFieldVisibilityChip = (value: FieldAccessValue, fieldName: string, status: StatusKey) => {
    if (!selectedRole) {
      return null;
    }
    const chipStyles = getAccessChipStyles(value);

    return (
      <Box
        component='button'
        onClick={() => cycleFieldVisibility(selectedRole.id, status, fieldName)}
        sx={{
          minWidth: 92,
          borderRadius: 1.25,
          border: `1px solid ${chipStyles.borderColor}`,
          backgroundColor: chipStyles.backgroundColor,
          color: chipStyles.color,
          px: 1,
          py: 0.5,
          fontSize: '0.75rem',
          fontWeight: 700,
          cursor: 'pointer',
          fontFamily: 'inherit',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 0.5,
          '&:hover': {
            opacity: 0.88,
          },
        }}
      >
        {chipStyles.icon}
        {chipStyles.label}
      </Box>
    );
  };

  const roleColumns = useMemo<GridColDef<RoleRule>[]>(
    () => [
      {
        field: 'role',
        headerName: 'Role / Status',
        minWidth: 220,
        flex: 2,
      },
      {
        field: 'draft',
        headerName: 'Draft',
        minWidth: 120,
        flex: 1,
        align: 'center',
        headerAlign: 'center',
        renderCell: params => renderStatusChip(getStatusValue(params.row, 'draft'), params.row, 'draft'),
      },
      {
        field: 'inProgress',
        headerName: 'In Progress',
        minWidth: 130,
        flex: 1,
        align: 'center',
        headerAlign: 'center',
        renderCell: params => renderStatusChip(getStatusValue(params.row, 'inProgress'), params.row, 'inProgress'),
      },
      {
        field: 'qcReview',
        headerName: 'QC Review',
        minWidth: 125,
        flex: 1,
        align: 'center',
        headerAlign: 'center',
        renderCell: params => renderStatusChip(getStatusValue(params.row, 'qcReview'), params.row, 'qcReview'),
      },
      {
        field: 'correction',
        headerName: 'Correction',
        minWidth: 125,
        flex: 1,
        align: 'center',
        headerAlign: 'center',
        renderCell: params => renderStatusChip(getStatusValue(params.row, 'correction'), params.row, 'correction'),
      },
      {
        field: 'approved',
        headerName: 'Approved',
        minWidth: 120,
        flex: 1,
        align: 'center',
        headerAlign: 'center',
        renderCell: params => renderStatusChip(getStatusValue(params.row, 'approved'), params.row, 'approved'),
      },
      {
        field: 'completed',
        headerName: 'Completed',
        minWidth: 125,
        flex: 1,
        align: 'center',
        headerAlign: 'center',
        renderCell: params => renderStatusChip(getStatusValue(params.row, 'completed'), params.row, 'completed'),
      },
    ],
    [fieldNames.length]
  );

  const fieldMatrixColumns = useMemo<GridColDef<FieldMatrixRow>[]>(
    () => [
      {
        field: 'fieldName',
        headerName: selectedRole ? `${selectedRole.role} / Status` : 'Field / Status',
        minWidth: 220,
        flex: 2,
      },
      ...statusMeta.map(status => ({
        field: status.key,
        headerName: status.label,
        minWidth: 120,
        flex: 1,
        align: 'center' as const,
        headerAlign: 'center' as const,
        sortable: false,
        filterable: false,
        renderCell: (params: any) => {
          if (params.row.kind === 'summary' && selectedRole) {
            return renderStatusChip(getStatusValue(selectedRole, status.key), selectedRole, status.key, false);
          }
          return renderFieldVisibilityChip(params.value as FieldAccessValue, params.row.fieldName, status.key);
        },
      })),
    ],
    [selectedRole, statusMeta]
  );

  const roleRows = useMemo(() => rules, [rules]);

  const fieldMatrixRows = useMemo<FieldMatrixRow[]>(
    () =>
      selectedRole
        ? [
            {
              id: `${selectedRole.id}-summary`,
              kind: 'summary',
              fieldName: selectedRole.role,
              draft: 'edit',
              inProgress: 'edit',
              qcReview: 'edit',
              correction: 'edit',
              approved: 'edit',
              completed: 'edit',
            },
            ...fieldNames.map(fieldName => ({
              id: `${selectedRole.id}-${fieldName}`,
              kind: 'field' as const,
              fieldName,
              draft: selectedRole.statusFields.draft[fieldName],
              inProgress: selectedRole.statusFields.inProgress[fieldName],
              qcReview: selectedRole.statusFields.qcReview[fieldName],
              correction: selectedRole.statusFields.correction[fieldName],
              approved: selectedRole.statusFields.approved[fieldName],
              completed: selectedRole.statusFields.completed[fieldName],
            })),
          ]
        : [],
    [fieldNames, selectedRole]
  );

  const gridRows = useMemo(() => (selectedRole ? fieldMatrixRows : roleRows), [selectedRole, fieldMatrixRows, roleRows]);
  const gridColumns = useMemo(() => (selectedRole ? fieldMatrixColumns : roleColumns), [selectedRole, fieldMatrixColumns, roleColumns]);

  const roleFilterSelect = (
    <FormControl size='small' sx={{ minWidth: 200 }}>
      <Select
        value={toolbarRoleFilter}
        onChange={e => handleToolbarRoleFilterChange(e.target.value as 'all' | string)}
        displayEmpty
        variant='outlined'
        sx={{
          borderRadius: '8px',
          backgroundColor: theme => (theme.palette.mode === 'dark' ? 'transparent' : theme.palette.background.paper),
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: theme => theme.palette.divider,
          },
          '& .MuiSelect-select': { py: 1.125, fontSize: '0.875rem', fontWeight: 600 },
        }}
      >
        <MenuItem value='all'>All Roles</MenuItem>
        {rules.map(rule => (
          <MenuItem key={rule.id} value={rule.id}>
            {rule.role}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );

  const getRoleAccessSummary = (role: RoleRule | null) => {
    if (!role) {
      return { edit: 0, readOnly: 0, hidden: 0 };
    }

    return statusMeta.reduce(
      (acc, status) => {
        Object.values(role.statusFields[status.key]).forEach(access => {
          if (access === 'edit') {
            acc.edit += 1;
          } else if (access === 'readOnly') {
            acc.readOnly += 1;
          } else {
            acc.hidden += 1;
          }
        });
        return acc;
      },
      { edit: 0, readOnly: 0, hidden: 0 }
    );
  };

  const getRoleStatusAccessSummary = (role: RoleRule | null, status: StatusKey) => {
    if (!role) {
      return { edit: 0, readOnly: 0, hidden: 0 };
    }

    return Object.values(role.statusFields[status]).reduce(
      (acc, access) => {
        if (access === 'edit') {
          acc.edit += 1;
        } else if (access === 'readOnly') {
          acc.readOnly += 1;
        } else {
          acc.hidden += 1;
        }

        return acc;
      },
      { edit: 0, readOnly: 0, hidden: 0 }
    );
  };

  const summary = useMemo(() => getRoleAccessSummary(selectedRole), [selectedRole]);

  const activeRole = rules.find(rule => rule.id === activeRoleId) ?? null;
  const drawerSummary = useMemo(() => getRoleStatusAccessSummary(activeRole, activeStatus), [activeRole, activeStatus]);
  const activeStatusLabel = statusMeta.find(item => item.key === activeStatus)?.label ?? 'Status';

  return (
    <>
      {toolbarRoleFilter !== 'all' && (
        <Grid container spacing={2} mt={'10px !important'}>
          <Grid xs={12} md={4} lg={4} xl={4}>
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showTitleAndValue={true}
              showAmount={true}
              title='Edit'
              amount={String(summary.edit)}
              avatarIcon={faPencil}
              showAvatarLeft={true}
              cardHeight='88px'
              avatarColor={theme => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor='primary.main'
              showCardContent={false}
            />
          </Grid>

          <Grid xs={12} md={4} lg={4} xl={4}>
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarColor={theme => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIcon={faLockKeyhole}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor='primary.main'
              showTitleAndValue={true}
              showCardContent={false}
              title='Read-Only'
              showAmount={true}
              amount={String(summary.readOnly)}
              cardHeight='88px'
            />
          </Grid>

          <Grid xs={12} md={4} lg={4} xl={4}>
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarColor={theme => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIcon={faEyeSlash}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor='primary.main'
              showTitleAndValue={true}
              showCardContent={false}
              title='Hidden'
              showAmount={true}
              amount={String(summary.hidden)}
              cardHeight='88px'
            />
          </Grid>
        </Grid>
      )}
      <Card sx={{ mt: '16px !important' }}>
        <div
          style={{
            height: tabletSize
              ? toolbarRoleFilter !== 'all'
                ? 'calc(100vh - 458px)'
                : 'calc(100vh - 236px)'
              : toolbarRoleFilter !== 'all'
                ? 'calc(100vh - 342px)'
                : 'calc(100vh - 176px)',
            width: '100%',
          }}
        >
          <StyledDataGrid
            rows={gridRows}
            getRowId={row => row.id}
            columns={gridColumns}
            density={density}
            onDensityChange={newDensity => setDensity(newDensity)}
            disableVirtualization
            sx={{
              ...dataGridStylesListView,
              '& .MuiDataGrid-cell--pinnedRight': {
                backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : '#fff !important',
                outline: 'transparent',
              },
              // Add these new styles for row hover effects
              '& .MuiDataGrid-row:hover': {
                backgroundColor: theme.palette.mode === 'dark' ? 'rgb(28, 37, 54)' : '#F5F7FF !important',

                '& .MuiDataGrid-cell--pinnedRight': {
                  backgroundColor: theme.palette.mode === 'dark' ? 'rgb(28, 37, 54)' : '#F5F7FF !important',
                },
              },
              '& .MuiDataGrid-columnHeaders .MuiDataGrid-columnHeader--pinnedRight': {
                // backgroundColor: '#f3f4f6',
                backgroundColor: theme.palette.mode === 'dark' ? '#0b0f19' : '#f3f4f6', // Darker background in dark mode
                outline: 'transparent',
              },
            }}
            pagination={showPagination}
            disableRowSelectionOnClick
            disableAggregation
            disableRowGrouping
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: 100,
                },
              },
            }}
            slots={{
              toolbar: CustomToolbar,
              noRowsOverlay: CustomNoRowsOverlay,
              noResultsOverlay: CustomNoResultOverlay,
            }}
            slotProps={{
              panel: {
                anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
                ...(isFilterActive === false && {
                  placement: 'bottom-end',
                }),
              },
              toolbar: {
                showCreateButton: false,
                buttonText: 'Add Roles',
                singleButtonIcon: faPlus,
                loadingState: loading,
                onCreateButtonClick: handleOpenAddRolesDrawer,
                showSearchBar: true,
                searchPlaceholder: 'Search',
                showFilterButton: true,
                showColumnsButton: true,
                showDensitySelector: true,
                setFilterButtonEl,
                setColumnsButtonEl,
                setFilterActive,
                showCustomFilterButton: false,
                toolbarSlotAfterSearch: roleFilterSelect,
              },
              columnsPanel: {
                sx: {
                  [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]: {
                    display: 'none',
                  },
                },
              },
            }}
          />
        </div>
      </Card>
      {toolbarRoleFilter !== 'all' && (
        <Grid container spacing={0} mt={'16px !important'}>
          <Grid
            xl={12}
            md={12}
            sx={{
              margin: '0 auto',
            }}
          >
            <Stack display={'flex'} flexDirection={'row'} justifyContent={'flex-end'} gap={2}>
              <Button variant='text' color='inherit'>
                Discard
              </Button>
              <Button variant='contained' color='primary'>
                Save
              </Button>
            </Stack>
          </Grid>
        </Grid>
      )}

      <CustomDrawer
        isOpen={Boolean(activeRole)}
        onClose={closeDrawer}
        title={activeRole ? `${activeRole.role} - ${activeStatusLabel}` : 'Field Visibility'}
        subTitle='Field visibility for this role at this status'
        drawerWidth={420}
        contentPadding={2}
        content={
          activeRole ? (
            <Stack spacing={2}>
              <Stack direction='row' spacing={1} justifyContent='space-between' alignItems='center' sx={{ width: '100%', mb: 0.75 }}>
                <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
                  <Box
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.5,
                      px: 1.25,
                      py: 0.45,
                      borderRadius: 999,
                      border: '1px solid rgba(15,118,110,0.22)',
                      backgroundColor: 'rgba(15,118,110,0.08)',
                    }}
                  >
                    <EditOutlinedIcon sx={{ fontSize: 18, color: '#0F766E' }} />
                    <Typography variant='body1' sx={{ color: '#0F766E', fontWeight: 500, whiteSpace: 'nowrap' }}>
                      Edit {drawerSummary.edit}
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
                  <Box
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.5,
                      px: 1.25,
                      py: 0.45,
                      borderRadius: 999,
                      border: '1px solid rgba(255,152,0,0.26)',
                      backgroundColor: 'rgba(255,152,0,0.08)',
                    }}
                  >
                    <LockOutlinedIcon sx={{ fontSize: 18, color: '#FF9800' }} />
                    <Typography variant='body1' sx={{ color: '#FF9800', fontWeight: 500, whiteSpace: 'nowrap' }}>
                      Read-Only {drawerSummary.readOnly}
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
                  <Box
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.5,
                      px: 1.25,
                      py: 0.45,
                      borderRadius: 999,
                      border: '1px solid rgba(244,67,54,0.26)',
                      backgroundColor: 'rgba(244,67,54,0.08)',
                    }}
                  >
                    <VisibilityOffOutlinedIcon sx={{ fontSize: 18, color: '#F44336' }} />
                    <Typography variant='body1' sx={{ color: '#F44336', fontWeight: 500, whiteSpace: 'nowrap' }}>
                      Hidden {drawerSummary.hidden}
                    </Typography>
                  </Box>
                </Box>
              </Stack>
              <Stack spacing={1.25} gap={2}>
                <FormControl fullWidth>
                  <InputLabel>Role</InputLabel>
                  <Select value={activeRole.id} onChange={e => setActiveRoleId(e.target.value)} size='medium' fullWidth label='Role'>
                    {rules.map(rule => (
                      <MenuItem key={rule.id} value={rule.id}>
                        {rule.role}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select value={activeStatus} onChange={e => setActiveStatus(e.target.value as StatusKey)} size='medium' fullWidth label='Status'>
                    {statusMeta.map(status => (
                      <MenuItem key={status.key} value={status.key}>
                        {status.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Stack>
              <Scrollbar sx={{ height: 'calc(100vh - 386px)' }}>
                <Stack spacing={1.25}>
                  <Typography variant='subtitle2' sx={{ color: 'primary.main', fontWeight: 700, letterSpacing: 1 }}>
                    FIELDS ({fieldNames.length})
                  </Typography>
                  {fieldNames.map(fieldName => {
                    const accessValue = activeRole.statusFields[activeStatus][fieldName];
                    const chipStyles = getAccessChipStyles(accessValue);

                    return (
                      <Box
                        key={fieldName}
                        sx={{
                          border: theme => `1px solid ${theme.palette.divider}`,
                          borderRadius: 1.5,
                          px: 1.25,
                          py: 1,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <Typography variant='body2' sx={{ fontWeight: 600 }}>
                          {fieldName}
                        </Typography>
                        <Box
                          component='button'
                          onClick={() => cycleFieldVisibility(activeRole.id, activeStatus, fieldName)}
                          sx={{
                            minWidth: 92,
                            borderRadius: 1.25,
                            border: `1px solid ${chipStyles.borderColor}`,
                            backgroundColor: chipStyles.backgroundColor,
                            color: chipStyles.color,
                            px: 1,
                            py: 0.5,
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            fontFamily: 'inherit',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 0.5,
                          }}
                        >
                          {chipStyles.icon}
                          {chipStyles.label}
                        </Box>
                      </Box>
                    );
                  })}
                </Stack>

                {/* <Stack spacing={1.25} sx={{ mt: 2.5, pt: 2, borderTop: theme => `1px solid ${theme.palette.divider}` }}>
                  <Typography variant='subtitle2' sx={{ color: 'primary.main', fontWeight: 700, letterSpacing: 1 }}>
                    {activeRole.role} - Other Statuses
                  </Typography>

                  {statusMeta.map(status => {
                    const isCurrent = status.key === activeStatus;
                    return (
                      <Box
                        key={status.key}
                        component='button'
                        onClick={() => setActiveStatus(status.key)}
                        sx={{
                          width: '100%',
                          borderRadius: 1.5,
                          border: `1px solid ${isCurrent ? theme.palette.primary.main : theme.palette.divider}`,
                          backgroundColor: 'transparent',
                          px: 1.25,
                          py: 0.9,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                          <Box sx={{ width: 7, height: 7, borderRadius: '999px', backgroundColor: status.dotColor }} />
                          <Typography variant='body2' sx={{ fontWeight: 700 }}>
                            {status.label}{' '}
                            {isCurrent ? (
                              <Box component='span' sx={{ color: 'primary.main', fontWeight: 400, fontSize: '0.75rem', ml: 0.5 }}>
                                CURRENT
                              </Box>
                            ) : (
                              ''
                            )}
                          </Typography>
                        </Box>
                        <Typography variant='body2' sx={{ color: 'text.secondary', fontWeight: 600 }}>
                          {getStatusValue(activeRole, status.key)}
                        </Typography>
                      </Box>
                    );
                  })}
                </Stack> */}
              </Scrollbar>

              <Stack direction='row' spacing={1} justifyContent='flex-end'>
                <Button variant='contained' color='inherit' onClick={closeDrawer}>
                  Cancel
                </Button>
                <Button variant='contained' onClick={closeDrawer}>
                  Save
                </Button>
              </Stack>
            </Stack>
          ) : null
        }
      />
    </>
  );
};
