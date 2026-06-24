'use client';

import { useEffect, useMemo, useState } from 'react';
import { Box, Button, Card, Link, Stack, Tab, Typography, useTheme } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { alpha } from '@mui/material/styles';
import { GridColDef, GridDensity } from '@mui/x-data-grid-premium';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { StyledDataGrid, CustomNoResultOverlay, CustomNoRowsOverlay } from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { CustomToolbarProps } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { atlasPrimaryTabsContainerSx, PrimaryUnderlineTabs } from 'src/custom-components/primary-tabs/primary-tabs';
import { useGridDensity } from '@/custom-hooks';
import { getConfidenceTone, getSemanticToneColor } from '@/lib/theme/dashboard-module-theme';

type MergeDetection = 'Hash collision' | 'Filename versioning' | 'Human flag';
type MergeTab = 'open' | 'auto-merged';

interface MergeRecord {
  id: number;
  primary: string;
  primaryPath: string;
  candidate: string;
  candidatePath: string;
  detection: MergeDetection;
  score: number;
  autoSuggest: string;
  createdAgo: string;
  tab: MergeTab;
}

const TOTAL_OPEN = 0;
const AUTO_MERGED_TODAY = 0;

function getScoreColor(theme: Theme, score: number) {
  const tone = score >= 85 ? 'success' : score >= 50 ? 'warning' : 'error';
  return getSemanticToneColor(theme, tone);
}

function FilenameCell({ filename, path }: { filename: string; path: string }) {
  return (
    <Stack spacing={0} sx={{ minWidth: 0, py: 0.25 }}>
      <Link
        component='button'
        variant='body2'
        underline='hover'
        onClick={() => undefined}
        sx={{
          fontWeight: 500,
          textAlign: 'left',
          maxWidth: '100%',
          display: 'block',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {filename}
      </Link>
      {path ? (
        <Typography variant='caption' color='text.secondary' noWrap title={path}>
          {path}
        </Typography>
      ) : null}
    </Stack>
  );
}

function ScoreCell({ score }: { score: number }) {
  const theme = useTheme();
  return (
    <Typography variant='body2' sx={{ color: getScoreColor(theme, score), fontWeight: 600 }}>
      {score}%
    </Typography>
  );
}

function OpenStatusButton() {
  const theme = useTheme();
  const warningColor = getSemanticToneColor(theme, 'warning');

  return (
    <Button
      size='small'
      variant='outlined'
      sx={{
        minWidth: 58,
        height: 26,
        px: 1.25,
        fontSize: '11px',
        fontWeight: 700,
        letterSpacing: 0.4,
        lineHeight: 1,
        color: warningColor,
        borderColor: warningColor,
        bgcolor: 'background.paper',
        '&:hover': {
          borderColor: theme.palette.warning.dark,
          bgcolor: alpha(warningColor, 0.06),
        },
      }}
    >
      OPEN
    </Button>
  );
}

function EmptyValue() {
  return (
    <Typography variant='body2' color='text.disabled'>
      —
    </Typography>
  );
}

export default function Page() {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const [density, setDensity] = useGridDensity();
  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [filterButtonEl, setFilterButtonEl] = useState<HTMLButtonElement | null>(null);
  const [isFilterActive, setFilterActive] = useState(false);
  const [activeTab, setActiveTab] = useState<MergeTab>('open');
  const [searchQuery, setSearchQuery] = useState('');

  const allRecords = useMemo<MergeRecord[]>(() => [], []);

  useEffect(() => {
    if (isMounted()) {
      setComponent(<NavInfo title='Merge' subTitle='Candidate duplicate pairs detected by hash collision, filename versioning, or human flag' />);
    }
  }, [isMounted, setComponent]);

  const filteredRecords = useMemo(() => {
    const sourceRecords = allRecords.filter(record => record.tab === activeTab);
    const query = searchQuery.trim().toLowerCase();
    if (!query) return sourceRecords;

    return sourceRecords.filter(record => {
      const haystack = [record.primary, record.primaryPath, record.candidate, record.candidatePath, record.detection, record.autoSuggest]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [activeTab, allRecords, searchQuery]);

  const handleTabChange = (_event: React.SyntheticEvent, value: MergeTab) => {
    setActiveTab(value);
    setSearchQuery('');
  };

  const emptyOverlay = useMemo(() => {
    if (activeTab === 'open') {
      return function MergeOpenEmptyOverlay() {
        return <CustomNoRowsOverlay text='No open merge candidates' description='Duplicate pairs will appear here when detected.' />;
      };
    }

    return function MergeAutoMergedEmptyOverlay() {
      return <CustomNoRowsOverlay text='No auto-merged pairs today' description='Pairs merged automatically today will appear here.' />;
    };
  }, [activeTab]);

  const columns = useMemo<GridColDef<MergeRecord>[]>(
    () => [
      {
        field: 'primary',
        headerName: 'PRIMARY',
        flex: 1.2,
        minWidth: 200,
        sortable: false,
        display: 'flex',
        renderCell: params => <FilenameCell filename={params.row.primary} path={params.row.primaryPath} />,
      },
      {
        field: 'candidate',
        headerName: 'CANDIDATE',
        flex: 1.2,
        minWidth: 200,
        sortable: false,
        display: 'flex',
        renderCell: params => <FilenameCell filename={params.row.candidate} path={params.row.candidatePath} />,
      },
      {
        field: 'detection',
        headerName: 'DETECTION',
        flex: 0.8,
        minWidth: 140,
        sortable: false,
      },
      {
        field: 'score',
        headerName: 'SCORE',
        flex: 0.45,
        minWidth: 80,
        sortable: false,
        display: 'flex',
        renderCell: params => <ScoreCell score={params.row.score} />,
      },
      {
        field: 'autoSuggest',
        headerName: 'AUTO-SUGGEST',
        flex: 0.8,
        minWidth: 130,
        sortable: false,
        display: 'flex',
        renderCell: params =>
          params.row.autoSuggest ? (
            <Typography variant='body2' noWrap title={params.row.autoSuggest}>
              {params.row.autoSuggest}
            </Typography>
          ) : (
            <EmptyValue />
          ),
      },
      {
        field: 'status',
        headerName: 'STATUS',
        flex: 0.45,
        minWidth: 90,
        sortable: false,
        filterable: false,
        display: 'flex',
        align: 'center',
        headerAlign: 'center',
        renderCell: () => <OpenStatusButton />,
      },
      {
        field: 'createdAgo',
        headerName: 'CREATED',
        flex: 0.45,
        minWidth: 90,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Typography variant='body2' color='text.secondary'>
            {params.row.createdAgo}
          </Typography>
        ),
      },
    ],
    []
  );

  return (
    <Stack spacing={0} sx={{ px: { xs: 1.5, md: 2.5 }, py: 2 }}>
      <Box sx={atlasPrimaryTabsContainerSx}>
        <PrimaryUnderlineTabs value={activeTab} onChange={handleTabChange} aria-label='hub merge tabs'>
          <Tab value='open' label={`Open (${TOTAL_OPEN.toLocaleString()})`} />
          <Tab value='auto-merged' label={`Auto-merged today (${AUTO_MERGED_TODAY.toLocaleString()})`} />
        </PrimaryUnderlineTabs>
      </Box>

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
                noRowsOverlay: emptyOverlay,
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
                  showSearchBar: true,
                  searchPlaceholder: 'Primary or candidate filename...',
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
