import React, { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import Groups2RoundedIcon from '@mui/icons-material/Groups2Rounded';
import { CustomWidgetCard } from '@/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import {
  faPlus,
  faCheckCircle,
  faLock,
  faTimesCircle,
  faTriangleExclamation,
  faServer,
  faUserGear,
  faUsersMedical,
  faEllipsisStrokeVertical,
} from '@fortawesome/pro-light-svg-icons';
import { useMediaQuery, useTheme } from '@mui/system';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { dataGridStylesListView } from '@/custom-components/custom-datagridpro/dataGridStyles';
import { GridColDef, GridDensity } from '@mui/x-data-grid';
import { CustomNoResultOverlay, CustomNoRowsOverlay, StyledDataGrid } from '@/custom-components/reusable-functions/functions';
import { CustomToolbar } from '@/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { useLoadingDelay, useDateTimeFormats, useGridDensity, useFilterPanel } from '@/custom-hooks';
import { Scrollbar } from '@/components/scrollbar';
import SvgIcon from '@mui/icons-material/EditOutlined';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Skeleton } from '@mui/material';
import { InputLabel, FormControl, MenuItem } from '@mui/material';
import Select from '@mui/material/Select';

type AccessValue = 'allow' | 'deny';
type PermissionField = 'create' | 'edit' | 'delete' | 'view' | 'review';

interface RoleRule {
  role: string;
  create: AccessValue;
  edit: AccessValue;
  delete: AccessValue;
  view: AccessValue;
  review: AccessValue;
  dataScope: string;
  priority: number;
}

const statuses = ['Draft', 'In Progress', 'QC Review', 'Correction', 'Completed'];
const availableUsers = ['Ahmed K.', 'Sara M.', 'Roza A.', 'John S.', 'Fatima N.', 'Michael B.'];
const availableRoleOptions = ['Supervisor', 'Technician', 'QC Reviewer', 'Regional Manager', 'External Auditor', 'Approver', 'Planner', 'Requester'];

const initialRules: RoleRule[] = [];

const valueCycle: Record<AccessValue, AccessValue> = {
  allow: 'deny',
  deny: 'allow',
};

const permissionColumns: Array<{ field: PermissionField; headerName: string; minWidth: number }> = [
  { field: 'create', headerName: 'Create', minWidth: 110 },
  { field: 'edit', headerName: 'Edit', minWidth: 110 },
  { field: 'delete', headerName: 'Delete', minWidth: 110 },
  /* { field: 'view', headerName: 'View', minWidth: 110 }, */
  { field: 'review', headerName: 'Review', minWidth: 110 },
];

const getValueChipStyles = (value: AccessValue) => {
  switch (value) {
    case 'allow':
      return {
        icon: <FontAwesomeIcon icon={faCheckCircle} fontSize='24px' />,
        color: '#3CB179',
        backgroundColor: 'rgba(60,177,121,0.14)',
        borderColor: 'rgba(60,177,121,0.45)',
        label: 'Allow',
      };
    case 'deny':
      return {
        icon: <FontAwesomeIcon icon={faTimesCircle} fontSize='24px' />,
        color: '#ED4B5C',
        backgroundColor: 'rgba(237,75,92,0.14)',
        borderColor: 'rgba(237,75,92,0.45)',
        label: 'Deny',
      };
  }
};

const getDataScopeChipIcon = (scope: string) => (scope === 'All' ? <Groups2RoundedIcon sx={{ fontSize: 16 }} /> : <PersonRoundedIcon sx={{ fontSize: 16 }} />);

export const TicketRulesFieldsVisibility = () => {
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
          getRowId={row => row.role}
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
            pinnedColumns: {
              right: ['Actions'],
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
              showCreateButton: true,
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
    </Card>
  );
};
