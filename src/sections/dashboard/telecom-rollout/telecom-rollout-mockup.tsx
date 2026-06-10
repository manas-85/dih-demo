'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowUpRightFromSquare, faCircleExclamation, faGauge, faSatelliteDish, faSignalStream } from '@fortawesome/pro-light-svg-icons';
import { faCircleCheck, faTriangleExclamation } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Unstable_Grid2';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { GridColDef, GridDensity, GridFilterModel, GridPaginationModel, GridRowSelectionModel, GridSortModel } from '@mui/x-data-grid-pro';

import NavInfo from 'src/sections/dashboard/users/nav-info';
import { SeverityPill } from 'src/components/severity-pill';
import { useUI } from 'src/lib/hooks/use-ui';
import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { CustomNoResultOverlay, CustomNoRowsOverlay, StyledDataGrid } from 'src/custom-components/reusable-functions/functions';

type SiteStatus =
  | 'Planning'
  | 'Site Access'
  | 'Permitting'
  | 'Civil Works'
  | 'Power Ready'
  | 'Backhaul Ready'
  | 'Integration'
  | 'Final Acceptance'
  | 'Ready for On-Air'
  | 'On-Air'
  | 'Blocked';

type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';

interface RolloutSiteRow {
  id: string;
  siteCode: string;
  siteName: string;
  market: string;
  region: 'Northeast' | 'Midwest' | 'South' | 'West';
  status: SiteStatus;
  risk: RiskLevel;
  blocked: boolean;
  criticalFlags: number;
  readyForOnAir: boolean;
  plannedCapexUsd: number;
  actualCapexUsd: number;
  budgetVariancePct: number; // negative = under, positive = over
  integrationWeek: string; // e.g. "2026-W15"
  lastActivityAt: string; // ISO
  owner: string;
  vendor: 'Ericsson' | 'Nokia' | 'Samsung' | 'ZTE';
  permitAuthority: 'City' | 'County' | 'State' | 'Private';
  onAirTargetAt: string; // ISO
  notes: string;
}

type WidgetType = 'velocity' | 'blockers' | 'budget' | 'ready';

interface WidgetClickData {
  type: WidgetType;
  title: string;
  description: string;
  icon: IconProp;
  filterModel: GridFilterModel;
}

function formatUsd(value: number) {
  return value.toLocaleString(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function buildMockRows(total = 250): RolloutSiteRow[] {
  const regions: RolloutSiteRow['region'][] = ['Northeast', 'Midwest', 'South', 'West'];
  const markets = ['Austin', 'San Diego', 'Phoenix', 'Raleigh', 'Columbus', 'Denver', 'Seattle', 'Nashville', 'Boston', 'Charlotte'];
  const vendors: RolloutSiteRow['vendor'][] = ['Ericsson', 'Nokia', 'Samsung', 'ZTE'];
  const authorities: RolloutSiteRow['permitAuthority'][] = ['City', 'County', 'State', 'Private'];
  const owners = ['Maya Patel', 'Noah Chen', 'Ava Johnson', 'Ethan Brooks', 'Fatima Ali', 'Lucas Meyer', 'Sofia Silva', 'Omar Khan'];
  const statuses: SiteStatus[] = [
    'Planning',
    'Site Access',
    'Permitting',
    'Civil Works',
    'Power Ready',
    'Backhaul Ready',
    'Integration',
    'Final Acceptance',
    'Ready for On-Air',
    'On-Air',
    'Blocked',
  ];

  const now = Date.now();

  return Array.from({ length: total }).map((_, idx) => {
    const region = regions[idx % regions.length];
    const market = markets[(idx * 3) % markets.length];
    const vendor = vendors[(idx * 7) % vendors.length];
    const permitAuthority = authorities[(idx * 5) % authorities.length];
    const owner = owners[(idx * 11) % owners.length];

    const statusBase = statuses[(idx * 13) % statuses.length];
    const blocked = statusBase === 'Blocked' || (idx % 17 === 0 && statusBase !== 'On-Air');

    const status: SiteStatus = blocked ? 'Blocked' : statusBase;

    const criticalFlags = blocked ? (idx % 4) + 1 : idx % 3 === 0 ? 1 : 0;
    const plannedCapexUsd = 80_000 + ((idx * 3_700) % 140_000);
    const actualCapexUsd = plannedCapexUsd + ((idx % 9) - 4) * 4_500 + (blocked ? 9_000 : 0);
    const budgetVariancePct = clamp(((actualCapexUsd - plannedCapexUsd) / plannedCapexUsd) * 100, -25, 35);

    const risk: RiskLevel =
      blocked || criticalFlags >= 3 ? 'Critical' : Math.abs(budgetVariancePct) >= 12 ? 'High' : Math.abs(budgetVariancePct) >= 6 ? 'Medium' : 'Low';

    const readyForOnAir = status === 'Ready for On-Air' || status === 'On-Air';

    const lastActivityDaysAgo = blocked ? (idx % 12) + 5 : (idx % 7) + 1;
    const lastActivityAt = new Date(now - lastActivityDaysAgo * 24 * 60 * 60 * 1000).toISOString();

    const onAirTargetAt = new Date(now + ((idx % 28) - 10) * 24 * 60 * 60 * 1000).toISOString();

    const week = 10 + (idx % 9);
    const integrationWeek = `2026-W${String(week).padStart(2, '0')}`;

    const siteCode = `TX-${String(idx + 1010).padStart(4, '0')}`;
    const siteName = `Macro ${market} / ${region} — ${siteCode} — ${vendor} LTE+NR`;

    const notes = blocked
      ? `Blocked due to ${idx % 2 === 0 ? 'permit delay' : 'site access restrictions'}; escalation opened with ${permitAuthority} authority.`
      : status === 'Integration'
        ? 'Integration scheduled with vendor team; pre-checks complete, waiting on maintenance window.'
        : status === 'Final Acceptance'
          ? 'Final acceptance checklist in progress; punch list under review.'
          : 'On track. No active blockers.';

    return {
      id: `site_${idx + 1}`,
      siteCode,
      siteName,
      market,
      region,
      status,
      risk,
      blocked,
      criticalFlags,
      readyForOnAir,
      plannedCapexUsd,
      actualCapexUsd,
      budgetVariancePct,
      integrationWeek,
      lastActivityAt,
      owner,
      vendor,
      permitAuthority,
      onAirTargetAt,
      notes,
    };
  });
}

function getRiskSeverity(risk: RiskLevel): 'success' | 'warning' | 'error' | 'info' {
  if (risk === 'Low') return 'success';
  if (risk === 'Medium') return 'info';
  if (risk === 'High') return 'warning';
  return 'error';
}

function getStatusSeverity(status: SiteStatus): 'success' | 'warning' | 'error' | 'info' {
  if (status === 'On-Air') return 'success';
  if (status === 'Ready for On-Air' || status === 'Final Acceptance') return 'info';
  if (status === 'Blocked') return 'error';
  if (status === 'Permitting' || status === 'Site Access' || status === 'Civil Works') return 'warning';
  return 'info';
}

function applySearch(rows: RolloutSiteRow[], query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return rows;
  return rows.filter(r => {
    return (
      r.siteCode.toLowerCase().includes(q) ||
      r.siteName.toLowerCase().includes(q) ||
      r.market.toLowerCase().includes(q) ||
      r.region.toLowerCase().includes(q) ||
      r.vendor.toLowerCase().includes(q) ||
      r.owner.toLowerCase().includes(q)
    );
  });
}

function applyFilterModel(rows: RolloutSiteRow[], model: GridFilterModel) {
  const items = model.items?.filter(i => i.field && i.operator) ?? [];
  if (items.length === 0) return rows;

  return rows.filter(r => {
    return items.every(item => {
      const value = (r as any)[item.field];
      const operator = item.operator;

      if (item.value === undefined || item.value === null || item.value === '') {
        return true;
      }

      if (operator === 'equals' || operator === 'is') {
        return String(value) === String(item.value);
      }

      if (operator === 'contains') {
        return String(value).toLowerCase().includes(String(item.value).toLowerCase());
      }

      if (operator === 'isAnyOf') {
        const list = Array.isArray(item.value) ? item.value : String(item.value).split(',');
        return list.map(String).includes(String(value));
      }

      if (operator === '>') {
        return Number(value) > Number(item.value);
      }

      if (operator === '>=') {
        return Number(value) >= Number(item.value);
      }

      if (operator === '<') {
        return Number(value) < Number(item.value);
      }

      if (operator === '<=') {
        return Number(value) <= Number(item.value);
      }

      return true;
    });
  });
}

function applySortModel(rows: RolloutSiteRow[], sortModel: GridSortModel) {
  const sort = sortModel[0];
  if (!sort?.field || !sort.sort) return rows;
  const dir = sort.sort === 'asc' ? 1 : -1;
  const field = sort.field;

  const sorted = [...rows].sort((a, b) => {
    const av = (a as any)[field];
    const bv = (b as any)[field];

    if (av == null && bv == null) return 0;
    if (av == null) return 1;
    if (bv == null) return -1;

    if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
    return String(av).localeCompare(String(bv)) * dir;
  });

  return sorted;
}

function paginate(rows: RolloutSiteRow[], paginationModel: GridPaginationModel) {
  const { page, pageSize } = paginationModel;
  const start = page * pageSize;
  return rows.slice(start, start + pageSize);
}

function TelecomRolloutStatsWidgets({
  allRows,
  selectedWidget,
  onWidgetClick,
}: {
  allRows: RolloutSiteRow[];
  selectedWidget: WidgetType | null;
  onWidgetClick: (data: WidgetClickData) => void;
}) {
  const theme = useTheme();
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const widgetSize = macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large';

  const velocityBehindCount = useMemo(() => {
    // A practical proxy for velocity risk in mock data: near-term targets + not yet ready.
    const now = Date.now();
    return allRows.filter(r => {
      const target = new Date(r.onAirTargetAt).getTime();
      const daysToTarget = Math.ceil((target - now) / (24 * 60 * 60 * 1000));
      const isNearTerm = daysToTarget <= 14;
      return isNearTerm && !r.readyForOnAir && r.status !== 'On-Air';
    }).length;
  }, [allRows]);

  const blockersCount = useMemo(() => allRows.filter(r => r.blocked).length, [allRows]);

  const budgetVarianceCount = useMemo(() => allRows.filter(r => Math.abs(r.budgetVariancePct) >= 10).length, [allRows]);

  const readyForOnAirCount = useMemo(() => allRows.filter(r => r.status === 'Final Acceptance' || r.status === 'Ready for On-Air').length, [allRows]);

  const widgets = useMemo(() => {
    const items: Array<{
      type: WidgetType;
      title: string;
      amount: string;
      icon: IconProp;
      description: string;
      filterModel: GridFilterModel;
    }> = [
      {
        type: 'velocity',
        title: 'Project Velocity',
        amount: `${velocityBehindCount.toLocaleString()} behind`,
        icon: faGauge,
        description: 'Sites with near-term On-Air targets that are not Ready yet.',
        filterModel: {
          items: [{ field: 'readyForOnAir', operator: 'equals', value: false }],
        },
      },
      {
        type: 'blockers',
        title: 'Blocking Issues',
        amount: blockersCount.toLocaleString(),
        icon: faCircleExclamation,
        description: 'Sites currently blocked by access, permits, or dependencies.',
        filterModel: {
          items: [{ field: 'blocked', operator: 'equals', value: true }],
        },
      },
      {
        type: 'budget',
        title: 'Budget Variance',
        amount: `${budgetVarianceCount.toLocaleString()} ≥ 10%`,
        icon: faTriangleExclamation,
        description: 'Sites over/under planned CAPEX by 10% or more.',
        filterModel: {
          items: [{ field: 'budgetVariancePct', operator: '>=', value: 10 }],
        },
      },
      {
        type: 'ready',
        title: 'Ready for On-Air',
        amount: readyForOnAirCount.toLocaleString(),
        icon: faCircleCheck,
        description: 'Sites in Final Acceptance or Ready for On-Air.',
        filterModel: {
          items: [{ field: 'status', operator: 'isAnyOf', value: ['Final Acceptance', 'Ready for On-Air'] }],
        },
      },
    ];
    return items;
  }, [blockersCount, budgetVarianceCount, readyForOnAirCount, velocityBehindCount]);

  return (
    <Stack pb={2}>
      <Grid container disableEqualOverflow spacing={2}>
        {widgets.map(w => (
          <Grid key={w.type} xs={12} md={6} lg={3}>
            <CustomWidgetCard
              onClick={() => onWidgetClick({ type: w.type, title: w.title, description: w.description, icon: w.icon, filterModel: w.filterModel })}
              widgetSize={widgetSize}
              showTitleAndValue={true}
              clickable={true}
              title={w.title}
              amount={w.amount}
              avatarIcon={w.icon}
              showAvatarLeft={true}
              cardHeight='88px'
              avatarColor={t => (t.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor='primary.main'
              showCardContent={false}
              selected={selectedWidget === w.type}
              borderColor='primary.main'
            />
          </Grid>
        ))}
      </Grid>
    </Stack>
  );
}

export function TelecomRolloutMockup() {
  const theme = useTheme();
  const { showSnackbar } = useUI();

  const allRows = useMemo(() => buildMockRows(250), []);

  const gridHeightSx = useMemo(() => {
    // Fixed grid height so the page doesn't grow with row count.
    // The calc is tuned for this mock page anatomy (title + widgets + card chrome).
    return {
      height: 'calc(100dvh - 420px)',
      minHeight: 520,
      maxHeight: 760,
      '& .MuiDataGrid-virtualScroller': {
        overflow: 'auto',
      },
    } as const;
  }, []);

  const [selectedWidget, setSelectedWidget] = useState<WidgetType | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [density, setDensity] = useState<GridDensity>('compact');

  const [filterModel, setFilterModel] = useState<GridFilterModel>({ items: [] });
  const [sortModel, setSortModel] = useState<GridSortModel>([{ field: 'lastActivityAt', sort: 'desc' }]);
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 100 });

  const [rowSelectionModel, setRowSelectionModel] = useState<GridRowSelectionModel>([]);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeRowId, setActiveRowId] = useState<string | null>(null);

  const activeRow = useMemo(() => allRows.find(r => r.id === activeRowId) ?? null, [activeRowId, allRows]);

  const filteredRows = useMemo(() => {
    const bySearch = applySearch(allRows, searchQuery);
    const byFilters = applyFilterModel(bySearch, filterModel);
    return applySortModel(byFilters, sortModel);
  }, [allRows, filterModel, searchQuery, sortModel]);

  const pageRows = useMemo(() => paginate(filteredRows, paginationModel), [filteredRows, paginationModel]);

  const handleWidgetClick = useCallback(
    (data: WidgetClickData) => {
      setSelectedWidget(curr => (curr === data.type ? null : data.type));
      setPaginationModel(curr => ({ ...curr, page: 0 }));
      setRowSelectionModel([]);

      if (selectedWidget === data.type) {
        setFilterModel({ items: [] });
        showSnackbar('success', 'Widget filter cleared.');
        return;
      }

      setFilterModel(data.filterModel);
      showSnackbar('success', `${data.title} filter applied.`);
    },
    [selectedWidget, showSnackbar]
  );

  // Reset pagination when filter/sort changes, mirroring server-side listing behavior
  useEffect(() => {
    setPaginationModel(curr => ({ ...curr, page: 0 }));
  }, [filterModel, sortModel, searchQuery]);

  const openDetails = useCallback((rowId: string) => {
    setActiveRowId(rowId);
    setDrawerOpen(true);
  }, []);

  const closeDetails = useCallback(() => {
    setDrawerOpen(false);
  }, []);

  const columns = useMemo<GridColDef<RolloutSiteRow>[]>(() => {
    return [
      {
        field: 'siteCode',
        headerName: 'Site',
        width: 120,
        sortable: true,
        renderCell: params => (
          <Stack spacing={0.25} sx={{ overflow: 'hidden' }}>
            <Typography variant='subtitle2' noWrap>
              {params.row.siteCode}
            </Typography>
            <Typography variant='caption' color='text.secondary' noWrap>
              {params.row.market} · {params.row.region}
            </Typography>
          </Stack>
        ),
      },
      {
        field: 'siteName',
        headerName: 'Site name',
        flex: 1,
        minWidth: 320,
        sortable: false,
        renderCell: params => (
          <Stack direction='row' spacing={1} alignItems='center' sx={{ width: '100%', minWidth: 0 }}>
            <Tooltip title={params.row.siteName}>
              <Typography variant='body2' noWrap sx={{ fontWeight: 500, minWidth: 0, flex: 1 }}>
                {params.row.siteName}
              </Typography>
            </Tooltip>
            <Stack direction='row' spacing={0.75} alignItems='center' sx={{ flexShrink: 0, whiteSpace: 'nowrap' }}>
              <Chip size='small' label={params.row.vendor} variant='outlined' />
              {!params.row.blocked ? <Chip size='small' label={params.row.integrationWeek} variant='outlined' /> : null}
              {params.row.blocked ? <Chip size='small' color='error' label='Blocked' /> : null}
              {params.row.criticalFlags > 0 ? <Chip size='small' color='warning' label={`${params.row.criticalFlags}`} /> : null}
            </Stack>
          </Stack>
        ),
      },
      {
        field: 'status',
        headerName: 'Status',
        width: 190,
        sortable: true,
        renderCell: params => (
          <Tooltip title={`Permit authority: ${params.row.permitAuthority}`}>
            <Box sx={{ width: '100%' }}>
              <SeverityPill color={getStatusSeverity(params.row.status)}>{params.row.status}</SeverityPill>
            </Box>
          </Tooltip>
        ),
      },
      {
        field: 'risk',
        headerName: 'Risk',
        width: 130,
        sortable: true,
        renderCell: params => <SeverityPill color={getRiskSeverity(params.row.risk)}>{params.row.risk}</SeverityPill>,
      },
      {
        field: 'budgetVariancePct',
        headerName: 'Budget',
        width: 160,
        sortable: true,
        valueGetter: (_, row) => row.budgetVariancePct,
        renderCell: params => {
          const pct = params.row.budgetVariancePct;
          const isOver = pct > 0;
          const color = Math.abs(pct) >= 10 ? (isOver ? 'error' : 'info') : 'default';
          return (
            <Tooltip title={`${formatUsd(params.row.actualCapexUsd)} actual / ${formatUsd(params.row.plannedCapexUsd)} planned`}>
              <Chip size='small' color={color as any} label={`${pct.toFixed(1)}%`} variant={Math.abs(pct) >= 10 ? 'filled' : 'outlined'} />
            </Tooltip>
          );
        },
      },
      {
        field: 'lastActivityAt',
        headerName: 'Last activity',
        width: 170,
        sortable: true,
        renderCell: params => (
          <Tooltip title={`Owner: ${params.row.owner}`}>
            <Typography variant='body2'>{new Date(params.row.lastActivityAt).toLocaleDateString()}</Typography>
          </Tooltip>
        ),
      },
      {
        field: 'actions',
        headerName: '',
        sortable: false,
        filterable: false,
        width: 70,
        align: 'right',
        headerAlign: 'right',
        renderCell: params => (
          <Stack direction='row' justifyContent='flex-end' sx={{ width: '100%' }} className='option-cell'>
            <IconButton
              aria-label='Open site details'
              size='small'
              onClick={() => openDetails(params.row.id)}
              sx={{ color: theme.palette.mode === 'dark' ? 'common.white' : 'common.black' }}
            >
              <FontAwesomeIcon icon={faArrowUpRightFromSquare} fontSize='18px' />
            </IconButton>
          </Stack>
        ),
      },
    ];
  }, [openDetails, theme.palette.mode]);

  const exportMenuItems = useMemo(
    () => [
      {
        label: 'Export as CSV',
        icon: faSignalStream,
        onClick: () => showSnackbar('success', 'Mock export logged → CSV download triggered.'),
      },
      {
        label: 'Print',
        icon: faSatelliteDish,
        onClick: () => showSnackbar('success', 'Mock export logged → Print preview opened.'),
      },
    ],
    [showSnackbar]
  );

  const handleSearchSubmit = useCallback((q: string) => {
    setSearchQuery(q);
  }, []);

  const handleBulkUpdate = useCallback(() => {
    if (rowSelectionModel.length === 0) {
      showSnackbar('error', 'Select at least one site to run a bulk action.');
      return;
    }
    showSnackbar('success', `Bulk action queued for ${rowSelectionModel.length.toLocaleString()} site(s).`);
  }, [rowSelectionModel.length, showSnackbar]);

  const tableCardSx = useMemo(
    () => ({
      borderRadius: 2, // 16px (flat-bordered preset)
      boxShadow: 0,
      border: `1px solid ${theme.palette.divider}`,
      overflow: 'hidden',
    }),
    [theme.palette.divider]
  );

  const isTabletDown = useMediaQuery(theme.breakpoints.down('md'));

  return (
    <Box sx={{ px: 3, pt: 2, pb: 3 }}>
      <Stack spacing={2.5}>
        <Stack spacing={1.5}>
          <NavInfo title='Telecom rollout — portfolio view' showProjectInfo={true} />
          <Typography variant='body2' color='text.secondary' sx={{ maxWidth: 980 }}>
            Track rollout progress across markets, highlight blockers, watch CAPEX variance, and focus teams on sites approaching On-Air. Widget cards act as
            quick filters; the grid behaves like a server-backed listing (pagination/sort/filter in “server” mode, simulated locally).
          </Typography>
        </Stack>

        <TelecomRolloutStatsWidgets allRows={allRows} selectedWidget={selectedWidget} onWidgetClick={handleWidgetClick} />

        <Box sx={tableCardSx}>
          <StyledDataGrid
            rows={pageRows}
            columns={columns}
            rowCount={filteredRows.length}
            pagination
            paginationMode='server'
            sortingMode='server'
            filterMode='server'
            paginationModel={paginationModel}
            onPaginationModelChange={setPaginationModel}
            sortModel={sortModel}
            onSortModelChange={setSortModel}
            filterModel={filterModel}
            onFilterModelChange={setFilterModel}
            rowSelectionModel={rowSelectionModel}
            onRowSelectionModelChange={setRowSelectionModel}
            checkboxSelection
            disableRowSelectionOnClick
            onRowDoubleClick={(params: any) => openDetails(String(params.id))}
            autoHeight={false}
            columnHeaderHeight={56}
            density={density}
            onDensityChange={setDensity}
            sx={[dataGridStylesListView, gridHeightSx]}
            slots={{
              toolbar: CustomToolbar,
              noRowsOverlay: () => <CustomNoRowsOverlay text='No rollout sites' description='Try clearing filters or adjusting your search.' />,
              noResultsOverlay: CustomNoResultOverlay as any,
            }}
            slotProps={{
              toolbar: {
                loadingState: false,
                showSearchBar: true,
                enableRealTimeFiltering: false,
                searchPlaceholder: 'Search by site code, market, owner, or vendor…',
                searchValue: searchQuery,
                onSearchSubmit: handleSearchSubmit,
                showCreateButton: true,
                buttonText: 'Create site',
                onCreateButtonClick: () => showSnackbar('success', 'Mock “Create site” opened.'),
                showFilterButton: true,
                RowSelectionModel: rowSelectionModel.length > 0,
                showBulkUpdate: rowSelectionModel.length > 0,
                onBulkUpdateClick: handleBulkUpdate,
                showExportButton: true,
                exportMenuItems,
                onExportButtonClick: () => showSnackbar('success', 'Export menu opened.'),
                showRefreshButton: true,
                refreshButtonText: 'Refresh',
                onRefreshButtonClick: () => showSnackbar('success', 'Data refreshed (mock).'),
              },
            }}
            pageSizeOptions={[100, 250, 500]}
            initialState={{
              columns: {
                columnVisibilityModel: {
                  plannedCapexUsd: false,
                  actualCapexUsd: false,
                },
              },
            }}
          />
        </Box>
      </Stack>

      <CustomDrawer
        isOpen={drawerOpen}
        onClose={closeDetails}
        titleVariant='h5'
        titleColor='text.primary'
        title={activeRow ? `${activeRow.siteCode} — Site details` : 'Site details'}
        subTitleVariant='body2'
        subTitleColor='text.secondary'
        subTitle={activeRow ? `${activeRow.market} · ${activeRow.region} · Vendor: ${activeRow.vendor}` : 'Select a site to view details'}
        drawerWidth={1000}
        contentPadding={3}
        content={
          activeRow ? (
            <Stack spacing={3}>
              <Stack spacing={1}>
                <Stack direction={isTabletDown ? 'column' : 'row'} spacing={1.5} alignItems={isTabletDown ? 'flex-start' : 'center'}>
                  <SeverityPill color={getStatusSeverity(activeRow.status)}>{activeRow.status}</SeverityPill>
                  <SeverityPill color={getRiskSeverity(activeRow.risk)}>{activeRow.risk} risk</SeverityPill>
                  {activeRow.blocked ? <Chip color='error' label='Blocked' /> : <Chip variant='outlined' label='No active blockers' />}
                  {activeRow.criticalFlags > 0 ? <Chip color='warning' label={`${activeRow.criticalFlags} critical flag(s)`} /> : null}
                </Stack>

                <Typography variant='h6' sx={{ mt: 0.5 }}>
                  {activeRow.siteName}
                </Typography>
                <Typography variant='body2' color='text.secondary'>
                  {activeRow.notes}
                </Typography>
              </Stack>

              <Divider />

              <Grid container spacing={2}>
                <Grid xs={12} md={6}>
                  <Stack spacing={1}>
                    <Typography variant='overline' color='text.secondary'>
                      Why it matters
                    </Typography>
                    <Stack spacing={1}>
                      <Stack direction='row' spacing={1} alignItems='center'>
                        <FontAwesomeIcon icon={faGauge} />
                        <Typography variant='body2'>Near-term On-Air targets drive velocity; delays cascade into market launch dates.</Typography>
                      </Stack>
                      <Stack direction='row' spacing={1} alignItems='center'>
                        <FontAwesomeIcon icon={faCircleExclamation} />
                        <Typography variant='body2'>Blockers signal where cross-team escalation is required (access, permitting, power/backhaul).</Typography>
                      </Stack>
                      <Stack direction='row' spacing={1} alignItems='center'>
                        <FontAwesomeIcon icon={faTriangleExclamation} />
                        <Typography variant='body2'>CAPEX variance indicates scope creep, rework, or vendor cost drift.</Typography>
                      </Stack>
                      <Stack direction='row' spacing={1} alignItems='center'>
                        <FontAwesomeIcon icon={faCircleCheck} />
                        <Typography variant='body2'>“Ready for On-Air” is the key conversion milestone to revenue-impacting activation.</Typography>
                      </Stack>
                    </Stack>
                  </Stack>
                </Grid>
                <Grid xs={12} md={6}>
                  <Stack spacing={1}>
                    <Typography variant='overline' color='text.secondary'>
                      Key numbers
                    </Typography>
                    <Stack spacing={1.25}>
                      <Stack direction='row' justifyContent='space-between' spacing={2}>
                        <Typography variant='body2' color='text.secondary'>
                          Planned CAPEX
                        </Typography>
                        <Typography variant='subtitle2'>{formatUsd(activeRow.plannedCapexUsd)}</Typography>
                      </Stack>
                      <Stack direction='row' justifyContent='space-between' spacing={2}>
                        <Typography variant='body2' color='text.secondary'>
                          Actual CAPEX
                        </Typography>
                        <Typography variant='subtitle2'>{formatUsd(activeRow.actualCapexUsd)}</Typography>
                      </Stack>
                      <Stack direction='row' justifyContent='space-between' spacing={2}>
                        <Typography variant='body2' color='text.secondary'>
                          Variance
                        </Typography>
                        <Typography variant='subtitle2' sx={{ color: Math.abs(activeRow.budgetVariancePct) >= 10 ? 'error.main' : 'text.primary' }}>
                          {activeRow.budgetVariancePct.toFixed(1)}%
                        </Typography>
                      </Stack>
                      <Stack direction='row' justifyContent='space-between' spacing={2}>
                        <Typography variant='body2' color='text.secondary'>
                          On-Air target
                        </Typography>
                        <Typography variant='subtitle2'>{new Date(activeRow.onAirTargetAt).toLocaleDateString()}</Typography>
                      </Stack>
                      <Stack direction='row' justifyContent='space-between' spacing={2}>
                        <Typography variant='body2' color='text.secondary'>
                          Last activity
                        </Typography>
                        <Typography variant='subtitle2'>{new Date(activeRow.lastActivityAt).toLocaleDateString()}</Typography>
                      </Stack>
                    </Stack>
                  </Stack>
                </Grid>
              </Grid>

              <Divider />

              <Stack spacing={1.5}>
                <Typography variant='overline' color='text.secondary'>
                  Final acceptance checklist (mock)
                </Typography>
                <Stack direction='row' spacing={1} flexWrap='wrap' useFlexGap>
                  <Chip label='RF sweep complete' color={activeRow.status === 'Final Acceptance' || activeRow.readyForOnAir ? 'success' : 'default'} />
                  <Chip label='Power QA signed' color={activeRow.status === 'Power Ready' || activeRow.readyForOnAir ? 'success' : 'default'} />
                  <Chip label='Backhaul tests passed' color={activeRow.status === 'Backhaul Ready' || activeRow.readyForOnAir ? 'success' : 'default'} />
                  <Chip label='Integration window booked' color={activeRow.status === 'Integration' || activeRow.readyForOnAir ? 'success' : 'default'} />
                  <Chip label='PAC uploaded' color={activeRow.readyForOnAir ? 'success' : 'default'} />
                </Stack>
              </Stack>

              <Divider />

              <Stack spacing={1.5}>
                <Typography variant='overline' color='text.secondary'>
                  Actions
                </Typography>
                <Stack direction={isTabletDown ? 'column' : 'row'} spacing={1.25} alignItems={isTabletDown ? 'stretch' : 'center'}>
                  <Button variant='contained' onClick={() => showSnackbar('success', 'Escalation created (mock).')} disabled={!activeRow.blocked}>
                    Escalate blocker
                  </Button>
                  <Button variant='outlined' onClick={() => showSnackbar('success', 'Owner reassigned (mock).')}>
                    Reassign owner
                  </Button>
                  <Button variant='text' color='inherit' onClick={() => showSnackbar('success', 'Audit log opened (mock).')}>
                    View audit log
                  </Button>
                  <Link
                    component='button'
                    underline='none'
                    onClick={() => showSnackbar('success', 'External system opened (mock).')}
                    sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, width: isTabletDown ? '100%' : 'auto' }}
                  >
                    Open in OSS
                    <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                  </Link>
                </Stack>
              </Stack>
            </Stack>
          ) : (
            <Stack spacing={1}>
              <Typography variant='h6'>No site selected</Typography>
              <Typography variant='body2' color='text.secondary'>
                Double-click a row (or use the action icon) to open site details.
              </Typography>
            </Stack>
          )
        }
      />
    </Box>
  );
}
