'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Avatar, Box, Button, Card, CardContent, IconButton, Stack, SvgIcon, Tooltip, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { GridColDef, GridDensity } from '@mui/x-data-grid-premium';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowUpRightFromSquare,
  faBan,
  faCalendarDay,
  faCaretDown,
  faEnvelope,
  faFloppyDisk,
  faRotateRight,
  faSparkles,
  faTableCells,
} from '@fortawesome/pro-light-svg-icons';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { StyledDataGrid, CustomNoResultOverlay, CustomNoRowsOverlay, convertHexToRGBA } from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { CustomToolbarProps } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import AdvancedFiltersPanel, { FilterCategoryMapping, filterHeaderType } from 'src/custom-components/custom-filter-view/custom-filter-view';
import { useFilterPanel, useGridDensity } from '@/custom-hooks';
import { SeverityPill } from 'src/components/severity-pill';

type PrimaryObject = 'DEAL' | 'SUPPLIER' | 'ENTITY';
type FilingSource = 'Email' | 'OneDrive';

interface QueueKpiCard {
  title: string;
  value: string;
  subtitle: string;
  color: string;
  icon: IconProp;
}

interface FiledRecord {
  id: number;
  filename: string;
  primaryObject: PrimaryObject;
  source: FilingSource;
  sourceOwner: string;
  location: string;
  arrivedAt: string;
  filedAt: string;
  interactions: number;
}

type HubAppliedFilters = {
  source: string[];
  primaryObject: string[];
  from: string[];
  to: string[];
};

const QUEUE_KPI_CARDS: QueueKpiCard[] = [
  {
    title: 'Total scanned',
    value: '123,008',
    subtitle: 'All documents tracked in the system',
    color: '#0284C7',
    icon: faTableCells,
  },
  {
    title: 'Scanned today',
    value: '74',
    subtitle: 'Documents scanned today',
    color: '#0EA5A4',
    icon: faCalendarDay,
  },
  {
    title: 'Open triage',
    value: '5,868',
    subtitle: 'Items needing human routing',
    color: '#F59E0B',
    icon: faEnvelope,
  },
  {
    title: 'Filed docs',
    value: '14,173',
    subtitle: 'Documents currently on SharePoint',
    color: '#22C55E',
    icon: faSparkles,
  },
  {
    title: 'Skipped docs',
    value: '102,432',
    subtitle: 'Screener drops + manual dismissals (admin only)',
    color: '#94A3B8',
    icon: faBan,
  },
];

const PRIMARY_OBJECT_COLORS: Record<PrimaryObject, string> = {
  DEAL: '#1D4ED8',
  SUPPLIER: '#C2410C',
  ENTITY: '#0F766E',
};

const renderAccentPill = (label: string, accentColor: string) => (
  <SeverityPill
    sx={theme => ({
      color: accentColor,
      backgroundColor: theme.palette.mode === 'dark' ? 'transparent' : convertHexToRGBA(accentColor, 12),
      borderColor: accentColor,
      borderStyle: 'solid',
      borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
    })}
  >
    {label}
  </SeverityPill>
);

const BASE_FILED_RECORDS: Omit<FiledRecord, 'id'>[] = [
  {
    filename: 'Project_Mesec_RooftopCo_Banks_Model_v3.xlsx',
    primaryObject: 'DEAL',
    source: 'Email',
    sourceOwner: 'Will Stocker',
    location: '/DIH/Deals/Active/MESEC/Ori...',
    arrivedAt: '2026-06-18 15:14',
    filedAt: '2026-06-18 15:15',
    interactions: 4,
  },
  {
    filename: 'Outlook-aei4ivo1.png',
    primaryObject: 'SUPPLIER',
    source: 'Email',
    sourceOwner: 'Tareq Mazhar',
    location: '/DIH/Suppliers/Active/Outl...',
    arrivedAt: '2026-06-18 14:52',
    filedAt: '2026-06-18 14:53',
    interactions: 0,
  },
  {
    filename: 'KZ-3A.xls',
    primaryObject: 'ENTITY',
    source: 'OneDrive',
    sourceOwner: 'Iyad Mazhar',
    location: '/DIH/Entities/Active/KZ-3A...',
    arrivedAt: '2026-06-18 14:10',
    filedAt: '2026-06-18 14:12',
    interactions: 1,
  },
  {
    filename: '05 - Project Heirloom - Extraction Process.pdf',
    primaryObject: 'DEAL',
    source: 'OneDrive',
    sourceOwner: 'Philippe Berard (OneDrive)',
    location: '/DIH/Deals/Active/Heirloom/...',
    arrivedAt: '2026-06-18 12:26',
    filedAt: '2026-06-18 12:30',
    interactions: 5,
  },
  {
    filename: '06 - Project Heirloom - Risk Register.pdf',
    primaryObject: 'DEAL',
    source: 'OneDrive',
    sourceOwner: 'Philippe Berard (OneDrive)',
    location: '/DIH/Deals/Active/Heirloom/...',
    arrivedAt: '2026-06-18 12:26',
    filedAt: '2026-06-18 12:30',
    interactions: 2,
  },
  {
    filename: '08 - Project Heirloom - CTI Purity Certificate.pdf',
    primaryObject: 'DEAL',
    source: 'OneDrive',
    sourceOwner: 'Philippe Berard (OneDrive)',
    location: '/DIH/Deals/Active/Heirloom/...',
    arrivedAt: '2026-06-18 12:26',
    filedAt: '2026-06-18 12:30',
    interactions: 0,
  },
  {
    filename: 'Supplier_Quote_TelecomParser_Q2.pdf',
    primaryObject: 'SUPPLIER',
    source: 'Email',
    sourceOwner: 'Basit Malik',
    location: '/DIH/Suppliers/Active/Telec...',
    arrivedAt: '2026-06-18 11:44',
    filedAt: '2026-06-18 11:45',
    interactions: 3,
  },
  {
    filename: 'DIH_Entity_Registration_Certificate.pdf',
    primaryObject: 'ENTITY',
    source: 'Email',
    sourceOwner: 'Philippe Berard',
    location: '/DIH/Entities/Active/DIH/...',
    arrivedAt: '2026-06-18 10:18',
    filedAt: '2026-06-18 10:20',
    interactions: 5,
  },
];

const TOTAL_FILED_RECORDS = 14173;

function PrimaryObjectPill({ label }: { label: PrimaryObject }) {
  return renderAccentPill(label, PRIMARY_OBJECT_COLORS[label]);
}

function buildFilterItems(values: string[]): filterHeaderType[] {
  const counts = values.reduce<Record<string, number>>((acc, val) => {
    acc[val] = (acc[val] ?? 0) + 1;
    return acc;
  }, {});

  return Object.entries(counts)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([label, count], idx) => ({
      id: idx + 1,
      label,
      count,
      checked: false,
    }));
}

function buildFiledRecords(): FiledRecord[] {
  return Array.from({ length: TOTAL_FILED_RECORDS }, (_, index) => {
    const base = BASE_FILED_RECORDS[index % BASE_FILED_RECORDS.length];
    return {
      id: index + 1,
      ...base,
      filename:
        index < BASE_FILED_RECORDS.length
          ? base.filename
          : `${base.filename.replace(/\.[^.]+$/, '')}_${index + 1}${base.filename.match(/\.[^.]+$/)?.[0] ?? ''}`,
    };
  });
}

function parseRecordDate(value: string) {
  return new Date(value.replace(' ', 'T') + ':00');
}

export default function Page() {
  const theme = useTheme();
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const [density, setDensity] = useGridDensity();
  const {
    filterButtonEl,
    setFilterButtonEl,
    columnsButtonEl,
    setColumnsButtonEl,
    isFilterActive,
    setFilterActive,
    openAdvanceFilters,
    advancedFiltersPanelRef,
    onCustomFilterButtonClick,
    handleCloseAdvanceFilters,
    handleDockChange,
  } = useFilterPanel();
  const [searchQuery, setSearchQuery] = useState('');
  const [lastRefreshedAt, setLastRefreshedAt] = useState('2026-06-18 16:16');
  const [allRecords, setAllRecords] = useState<FiledRecord[]>([]);

  const [sourceFilters, setSourceFilters] = useState<filterHeaderType[]>([]);
  const [primaryObjectFilters, setPrimaryObjectFilters] = useState<filterHeaderType[]>([]);
  const [fromFilterValue, setFromFilterValue] = useState<Date | null>(null);
  const [toFilterValue, setToFilterValue] = useState<Date | null>(null);

  const [initialSourceFilters, setInitialSourceFilters] = useState<filterHeaderType[]>([]);
  const [initialPrimaryObjectFilters, setInitialPrimaryObjectFilters] = useState<filterHeaderType[]>([]);

  const [appliedFilters, setAppliedFilters] = useState<HubAppliedFilters>({
    source: [],
    primaryObject: [],
    from: [],
    to: [],
  });

  const generatedRecords = useMemo(() => buildFiledRecords(), []);

  useEffect(() => {
    setAllRecords(generatedRecords);
  }, [generatedRecords]);

  useEffect(() => {
    const source = buildFilterItems(allRecords.map(row => row.source));
    const primaryObject = buildFilterItems(allRecords.map(row => row.primaryObject));

    setSourceFilters(source);
    setPrimaryObjectFilters(primaryObject);
    setInitialSourceFilters(source);
    setInitialPrimaryObjectFilters(primaryObject);
  }, [allRecords]);

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <Stack>
              <Typography variant='overline' color='text.secondary'>
                Email Ops Suite
              </Typography>
              <Typography variant='h2'>Operations dashboard</Typography>
            </Stack>
          }
          showProjectInfo
          subTitle="Live overview of queues, lifecycle moves, and today's filings"
        />
      );
    }
  }, [isMounted, setComponent]);

  const filteredRecords = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return allRecords.filter(record => {
      const bySearch =
        query.length === 0 ||
        record.filename.toLowerCase().includes(query) ||
        record.location.toLowerCase().includes(query) ||
        record.sourceOwner.toLowerCase().includes(query);

      const bySource = appliedFilters.source.length === 0 || appliedFilters.source.includes(record.source);
      const byPrimaryObject = appliedFilters.primaryObject.length === 0 || appliedFilters.primaryObject.includes(record.primaryObject);

      const arrived = parseRecordDate(record.arrivedAt);
      const byFrom = appliedFilters.from.length === 0 || arrived >= new Date(appliedFilters.from[0]);
      const byTo = appliedFilters.to.length === 0 || arrived <= new Date(appliedFilters.to[0]);

      return bySearch && bySource && byPrimaryObject && byFrom && byTo;
    });
  }, [allRecords, appliedFilters, searchQuery]);

  const appliedFilterCount = useMemo(() => {
    return appliedFilters.source.length + appliedFilters.primaryObject.length + appliedFilters.from.length + appliedFilters.to.length;
  }, [appliedFilters]);

  const resetFilters = () => {
    setAppliedFilters({
      source: [],
      primaryObject: [],
      from: [],
      to: [],
    });
    setSourceFilters(initialSourceFilters);
    setPrimaryObjectFilters(initialPrimaryObjectFilters);
    setFromFilterValue(null);
    setToFilterValue(null);
    advancedFiltersPanelRef.current?.handleClearAll();
  };

  const handleApplyFilters = useCallback((filters: Partial<HubAppliedFilters>) => {
    setAppliedFilters({
      source: filters.source ?? [],
      primaryObject: filters.primaryObject ?? [],
      from: filters.from ?? [],
      to: filters.to ?? [],
    });
  }, []);

  const handleRefresh = () => {
    const now = new Date();
    const formatted = now.toLocaleString('en-GB', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    setLastRefreshedAt(formatted.replace(',', ''));
  };

  const columns = useMemo<GridColDef<FiledRecord>[]>(
    () => [
      {
        field: 'filename',
        headerName: 'FILENAME',
        flex: 1.4,
        minWidth: 220,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Typography variant='body2' fontWeight={600} noWrap title={params.row.filename}>
            {params.row.filename}
          </Typography>
        ),
      },
      {
        field: 'primaryObject',
        headerName: 'PRIMARY OBJECT',
        flex: 0.7,
        minWidth: 130,
        sortable: false,
        display: 'flex',
        renderCell: params => <PrimaryObjectPill label={params.row.primaryObject} />,
      },
      {
        field: 'source',
        headerName: 'SOURCE',
        flex: 0.55,
        minWidth: 100,
        sortable: false,
      },
      {
        field: 'sourceOwner',
        headerName: 'SOURCE OWNER',
        flex: 0.9,
        minWidth: 160,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Typography variant='body2' noWrap title={params.row.sourceOwner}>
            {params.row.sourceOwner}
          </Typography>
        ),
      },
      {
        field: 'location',
        headerName: 'LOCATION',
        flex: 1,
        minWidth: 180,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Typography variant='body2' color='text.secondary' noWrap title={params.row.location}>
            {params.row.location}
          </Typography>
        ),
      },
      {
        field: 'arrivedAt',
        headerName: 'ARRIVED AT (UTC+05:00)',
        flex: 0.9,
        minWidth: 170,
        sortable: false,
      },
      {
        field: 'filedAt',
        headerName: 'FILED AT (UTC+05:00)',
        flex: 0.9,
        minWidth: 170,
        sortable: false,
      },
      {
        field: 'interactions',
        headerName: 'INTERACTIONS',
        type: 'number',
        flex: 0.5,
        minWidth: 120,
        sortable: false,
        align: 'left',
        headerAlign: 'left',
      },
      {
        field: 'sharePoint',
        headerName: 'SHAREPOINT',
        flex: 0.4,
        minWidth: 80,
        sortable: false,
        filterable: false,
        display: 'flex',
        align: 'center',
        headerAlign: 'center',
        renderCell: () => (
          <Stack direction='row' alignItems='center' justifyContent='center' spacing={0.25} sx={{ width: '100%', height: '100%' }}>
            <Tooltip title='Open in SharePoint'>
              <IconButton
                size='small'
                aria-label='Open in SharePoint'
                sx={{
                  width: 26,
                  height: 26,
                  color: 'text.secondary',
                  '& svg': { fontSize: '16px', display: 'block' },
                }}
              >
                <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
              </IconButton>
            </Tooltip>
          </Stack>
        ),
      },
    ],
    []
  );

  const filterCategories: FilterCategoryMapping[] = [
    { name: 'Source', items: sourceFilters, onChange: setSourceFilters, isExpanded: true, fieldType: 'text' },
    {
      name: 'Primary object',
      items: primaryObjectFilters,
      onChange: setPrimaryObjectFilters,
      isExpanded: true,
      fieldType: 'text',
    },
    {
      name: 'From',
      value: fromFilterValue,
      onChange: setFromFilterValue,
      fieldType: 'dateTime',
      items: [],
    },
    {
      name: 'To',
      value: toFilterValue,
      onChange: setToFilterValue,
      fieldType: 'dateTime',
      items: [],
    },
  ];

  return (
    <>
      <Stack spacing={2.5} sx={{ px: { xs: 1.5, md: 2.5 }, py: 2 }}>
        <Box
          sx={{
            borderBottom: '1px solid',
            borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
            mt: -2,
            mx: { xs: -1.5, md: -2.5 },
          }}
        />

        <Box>
          <Stack direction='row' alignItems='center' justifyContent='space-between' sx={{ mb: 1.5 }}>
            <Typography variant='subtitle2' color='primary.main' fontWeight={700} sx={{ fontSize: '16px', textTransform: 'capitalize' }}>
              Queue status
            </Typography>
            <Button
              variant='outlined'
              color='primary'
              size='small'
              startIcon={
                <SvgIcon fontSize='small'>
                  <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                </SvgIcon>
              }
            >
              Open in SharePoint
            </Button>
          </Stack>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(5, 1fr)' },
              gap: 1.5,
            }}
          >
            {QUEUE_KPI_CARDS.map(card => (
              <Card key={card.title} sx={{ borderLeft: `3px solid ${card.color}` }}>
                <CardContent sx={{ py: '14px !important' }}>
                  <Stack direction='row' justifyContent='space-between' alignItems='flex-start'>
                    <Box>
                      <Typography variant='overline' color='text.secondary'>
                        {card.title}
                      </Typography>
                      <Typography variant='h4' sx={{ lineHeight: 1.2 }}>
                        {card.value}
                      </Typography>
                      <Typography variant='caption' color='text.secondary'>
                        {card.subtitle}
                      </Typography>
                    </Box>
                    <Avatar sx={{ width: 36, height: 36, bgcolor: alpha(card.color, 0.12), color: card.color }}>
                      <FontAwesomeIcon icon={card.icon} style={{ fontSize: 16 }} />
                    </Avatar>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Box>
        </Box>

        <Box>
          <Stack direction='row' alignItems='center' justifyContent='space-between' sx={{ mb: 1.5 }}>
            <Typography variant='h6' sx={{ fontSize: '16px', textTransform: 'capitalize' }}>
              Recently filed
            </Typography>
            <Stack direction='row' alignItems='center' spacing={1}>
              <Typography variant='caption' color='text.secondary'>
                {filteredRecords.length.toLocaleString()} records
              </Typography>
              <Typography variant='caption' color='text.secondary'>
                {lastRefreshedAt}
              </Typography>
              <IconButton size='small' onClick={handleRefresh} aria-label='Refresh filings'>
                <SvgIcon fontSize='small'>
                  <FontAwesomeIcon icon={faRotateRight} />
                </SvgIcon>
              </IconButton>
            </Stack>
          </Stack>

          <Card>
            <Box sx={{ height: 'calc(100dvh - 462px)', minHeight: 420, width: '100%' }}>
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
                    showFilterButton: false,
                    onCustomFilterButtonClick,
                    showCustomFilterButton: true,
                    appliedFilterCount,
                    resetFilters,
                    showSearchBar: true,
                    searchPlaceholder: 'Filename or location...',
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

        <Alert severity='warning' icon={false} sx={{ alignItems: 'center' }}>
          <Typography variant='body2'>
            <Box component='span' sx={{ fontWeight: 700 }}>
              Operator tip
            </Box>
            {' | '}
            <Box component='em' sx={{ fontStyle: 'italic' }}>
              Triage drives auto-file confidence over time — resolve open items early in the morning, then process backfill in batches.
            </Box>
          </Typography>
        </Alert>
      </Stack>

      <AdvancedFiltersPanel
        ref={advancedFiltersPanelRef}
        open={openAdvanceFilters}
        onClose={handleCloseAdvanceFilters}
        onApplyFilters={handleApplyFilters}
        filterCategories={filterCategories}
        onDockChange={handleDockChange}
        appliedFilters={appliedFilters}
      />
    </>
  );
}
