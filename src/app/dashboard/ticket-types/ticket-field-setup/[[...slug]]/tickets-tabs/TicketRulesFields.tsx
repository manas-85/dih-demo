import React, { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import { faPlus } from '@fortawesome/pro-light-svg-icons';
import { useMediaQuery, useTheme } from '@mui/system';
import { dataGridStylesListView } from '@/custom-components/custom-datagridpro/dataGridStyles';
import { CustomNoResultOverlay, CustomNoRowsOverlay, StyledDataGrid } from '@/custom-components/reusable-functions/functions';
import { CustomToolbar } from '@/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { GridColDef, GridDensity } from '@mui/x-data-grid';
import { useLoadingDelay, useFilterPanel } from '@/custom-hooks';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from '@/components/scrollbar';
import { InputLabel, FormControl, MenuItem } from '@mui/material';
import Select from '@mui/material/Select';

type StatusKey = 'draft' | 'inProgress' | 'qcReview' | 'correction' | 'approved' | 'completed';

interface RoleRule {
  id: string;
  role: string;
  statusFields: Record<StatusKey, Record<string, boolean>>;
}

export const TicketRulesFieldsVisibility = () => {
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

  const buildStatusFields = (counts: Record<StatusKey, number>) => {
    const result = {} as Record<StatusKey, Record<string, boolean>>;
    statusMeta.forEach(status => {
      result[status.key] = fieldNames.reduce<Record<string, boolean>>((acc, field, index) => {
        acc[field] = index < counts[status.key];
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
      statusFields: buildStatusFields({ draft: 9, inProgress: 9, qcReview: 6, correction: 6, approved: 6, completed: 6 }),
    },
    {
      id: 'qc-reviewer',
      role: 'QC Reviewer',
      statusFields: buildStatusFields({ draft: 0, inProgress: 0, qcReview: 11, correction: 6, approved: 6, completed: 6 }),
    },
    {
      id: 'supervisor',
      role: 'Supervisor',
      statusFields: buildStatusFields({ draft: 12, inProgress: 12, qcReview: 12, correction: 12, approved: 12, completed: 12 }),
    },
    {
      id: 'manager',
      role: 'Manager',
      statusFields: buildStatusFields({ draft: 4, inProgress: 4, qcReview: 4, correction: 4, approved: 8, completed: 8 }),
    },
  ]);
  const [activeRoleId, setActiveRoleId] = useState<string | null>(null);
  const [activeStatus, setActiveStatus] = useState<StatusKey>('draft');

  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1201));
  const showPagination = true;
  const loading = useLoadingDelay(1000);
  const { filterButtonEl, setFilterButtonEl, columnsButtonEl, setColumnsButtonEl, isFilterActive, setFilterActive } = useFilterPanel();

  const handleOpenAddRolesDrawer = () => {};

  const getVisibleCount = (rule: RoleRule, status: StatusKey) => Object.values(rule.statusFields[status]).filter(Boolean).length;

  const getStatusValue = (rule: RoleRule, status: StatusKey) => `${getVisibleCount(rule, status)}/${fieldNames.length}`;

  const getValueStyles = (value: string) => {
    const visibleCount = Number(value.split('/')[0] ?? '0');
    const maxCount = fieldNames.length;

    if (visibleCount === maxCount) {
      return {
        color: '#0F766E',
        borderColor: 'rgba(15,118,110,0.3)',
        backgroundColor: 'rgba(20,184,166,0.15)',
      };
    }

    if (visibleCount === 0) {
      return {
        color: '#B91C1C',
        borderColor: 'rgba(185,28,28,0.25)',
        backgroundColor: 'rgba(248,113,113,0.15)',
      };
    }

    return {
      color: '#B45309',
      borderColor: 'rgba(180,83,9,0.28)',
      backgroundColor: 'rgba(245,158,11,0.15)',
    };
  };

  const closeDrawer = () => {
    setActiveRoleId(null);
  };

  const openDrawer = (roleId: string, status: StatusKey) => {
    setActiveRoleId(roleId);
    setActiveStatus(status);
  };

  const toggleFieldVisibility = (roleId: string, status: StatusKey, fieldName: string) => {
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
              [fieldName]: !rule.statusFields[status][fieldName],
            },
          },
        };
      })
    );
  };

  const renderStatusChip = (value: string, row: RoleRule, status: StatusKey) => {
    const styles = getValueStyles(value);
    return (
      <Box
        component='button'
        onClick={() => openDrawer(row.id, status)}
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
          color: styles.color,
          border: `1px solid ${styles.borderColor}`,
          backgroundColor: styles.backgroundColor,
          cursor: 'pointer',
          fontFamily: 'inherit',
          '&:hover': {
            opacity: 0.88,
          },
        }}
      >
        {value}
      </Box>
    );
  };

  const ruleColumns = useMemo<GridColDef<RoleRule>[]>(
    () => [
      {
        field: 'role',
        headerName: 'Role / Status',
        minWidth: 220,
        flex: 3,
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

  const activeRole = rules.find(rule => rule.id === activeRoleId) ?? null;
  const activeStatusLabel = statusMeta.find(item => item.key === activeStatus)?.label ?? 'Status';

  return (
    <Card sx={{ mt: '16px !important' }}>
      <div
        style={{
          height: tabletSize ? 'calc(100vh - 292px)' : 'calc(100vh - 176px)',
          width: '100%',
        }}
      >
        <StyledDataGrid
          rows={rules}
          getRowId={row => row.id}
          columns={ruleColumns}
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
              <Stack>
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
              <Scrollbar sx={{ height: 'calc(100vh - 248px)' }}>
                <Stack spacing={1.25}>
                  <Typography variant='subtitle2' sx={{ color: 'primary.main', fontWeight: 700, letterSpacing: 1 }}>
                    FIELDS ({fieldNames.length})
                  </Typography>
                  {fieldNames.map(fieldName => {
                    const isVisible = activeRole.statusFields[activeStatus][fieldName];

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
                          onClick={() => toggleFieldVisibility(activeRole.id, activeStatus, fieldName)}
                          sx={{
                            minWidth: 92,
                            borderRadius: 1.25,
                            border: `1px solid ${isVisible ? 'rgba(34,197,94,0.35)' : 'rgba(245,158,11,0.38)'}`,
                            backgroundColor: isVisible ? 'rgba(34,197,94,0.12)' : 'rgba(245,158,11,0.12)',
                            color: isVisible ? '#0F766E' : '#C2410C',
                            px: 1,
                            py: 0.5,
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            fontFamily: 'inherit',
                          }}
                        >
                          {isVisible ? 'Edit' : 'Read-Only'}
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
    </Card>
  );
};
