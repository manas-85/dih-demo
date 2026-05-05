'use client';

import type { Meta, StoryObj } from '@storybook/react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { DataGridPremium, type GridColDef } from '@mui/x-data-grid-premium';

import type { CustomToolbarProps } from './custom-toolbar';
import { CustomToolbar } from './custom-toolbar';

const columns: GridColDef[] = [
  { field: 'name', headerName: 'Name', flex: 1, minWidth: 160 },
  { field: 'status', headerName: 'Status', width: 120 },
];

const rows = [
  { id: 1, name: 'North DC', status: 'Active' },
  { id: 2, name: 'South DC', status: 'Planned' },
];

const toolbarProps: Partial<CustomToolbarProps> = {
  loadingState: false,
  showRefreshButton: true,
  showFilterButton: true,
  showExportButton: true,
  showColumnsButton: true,
  showDensitySelector: true,
  showSearchBar: true,
  searchPlaceholder: 'Search…',
};

const meta: Meta<typeof CustomToolbar> = {
  title: 'Custom/DataGridPro/CustomToolbar',
  component: CustomToolbar,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof CustomToolbar>;

function GridWithToolbar(overrides: Partial<CustomToolbarProps> = {}) {
  return (
    <Box sx={{ width: '100%', height: 420, p: 2 }}>
      <DataGridPremium
        rows={rows}
        columns={columns}
        disableRowSelectionOnClick
        slots={{ toolbar: CustomToolbar }}
        slotProps={{
          toolbar: { ...toolbarProps, ...overrides } as CustomToolbarProps,
        }}
      />
    </Box>
  );
}

export const Default: Story = {
  render: () => GridWithToolbar(),
};

export const Variants: Story = {
  render: () => (
    <Stack spacing={4} sx={{ p: 2 }}>
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Populated toolbar (interactive chrome)
        </Typography>
        {GridWithToolbar()}
      </Box>
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Loading toolbar skeleton
        </Typography>
        {GridWithToolbar({ loadingState: true })}
      </Box>
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Minimal toolbar flags
        </Typography>
        {GridWithToolbar({
          loadingState: false,
          showRefreshButton: false,
          showExportButton: false,
          showSearchBar: false,
          showFilterButton: true,
          showColumnsButton: true,
          showDensitySelector: false,
        })}
      </Box>
    </Stack>
  ),
};
