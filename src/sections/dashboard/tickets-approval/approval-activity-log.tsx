'use client';

import { Avatar, Box, Stack } from '@mui/material';
import { GridColDef, GridDensity } from '@mui/x-data-grid-pro';
import React, { useState } from 'react';

import { StyledDataGrid, formatCustomCompleteDate, formatCustomTime, stringAvatar, replaceWithAnchorTag } from '@/custom-components/reusable-functions/functions';
import { CustomToolbarDrawer } from '@/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar-drawers';
import { dataGridStylesDrawerListView } from '@/custom-components/custom-datagridpro/dataGridStyles';
import { useDateTimeFormats } from '@/custom-hooks';
import { ActivityApprovalsRowsData } from '@/app/dashboard/locations/table-data/activitylog-summaryView-row-data';
import type { AvatarBackgroundColor } from '@/custom-components/avatar-background-color/avatarBgColor';

interface ApprovalActivityLogProps {
  density: GridDensity;
  onDensityChange: (newDensity: GridDensity) => void;
  avatarBackgroundColors: AvatarBackgroundColor[];
}

export const ApprovalActivityLog = ({ density, onDensityChange, avatarBackgroundColors }: ApprovalActivityLogProps) => {
  const { dateFormat: storedDateFormat, timeFormat: storedTimeFormat } = useDateTimeFormats();
  const [drawerFilterButtonEl, setDrawerFilterButtonEl] = useState<HTMLButtonElement | null>(null);
  const [, setFilterActive] = useState(false);

  const columnsActivity: GridColDef[] = [
    {
      field: 'title',
      headerName: 'Category',
      minWidth: 80,
      flex: 0.1,
      display: 'flex',
    },
    {
      field: 'action',
      headerName: 'Action',
      minWidth: 140,
      flex: 0.2,
      display: 'flex',
      renderCell: (params: any) => (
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
          {replaceWithAnchorTag(params.value, params.row.actionLink, params.row.redirectUrl)}
        </Box>
      ),
    },
    {
      field: 'createdBy',
      headerName: 'Perfomed By',
      minWidth: 80,
      flex: 0.14,
      display: 'flex',
      renderCell: (params: any) => (
        <Box>
          <Stack direction='row' gap={0.5} alignItems='center'>
            <Avatar
              sx={{
                width: '25px',
                height: '25px',
                fontSize: '12px',
                backgroundColor: avatarBackgroundColors.find(color => color.id === params.row.id)?.color || '#FFFFFF',
              }}
              {...stringAvatar(params.value)}
            />
            {params.value}
          </Stack>
        </Box>
      ),
    },
    {
      field: 'date',
      headerName: 'Date & Time',
      minWidth: 120,
      flex: 0.2,
      display: 'flex',
      renderCell: (params: any) => (
        <Box>
          {formatCustomCompleteDate(params.value, storedDateFormat)} - {formatCustomTime(params.row.time, storedTimeFormat)}
        </Box>
      ),
    },
  ];

  return (
    <div style={{ height: 'calc(100dvh - 172px)', margin: '16px 0px 0px -16px' }}>
      <StyledDataGrid
        rows={ActivityApprovalsRowsData}
        columns={columnsActivity}
        density={density}
        onDensityChange={onDensityChange}
        sx={dataGridStylesDrawerListView}
        getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
        disableRowSelectionOnClick
        disableVirtualization
        slots={{
          toolbar: CustomToolbarDrawer,
        }}
        slotProps={{
          panel: {
            anchorEl: drawerFilterButtonEl,
            placement: 'bottom',
          },
          toolbar: {
            setDrawerFilterButtonEl,
            setFilterActive,
            showViewButton: true,
            showCreateButton: false,
            showColumnsButton: false,
            showFilterButton: false,
            buttonText: 'Create',
          } as any,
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
  );
};
