'use client';

import { useCallback, useMemo, useState } from 'react';
import { alpha, Box, Button, Card, FormControl, Grid, InputLabel, MenuItem, Select, Stack, Typography, useTheme } from '@mui/material';
import type { SelectChangeEvent } from '@mui/material/Select';
import type { Theme } from '@mui/material/styles';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import type { GridColDef } from '@mui/x-data-grid-premium';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircle as faCircleSolid } from '@fortawesome/pro-solid-svg-icons';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { CustomNoRowsOverlay, StyledDataGrid } from 'src/custom-components/reusable-functions/functions';
import { useFilterPanel } from '@/custom-hooks';

type SectionState = 'edit' | 'readonly' | 'hidden';

interface Role {
  id: string;
  name: string;
}

interface WorkflowStatus {
  id: string;
  name: string;
  color: string;
}

interface FormSection {
  id: string;
  name: string;
}

interface FormConfig {
  id: string;
  name: string;
  roleIds: string[];
  sections: FormSection[];
}

const ALL_ROLES: Role[] = [
  { id: 'engineer', name: 'Engineer' },
  { id: 'qc-reviewer', name: 'QC Reviewer' },
  { id: 'supervisor', name: 'Supervisor' },
  { id: 'manager', name: 'Manager' },
];

const STATUSES: WorkflowStatus[] = [
  { id: 'todo', name: 'TO DO', color: '#9CA3AF' },
  { id: 'in-progress', name: 'IN PROGRESS', color: '#F59E0B' },
  { id: 'completed', name: 'COMPLETED', color: '#8B5CF6' },
  { id: 'approved', name: 'APPROVED', color: '#22C55E' },
];

const FORMS: FormConfig[] = [
  {
    id: 'site-audit-form',
    name: 'Site Audit Form',
    roleIds: ['engineer', 'qc-reviewer', 'manager'],
    sections: [
      { id: 'site-info', name: 'Site Information' },
      { id: 'commercial-power', name: 'Commercial Power' },
      { id: 'tower-leg', name: 'Tower Leg Assessment' },
      { id: 'summary-signoff', name: 'Summary & Sign-off' },
    ],
  },
  {
    id: 'energy-inspection-form',
    name: 'Energy Inspection Form',
    roleIds: ['engineer', 'supervisor', 'manager'],
    sections: [
      { id: 'site-info', name: 'Site Information' },
      { id: 'electrical-infra', name: 'Electrical Infra' },
      { id: 'commercial-power', name: 'Commercial Power' },
      { id: 'summary-signoff', name: 'Summary & Sign-off' },
    ],
  },
];

const ACCESS_CHIP_BUTTON_BASE_SX = {
  minWidth: 92,
  borderRadius: 1.25,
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
  '&:hover': { opacity: 0.88 },
} as const;

function buildStateData(): Record<string, SectionState[][][]> {
  const result: Record<string, SectionState[][][]> = {};
  FORMS.forEach((form, formIndex) => {
    result[form.id] = form.sections.map((_, sectionIndex) =>
      form.roleIds.map((_, roleIndex) =>
        STATUSES.map((_, statusIndex) => {
          const seed = formIndex + sectionIndex + roleIndex + statusIndex;
          if (statusIndex === 0) return seed % 2 === 0 ? 'edit' : 'readonly';
          if (statusIndex === 1) return seed % 3 === 0 ? 'hidden' : 'edit';
          if (statusIndex === 2) return roleIndex === 1 ? 'edit' : 'readonly';
          return seed % 4 === 0 ? 'hidden' : 'readonly';
        })
      )
    );
  });
  return result;
}

function cycleState(current: SectionState): SectionState {
  if (current === 'edit') return 'readonly';
  if (current === 'readonly') return 'hidden';
  return 'edit';
}

function getDataGridSx(theme: Theme) {
  const isDark = theme.palette.mode === 'dark';
  const hoverBg = isDark ? (theme.palette.neutral?.[800] ?? 'rgb(28, 37, 54)') : alpha(theme.palette.primary.light, 0.08);
  return {
    ...dataGridStylesListView,
    '& .MuiDataGrid-row:hover, & .MuiDataGrid-row.Mui-hovered': {
      backgroundColor: `${hoverBg} !important`,
    },
    '& .MuiDataGrid-cell:focus, & .MuiDataGrid-columnHeader:focus': {
      outline: 'none',
    },
  };
}

function StateToggle({ state, onClick }: { state: SectionState; onClick: () => void }) {
  const theme = useTheme();
  const chipStyles = useMemo(() => {
    if (state === 'edit') {
      return {
        label: 'Edit',
        icon: EditOutlinedIcon,
        color: theme.palette.success.dark,
        borderColor: alpha(theme.palette.success.main, 0.35),
        backgroundColor: alpha(theme.palette.success.main, 0.12),
      };
    }
    if (state === 'hidden') {
      return {
        label: 'Hidden',
        icon: VisibilityOffOutlinedIcon,
        color: theme.palette.error.main,
        borderColor: alpha(theme.palette.error.main, 0.35),
        backgroundColor: alpha(theme.palette.error.main, 0.12),
      };
    }
    return {
      label: 'Read-Only',
      icon: LockOutlinedIcon,
      color: theme.palette.warning.main,
      borderColor: alpha(theme.palette.warning.main, 0.38),
      backgroundColor: alpha(theme.palette.warning.main, 0.12),
    };
  }, [state, theme]);
  const ChipIcon = chipStyles.icon;

  return (
    <Box
      component='button'
      onClick={onClick}
      sx={{
        ...ACCESS_CHIP_BUTTON_BASE_SX,
        border: `1px solid ${chipStyles.borderColor}`,
        backgroundColor: chipStyles.backgroundColor,
        color: chipStyles.color,
        outline: 'none',
      }}
    >
      <ChipIcon sx={{ fontSize: 14 }} />
      {chipStyles.label}
    </Box>
  );
}

interface TicketRulesSectionControlProps {
  ticketTypeId: string;
}

export function TicketRulesSectionControl({ ticketTypeId: _ticketTypeId }: TicketRulesSectionControlProps) {
  const theme = useTheme();
  const { filterButtonEl, setFilterButtonEl, columnsButtonEl, setColumnsButtonEl, isFilterActive, setFilterActive } = useFilterPanel();
  const [stateByForm, setStateByForm] = useState<Record<string, SectionState[][][]>>(buildStateData);
  const [selectedFormId, setSelectedFormId] = useState(FORMS[0].id);

  const selectedForm = useMemo(() => FORMS.find(form => form.id === selectedFormId) ?? FORMS[0], [selectedFormId]);
  const roleOptions = useMemo(() => ALL_ROLES.filter(role => selectedForm.roleIds.includes(role.id)), [selectedForm]);
  const [selectedRoleId, setSelectedRoleId] = useState(roleOptions[0].id);
  const selectedRoleIndex = useMemo(() => selectedForm.roleIds.findIndex(roleId => roleId === selectedRoleId), [selectedForm, selectedRoleId]);
  const safeRoleIndex = selectedRoleIndex >= 0 ? selectedRoleIndex : 0;
  const selectedFormState = stateByForm[selectedForm.id];

  const handleFormChange = useCallback((event: SelectChangeEvent<string>) => {
    const nextFormId = event.target.value;
    const nextForm = FORMS.find(form => form.id === nextFormId);
    if (!nextForm) return;
    setSelectedFormId(nextFormId);
    setSelectedRoleId(nextForm.roleIds[0]);
  }, []);

  const handleRoleChange = useCallback(
    (event: SelectChangeEvent<string>) => {
      const nextRoleId = event.target.value;
      if (!selectedForm.roleIds.includes(nextRoleId)) return;
      setSelectedRoleId(nextRoleId);
    },
    [selectedForm]
  );

  const handleCycle = useCallback(
    (sectionIndex: number, statusIndex: number) => {
      setStateByForm(prev => {
        const nextFormState = prev[selectedForm.id].map(section => section.map(roleStates => [...roleStates]));
        nextFormState[sectionIndex][safeRoleIndex][statusIndex] = cycleState(nextFormState[sectionIndex][safeRoleIndex][statusIndex]);
        return { ...prev, [selectedForm.id]: nextFormState };
      });
    },
    [safeRoleIndex, selectedForm.id]
  );

  const rows = useMemo(
    () =>
      selectedForm.sections.map((section, sectionIndex) => ({
        id: section.id,
        sectionName: section.name,
        sectionIndex,
      })),
    [selectedForm.sections]
  );

  const columns = useMemo<GridColDef[]>(
    () => [
      {
        field: 'sectionName',
        headerName: 'FIELDS',
        minWidth: 260,
        flex: 1.4,
        sortable: false,
        filterable: true,
        disableColumnMenu: true,
      },
      ...STATUSES.map((status, statusIndex) => ({
        field: status.id,
        headerName: status.name,
        minWidth: 170,
        flex: 1,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        align: 'center' as const,
        headerAlign: 'center' as const,
        renderHeader: () => (
          <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
            <FontAwesomeIcon icon={faCircleSolid} style={{ fontSize: 6, color: status.color }} />
            <Typography variant='overline'>{status.name}</Typography>
          </Box>
        ),
        renderCell: params => (
          <StateToggle
            state={selectedFormState[params.row.sectionIndex][safeRoleIndex][statusIndex]}
            onClick={() => handleCycle(params.row.sectionIndex, statusIndex)}
          />
        ),
      })),
    ],
    [handleCycle, safeRoleIndex, selectedFormState]
  );

  const toolbarFilters = useMemo(
    () => (
      <Stack direction='row' spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
        <FormControl size='small' sx={{ minWidth: 190 }}>
          <InputLabel id='section-control-form-label'>Form</InputLabel>
          <Select
            labelId='section-control-form-label'
            value={selectedForm.id}
            label='Form'
            onChange={handleFormChange}
            sx={{ '& .MuiSelect-select': { py: 1.125, fontSize: '0.875rem', fontWeight: 600 } }}
          >
            {FORMS.map(form => (
              <MenuItem key={form.id} value={form.id}>
                {form.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size='small' sx={{ minWidth: 180 }}>
          <InputLabel id='section-control-role-label'>Role</InputLabel>
          <Select
            labelId='section-control-role-label'
            value={selectedRoleId}
            label='Role'
            onChange={handleRoleChange}
            sx={{ '& .MuiSelect-select': { py: 1.125, fontSize: '0.875rem', fontWeight: 600 } }}
          >
            {roleOptions.map(role => (
              <MenuItem key={role.id} value={role.id}>
                {role.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Stack>
    ),
    [handleFormChange, handleRoleChange, roleOptions, selectedForm.id, selectedRoleId]
  );

  const toolbarSlotProps = useMemo(
    () => ({
      showCreateButton: false,
      loadingState: false,
      showSearchBar: true,
      searchPlaceholder: 'Search',
      showFilterButton: true,
      showColumnsButton: true,
      showDensitySelector: true,
      setFilterButtonEl,
      setColumnsButtonEl,
      setFilterActive,
      showCustomFilterButton: false,
      toolbarSlotAfterSearch: toolbarFilters,
    }),
    [setColumnsButtonEl, setFilterActive, setFilterButtonEl, toolbarFilters]
  );

  const panelSlotProps = useMemo(
    () => ({
      anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
      ...(!isFilterActive ? { placement: 'bottom-end' as const } : {}),
    }),
    [columnsButtonEl, filterButtonEl, isFilterActive]
  );

  const columnsPanelSlotProps = useMemo(
    () => ({
      sx: {
        [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]: {
          display: 'none',
        },
      },
    }),
    []
  );

  const dataGridSlots = useMemo(
    () => ({
      toolbar: CustomToolbar,
      noRowsOverlay: CustomNoRowsOverlay,
    }),
    []
  );

  const dataGridSlotProps = useMemo(
    () => ({
      toolbar: toolbarSlotProps,
      panel: panelSlotProps,
      columnsPanel: columnsPanelSlotProps,
    }),
    [columnsPanelSlotProps, panelSlotProps, toolbarSlotProps]
  );

  const dataGridInitialState = useMemo(
    () => ({
      pagination: {
        paginationModel: { pageSize: 100 },
      },
    }),
    []
  );

  return (
    <>
      <Card sx={{ mt: 2 }}>
        <div
          style={{
            height: 'calc(100vh - 252px)',
            width: '100%',
          }}
        >
          <StyledDataGrid
            rows={rows}
            columns={columns}
            disableRowSelectionOnClick
            disableColumnResize
            autoHeight
            initialState={dataGridInitialState}
            slots={dataGridSlots}
            slotProps={dataGridSlotProps}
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
          />
        </div>
      </Card>
      <Grid container spacing={0} mt={2}>
        <Grid item xl={12} md={12} sx={{ margin: '0 auto' }}>
          <Stack display='flex' flexDirection='row' justifyContent='flex-end' gap={2}>
            <Button variant='text' color='inherit'>
              Discard
            </Button>
            <Button variant='contained' color='primary'>
              Save
            </Button>
          </Stack>
        </Grid>
      </Grid>
    </>
  );
}
