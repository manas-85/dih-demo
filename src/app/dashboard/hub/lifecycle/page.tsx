'use client';

import { useEffect, useMemo, useState } from 'react';
import { Box, Button, Card, Stack, Typography } from '@mui/material';
import { GridColDef, GridDensity } from '@mui/x-data-grid-premium';
import { faAngleDown } from '@fortawesome/pro-light-svg-icons';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { StyledDataGrid, CustomNoResultOverlay, CustomNoRowsOverlay } from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { CustomToolbarProps } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { useGridDensity } from '@/custom-hooks';

type LifecycleStatus = 'Pending' | 'Confirmed' | 'Executing' | 'Completed' | 'Failed';

interface LifecycleRecord {
  id: number;
  target: string;
  from: string;
  to: string;
  sourcePath: string;
  destination: string;
  status: LifecycleStatus;
  stagedAgo: string;
}

const STATUS_FILTERS: LifecycleStatus[] = ['Pending', 'Confirmed', 'Executing', 'Completed', 'Failed'];

const STATUS_COLORS: Record<LifecycleStatus, { color: string; bg: string }> = {
  Pending: { color: '#D97706', bg: '#FFFBEB' },
  Confirmed: { color: '#0284C7', bg: '#EFF6FF' },
  Executing: { color: '#0F766E', bg: '#F0FDFA' },
  Completed: { color: '#16A34A', bg: '#F0FDF4' },
  Failed: { color: '#DC2626', bg: '#FEF2F2' },
};

function StatusBadge({ status }: { status: LifecycleStatus }) {
  const colors = STATUS_COLORS[status];

  return (
    <Box
      component='span'
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        height: 24,
        px: 1,
        borderRadius: '6px',
        bgcolor: colors.bg,
        color: colors.color,
        fontSize: '12px',
        fontWeight: 600,
        whiteSpace: 'nowrap',
      }}
    >
      {status}
    </Box>
  );
}

function LifecycleEmptyOverlay() {
  return <CustomNoRowsOverlay text='No lifecycle tasks' description='No folder reorganisations have been staged yet.' />;
}

export default function Page() {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const [density, setDensity] = useGridDensity();
  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [filterButtonEl, setFilterButtonEl] = useState<HTMLButtonElement | null>(null);
  const [isFilterActive, setFilterActive] = useState(false);
  const [selectedStatusFilters, setSelectedStatusFilters] = useState<LifecycleStatus[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const allRecords = useMemo<LifecycleRecord[]>(() => [], []);

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo title='Lifecycle moves' showProjectInfo={true} subTitle='Staged folder reorganisations awaiting human confirmation, in flight, or done' />
      );
    }
  }, [isMounted, setComponent]);

  const filteredRecords = useMemo(() => {
    const byStatus = selectedStatusFilters.length === 0 ? allRecords : allRecords.filter(record => selectedStatusFilters.includes(record.status));
    const query = searchQuery.trim().toLowerCase();
    if (!query) return byStatus;

    return byStatus.filter(record => {
      const haystack = [record.target, record.from, record.to, record.sourcePath, record.destination, record.status, record.stagedAgo].join(' ').toLowerCase();
      return haystack.includes(query);
    });
  }, [allRecords, searchQuery, selectedStatusFilters]);

  const handleStatusToggle = (status: LifecycleStatus) => {
    setSelectedStatusFilters(prev => (prev.includes(status) ? prev.filter(value => value !== status) : [...prev, status]));
  };

  const columns = useMemo<GridColDef<LifecycleRecord>[]>(
    () => [
      {
        field: 'target',
        headerName: 'TARGET',
        flex: 0.9,
        minWidth: 120,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Typography variant='body2' fontWeight={600} noWrap title={params.row.target}>
            {params.row.target}
          </Typography>
        ),
      },
      {
        field: 'from',
        headerName: 'FROM',
        flex: 0.7,
        minWidth: 100,
        sortable: false,
      },
      {
        field: 'to',
        headerName: 'TO',
        flex: 0.7,
        minWidth: 100,
        sortable: false,
      },
      {
        field: 'sourcePath',
        headerName: 'SOURCE PATH',
        flex: 1.1,
        minWidth: 160,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Typography variant='body2' color='text.secondary' noWrap title={params.row.sourcePath}>
            {params.row.sourcePath}
          </Typography>
        ),
      },
      {
        field: 'destination',
        headerName: 'DESTINATION',
        flex: 1.1,
        minWidth: 160,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Typography variant='body2' color='text.secondary' noWrap title={params.row.destination}>
            {params.row.destination}
          </Typography>
        ),
      },
      {
        field: 'status',
        headerName: 'STATUS',
        flex: 0.7,
        minWidth: 110,
        sortable: false,
        display: 'flex',
        renderCell: params => <StatusBadge status={params.row.status} />,
      },
      {
        field: 'stagedAgo',
        headerName: 'STAGED',
        flex: 0.55,
        minWidth: 90,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Typography variant='body2' color='text.secondary'>
            {params.row.stagedAgo}
          </Typography>
        ),
      },
      {
        field: 'action',
        headerName: 'ACTION',
        flex: 0.55,
        minWidth: 90,
        sortable: false,
        filterable: false,
        display: 'flex',
        renderCell: () => (
          <Button size='small' variant='text' sx={{ minWidth: 0, px: 0.5, fontWeight: 600, color: 'info.main' }}>
            Review
          </Button>
        ),
      },
    ],
    []
  );

  return (
    <Stack spacing={0} sx={{ px: { xs: 1.5, md: 2.5 }, py: 2 }}>
      <Box
        sx={{
          borderBottom: '1px solid',
          borderBottomColor: theme => (theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2'),
          mt: -1,
          mx: { xs: -1.5, md: -2.5 },
        }}
      />
      <Box sx={{ pt: 2 }}>
        <Card
          sx={{
            flex: 1,
            minHeight: 0,
            borderRadius: 2,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          <Box sx={{ height: 'calc(100dvh - 130px)', minHeight: 420, width: '100%' }}>
            <StyledDataGrid
              rows={filteredRecords}
              columns={columns}
              density={density}
              onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
              sx={dataGridStylesListView}
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 25,
                  },
                },
              }}
              getRowClassName={() => 'super-app-theme--active'}
              pageSizeOptions={[25, 50, 100]}
              pagination
              disableRowSelectionOnClick
              disableAggregation
              disableRowGrouping
              slots={{
                toolbar: CustomToolbar,
                noRowsOverlay: LifecycleEmptyOverlay,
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
                  setColumnsButtonEl,
                  setFilterButtonEl,
                  setFilterActive,
                  loadingState: false,
                  showEllipsisButton: false,
                  showEllipsisMenuButton: false,
                  showCreateButton: false,
                  showFilterButton: true,
                  showCustomFilterButton: false,
                  showCustomChecklistButton: true,
                  customChecklistButtonProps: {
                    buttonText: 'Quick filter',
                    endIcon: faAngleDown,
                    buttonColor: 'inherit',
                    buttonVariant: 'text',
                    allSelected: selectedStatusFilters.length === 0 || selectedStatusFilters.length === STATUS_FILTERS.length,
                    multiSelectSelectedValues: selectedStatusFilters,
                    menuItems: [
                      {
                        title: 'All',
                        value: 'All',
                        onClick: () => setSelectedStatusFilters([]),
                      },
                      ...STATUS_FILTERS.map(status => ({
                        title: status,
                        value: status,
                        onClick: () => handleStatusToggle(status),
                      })),
                    ],
                  },
                  showSearchBar: true,
                  searchPlaceholder: 'Search',
                  searchValue: searchQuery,
                  enableRealTimeFiltering: true,
                  onSearchSubmit: setSearchQuery,
                  showExportButton: true,
                } as CustomToolbarProps,
              }}
            />
          </Box>
        </Card>
      </Box>
    </Stack>
  );
}
