'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Card, Link, Stack, Tab, Typography, useTheme } from '@mui/material';
import { GridColDef, GridDensity } from '@mui/x-data-grid-premium';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { StyledDataGrid, CustomNoResultOverlay, CustomNoRowsOverlay, convertHexToRGBA } from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { CustomToolbarProps } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { atlasPrimaryTabsContainerSx, PrimaryUnderlineTabs } from 'src/custom-components/primary-tabs/primary-tabs';
import { useGridDensity } from '@/custom-hooks';
import { getConfidenceTone, getSemanticToneColor } from '@/lib/theme/dashboard-module-theme';
import { SeverityPill } from 'src/components/severity-pill';
import { TriageDetailDrawer } from './triage-detail-drawer';

type TriageSource = 'Deterministic' | 'LLM (full)' | 'LLM (mini)';
type ConfidenceLevel = 'Low' | 'Mid' | 'High';
type TriageTab = 'open' | 'auto-filed';

interface TriageRecord {
  id: number;
  filename: string;
  suggestedPath: string;
  source: TriageSource;
  confidencePercent: number;
  confidenceLevel: ConfidenceLevel;
  reason: string;
  reclassifier: string;
  createdAgo: string;
  tab: TriageTab;
}

const TOTAL_OPEN = 5873;
const AUTO_FILED_TODAY = 0;

const BASE_OPEN_RECORDS: Omit<TriageRecord, 'id' | 'tab'>[] = [
  {
    filename: 'Philippe.xlsx',
    suggestedPath: '/DIH/Functions/HR/Employment',
    source: 'LLM (full)',
    confidencePercent: 65,
    confidenceLevel: 'Mid',
    reason: 'Rule/LLM disagreement',
    reclassifier: '',
    createdAgo: '2h ago',
  },
  {
    filename: '',
    suggestedPath: '',
    source: 'Deterministic',
    confidencePercent: 0,
    confidenceLevel: 'Low',
    reason: 'Ambiguous rules',
    reclassifier: '',
    createdAgo: '6m ago',
  },
  {
    filename: 'image007.png',
    suggestedPath: '',
    source: 'Deterministic',
    confidencePercent: 0,
    confidenceLevel: 'Low',
    reason: 'Rule/LLM disagreement',
    reclassifier: '',
    createdAgo: '6m ago',
  },
  {
    filename: 'image012.png',
    suggestedPath: '',
    source: 'LLM (full)',
    confidencePercent: 98,
    confidenceLevel: 'High',
    reason: 'Ambiguous rules',
    reclassifier: '',
    createdAgo: '6m ago',
  },
  {
    filename: 'UBS-Requirements.xlsx',
    suggestedPath: '/DIH/Suppliers/Banking/UBS-Requirements',
    source: 'Deterministic',
    confidencePercent: 0,
    confidenceLevel: 'Low',
    reason: 'Ambiguous rules',
    reclassifier: '',
    createdAgo: '1h ago',
  },
  {
    filename: 'UBS-Requirements.xlsx',
    suggestedPath: '/DIH/Suppliers/Banking/UBS-Requirements',
    source: 'LLM (full)',
    confidencePercent: 85,
    confidenceLevel: 'High',
    reason: 'Ambiguous rules',
    reclassifier: '',
    createdAgo: '1h ago',
  },
  {
    filename: 'UBS-Requirements.xlsx',
    suggestedPath: '/DIH/Suppliers/Banking/UBS-Requirements',
    source: 'LLM (mini)',
    confidencePercent: 50,
    confidenceLevel: 'Mid',
    reason: 'Ambiguous rules',
    reclassifier: '',
    createdAgo: '1h ago',
  },
  {
    filename: '',
    suggestedPath: '/DIH/Unclassified',
    source: 'Deterministic',
    confidencePercent: 74,
    confidenceLevel: 'Mid',
    reason: 'Ambiguous rules',
    reclassifier: '',
    createdAgo: '1h ago',
  },
  {
    filename: '',
    suggestedPath: '/DIH/Unclassified',
    source: 'Deterministic',
    confidencePercent: 74,
    confidenceLevel: 'Mid',
    reason: 'Rule/LLM disagreement',
    reclassifier: '',
    createdAgo: '1h ago',
  },
  {
    filename: 'Priloga 2_NBO_Projekt.pdf',
    suggestedPath: '',
    source: 'Deterministic',
    confidencePercent: 0,
    confidenceLevel: 'Low',
    reason: 'Ambiguous rules',
    reclassifier: '',
    createdAgo: '16h ago',
  },
  {
    filename: '13861000_#504717927v4_DI...',
    suggestedPath: '/DIH/Suppliers/Advisor...',
    source: 'LLM (full)',
    confidencePercent: 70,
    confidenceLevel: 'Mid',
    reason: 'Rule/LLM disagreement',
    reclassifier: '',
    createdAgo: '16h ago',
  },
  {
    filename: '13896000_#505080447v2_11...',
    suggestedPath: '',
    source: 'LLM (mini)',
    confidencePercent: 0,
    confidenceLevel: 'Low',
    reason: 'Ambiguous rules',
    reclassifier: '',
    createdAgo: '20h ago',
  },
  {
    filename: 'Digital Infrastructure Asia H...',
    suggestedPath: '/DIH/Entities/Group/Di...',
    source: 'Deterministic',
    confidencePercent: 96,
    confidenceLevel: 'High',
    reason: 'Ambiguous rules',
    reclassifier: '',
    createdAgo: '20h ago',
  },
  {
    filename: 'Egypt, Algeria, Libya etc.pptx',
    suggestedPath: '/DIH/Suppliers/Advisor...',
    source: 'LLM (full)',
    confidencePercent: 85,
    confidenceLevel: 'High',
    reason: 'Rule/LLM disagreement',
    reclassifier: '',
    createdAgo: '23h ago',
  },
  {
    filename: '13887000_#504866547v1_Im...',
    suggestedPath: '',
    source: 'Deterministic',
    confidencePercent: 0,
    confidenceLevel: 'Low',
    reason: 'Always-triage folder',
    reclassifier: '',
    createdAgo: '23h ago',
  },
];

function buildOpenRecords(): TriageRecord[] {
  return Array.from({ length: TOTAL_OPEN }, (_, index) => {
    const base = BASE_OPEN_RECORDS[index % BASE_OPEN_RECORDS.length];
    return {
      id: index + 1,
      ...base,
      tab: 'open',
      filename:
        index < BASE_OPEN_RECORDS.length
          ? base.filename
          : base.filename
            ? `${base.filename.replace(/(\.[^.]+)?$/, '')}_${index + 1}${base.filename.match(/\.[^.]+$/)?.[0] ?? ''}`
            : '',
    };
  });
}

function ConfidenceCell({ percent, level }: { percent: number; level: ConfidenceLevel }) {
  const theme = useTheme();
  const color = getSemanticToneColor(theme, getConfidenceTone(level));

  return (
    <Typography variant='body2' sx={{ color, fontWeight: 600, whiteSpace: 'nowrap' }}>
      {percent}% {level}
    </Typography>
  );
}

const renderOutlinePill = (label: string, accentColor: string) => (
  <SeverityPill
    sx={theme => ({
      color: accentColor,
      backgroundColor: theme.palette.mode === 'dark' ? 'transparent' : theme.palette.background.paper,
      borderColor: convertHexToRGBA(accentColor, theme.palette.mode === 'dark' ? 72 : 40),
      borderStyle: 'solid',
      borderWidth: 1,
    })}
  >
    {label}
  </SeverityPill>
);

function OpenStatusPill() {
  const theme = useTheme();
  return renderOutlinePill('OPEN', getSemanticToneColor(theme, 'warning'));
}

function EmptyPath() {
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
  const [activeTab, setActiveTab] = useState<TriageTab>('open');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRecord, setSelectedRecord] = useState<TriageRecord | null>(null);

  const allOpenRecords = useMemo(() => buildOpenRecords(), []);

  useEffect(() => {
    if (isMounted()) {
      setComponent(<NavInfo title='Triage' subTitle="Documents the engine couldn't auto-file — pick a destination or dismiss" />);
    }
  }, [isMounted, setComponent]);

  const filteredRecords = useMemo(() => {
    const sourceRecords = activeTab === 'open' ? allOpenRecords : [];
    const query = searchQuery.trim().toLowerCase();
    if (!query) return sourceRecords;

    return sourceRecords.filter(record => {
      const haystack = [record.filename, record.suggestedPath, record.source, record.reason].join(' ').toLowerCase();
      return haystack.includes(query);
    });
  }, [activeTab, allOpenRecords, searchQuery]);

  const handleTabChange = (_event: React.SyntheticEvent, value: TriageTab) => {
    setActiveTab(value);
    setSearchQuery('');
  };

  const handleOpenRecord = useCallback((record: TriageRecord) => {
    setSelectedRecord(record);
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setSelectedRecord(null);
  }, []);

  const columns = useMemo<GridColDef<TriageRecord>[]>(
    () => [
      {
        field: 'filename',
        headerName: 'FILENAME',
        flex: 1.2,
        minWidth: 200,
        sortable: false,
        display: 'flex',
        renderCell: params => {
          if (!params.row.filename) return <EmptyPath />;
          return (
            <Link
              component='button'
              variant='body2'
              underline='hover'
              onClick={() => handleOpenRecord(params.row)}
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
              {params.row.filename}
            </Link>
          );
        },
      },
      {
        field: 'suggestedPath',
        headerName: 'SUGGESTED PATH',
        flex: 1.1,
        minWidth: 180,
        sortable: false,
        display: 'flex',
        renderCell: params =>
          params.row.suggestedPath ? (
            <Typography variant='body2' color='text.secondary' noWrap title={params.row.suggestedPath}>
              {params.row.suggestedPath}
            </Typography>
          ) : (
            <EmptyPath />
          ),
      },
      {
        field: 'source',
        headerName: 'SOURCE',
        flex: 0.7,
        minWidth: 120,
        sortable: false,
      },
      {
        field: 'confidencePercent',
        headerName: 'CONFIDENCE',
        flex: 0.65,
        minWidth: 110,
        sortable: false,
        display: 'flex',
        renderCell: params => <ConfidenceCell percent={params.row.confidencePercent} level={params.row.confidenceLevel} />,
      },
      {
        field: 'reason',
        headerName: 'REASON',
        flex: 0.9,
        minWidth: 150,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Typography variant='body2' noWrap title={params.row.reason}>
            {params.row.reason}
          </Typography>
        ),
      },
      {
        field: 'reclassifier',
        headerName: 'RECLASSIFIER',
        flex: 0.55,
        minWidth: 110,
        sortable: false,
        display: 'flex',
        renderCell: params =>
          params.row.reclassifier ? (
            <Typography variant='body2' noWrap>
              {params.row.reclassifier}
            </Typography>
          ) : (
            <EmptyPath />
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
        renderCell: () => <OpenStatusPill />,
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
    [handleOpenRecord]
  );

  return (
    <Stack spacing={0} sx={{ px: { xs: 1.5, md: 2.5 }, py: 2 }}>
      <Box sx={atlasPrimaryTabsContainerSx}>
        <PrimaryUnderlineTabs value={activeTab} onChange={handleTabChange} aria-label='hub triage tabs'>
          <Tab value='open' label={`Open (${TOTAL_OPEN.toLocaleString()})`} />
          <Tab value='auto-filed' label={`Auto-filed today (${AUTO_FILED_TODAY.toLocaleString()})`} />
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

      <TriageDetailDrawer record={selectedRecord} onClose={handleCloseDrawer} />
    </Stack>
  );
}
