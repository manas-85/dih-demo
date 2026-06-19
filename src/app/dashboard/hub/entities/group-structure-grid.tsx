'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Button, Card, IconButton, Stack, SvgIcon, Tooltip, Typography } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import {
  GRID_ROOT_GROUP_ID,
  GRID_TREE_DATA_GROUPING_FIELD,
  type DataGridPremiumProps,
  type GridColDef,
  type GridDensity,
  type GridGroupNode,
  type GridRenderCellParams,
  type GridRowId,
} from '@mui/x-data-grid-premium';
import { useGridApiRef, useGridApiContext, useGridSelector, gridFilteredDescendantCountLookupSelector } from '@mui/x-data-grid-premium';
import { useGridRootProps } from '@mui/x-data-grid-pro/hooks/utils/useGridRootProps';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown, faChevronUp, faPenToSquare, faSitemap, faTable, faTriangleExclamation } from '@fortawesome/pro-light-svg-icons';
import BannerComponent from '@/components/bannercomponent/banner-component';
import { StyledDataGrid, CustomNoResultOverlay, CustomNoRowsOverlay } from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { CustomToolbarProps } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import AdvancedFiltersPanel, { FilterCategoryMapping, filterHeaderType } from 'src/custom-components/custom-filter-view/custom-filter-view';
import { useFilterPanel } from '@/custom-hooks';
import {
  GROUP_STRUCTURE_ROWS,
  getTreeDataPath,
  type EntityBucket,
  type GroupLifecycle,
  type GroupLayer,
  type GroupStructureRow,
  type KycReviewStatus,
} from './group-structure-data';
import { GroupStructureDetailDrawer } from './group-structure-detail-drawer';
import { GroupStructureEditDrawer } from './group-structure-edit-drawer';
import { buildGroupStructureEditForm, type GroupStructureEditFormState } from './group-structure-edit-form-data';
import { GroupStructureHierarchyView } from './group-structure-hierarchy-view';

type GroupStructureAppliedFilters = {
  layer: string[];
  kyc: string[];
  lifecycle: string[];
  jurisdiction: string[];
  options: string[];
};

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

const BUCKET_STYLES: Record<EntityBucket, { color: string; bg: string; border: string }> = {
  SPVS: { color: '#0F766E', bg: '#F0FDFA', border: '#99F6E4' },
  OPCOS: { color: '#334155', bg: '#F8FAFC', border: '#CBD5E1' },
  GROUP: { color: '#0369A1', bg: '#EFF6FF', border: '#BAE6FD' },
  WINDDOWN: { color: '#C2410C', bg: '#FFF7ED', border: '#FDBA74' },
};

const LIFECYCLE_STYLES: Record<GroupLifecycle, { label: string; color: string; bg: string; border?: string }> = {
  ACTIVE: { label: 'ACTIVE', color: '#16A34A', bg: '#F0FDF4', border: '#16A34A' },
  NOTINCORPORATED: { label: 'NOT INC.', color: '#64748B', bg: '#F1F5F9', border: '#CBD5E1' },
  WINDDOWN: { label: 'WIND-DOWN', color: '#C2410C', bg: '#FFF7ED', border: '#C2410C' },
};

const KYC_STYLES: Record<Exclude<KycReviewStatus, '-'>, { color: string; bg: string; border: string }> = {
  'PENDING LEGAL': { color: '#0F766E', bg: '#F0FDFA', border: '#5EEAD4' },
  BLOCKED: { color: '#C2410C', bg: '#FFF7ED', border: '#FDBA74' },
};

const LAYER_STYLE = { color: '#475569', bg: '#F8FAFC', border: '#CBD5E1' };

function kycLabel(status: KycReviewStatus) {
  return status === '-' ? 'None' : status;
}

function lifecycleLabel(lifecycle: GroupLifecycle) {
  return LIFECYCLE_STYLES[lifecycle].label;
}

function PillBadge({ label, color, bg, border }: { label: string; color: string; bg: string; border?: string }) {
  return (
    <Box
      component='span'
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        height: 24,
        px: 1,
        borderRadius: '6px',
        border: border ? '1px solid' : 'none',
        borderColor: border,
        bgcolor: bg,
        color,
        fontSize: '11px',
        fontWeight: 700,
        letterSpacing: 0.3,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </Box>
  );
}

function LayerBadge({ layer }: { layer: GroupLayer }) {
  if (layer === '-') {
    return (
      <Typography variant='body2' color='text.secondary'>
        —
      </Typography>
    );
  }

  return <PillBadge label={layer} {...LAYER_STYLE} />;
}

function BucketBadge({ bucket }: { bucket: EntityBucket }) {
  const styles = BUCKET_STYLES[bucket];
  return <PillBadge label={bucket} {...styles} border={styles.border} />;
}

function LifecycleBadge({ lifecycle }: { lifecycle: GroupLifecycle }) {
  const styles = LIFECYCLE_STYLES[lifecycle];
  return <PillBadge label={styles.label} color={styles.color} bg={styles.bg} border={styles.border} />;
}

function KycBadge({ status }: { status: KycReviewStatus }) {
  if (status === '-') {
    return (
      <Typography variant='body2' color='text.secondary'>
        —
      </Typography>
    );
  }

  const styles = KYC_STYLES[status];
  return <PillBadge label={status} {...styles} border={styles.border} />;
}

const TREE_INDENT_MULTIPLIER = 3;

type GroupStructureGroupingCellProps = GridRenderCellParams<GroupStructureRow> & {
  onCanonicalNameClick?: (row: GroupStructureRow) => void;
};

const GroupStructureGroupingCell = React.memo(function GroupStructureGroupingCell(params: GroupStructureGroupingCellProps) {
  const { id, field, row, rowNode, onCanonicalNameClick } = params;
  const apiRef = useGridApiContext();
  const rootProps = useGridRootProps();
  const descendantCountLookup = useGridSelector(apiRef, gridFilteredDescendantCountLookupSelector);
  const descendantCount = descendantCountLookup[id] ?? 0;
  const hasChildren = descendantCount > 0;
  const depth = rowNode.depth ?? 0;
  const childrenExpanded = rowNode.type === 'group' && 'childrenExpanded' in rowNode ? rowNode.childrenExpanded : false;

  const Icon = childrenExpanded ? rootProps.slots.treeDataCollapseIcon : rootProps.slots.treeDataExpandIcon;

  const handleToggle = (event: React.MouseEvent) => {
    event.stopPropagation();
    apiRef.current.setRowChildrenExpansion(id, !childrenExpanded);
    apiRef.current.setCellFocus(id, field);
  };

  const handleCanonicalNameClick = (event: React.MouseEvent) => {
    event.stopPropagation();
    onCanonicalNameClick?.(row);
  };

  return (
    <Box
      className='MuiDataGrid-treeDataGroupingCell'
      sx={{
        display: 'flex',
        alignItems: 'center',
        height: '100%',
        width: '100%',
        minWidth: 0,
        lineHeight: 1,
      }}
    >
      {depth > 0 && (
        <Box aria-hidden sx={{ display: 'flex', alignSelf: 'stretch', flexShrink: 0, pointerEvents: 'none' }}>
          {Array.from({ length: depth }, (_, index) => (
            <Box
              key={index}
              sx={{
                width: TREE_INDENT_MULTIPLIER * 8,
                borderRight: '1px dotted',
                borderColor: 'divider',
                opacity: 0.75,
              }}
            />
          ))}
        </Box>
      )}
      <Box
        className='MuiDataGrid-treeDataGroupingCellToggle'
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 28,
          flexShrink: 0,
        }}
      >
        {hasChildren && (
          <rootProps.slots.baseIconButton
            size='small'
            onClick={handleToggle}
            tabIndex={-1}
            aria-label={childrenExpanded ? apiRef.current.getLocaleText('treeDataCollapse') : apiRef.current.getLocaleText('treeDataExpand')}
          >
            <Icon fontSize='inherit' sx={{ color: 'primary.main' }} />
          </rootProps.slots.baseIconButton>
        )}
      </Box>
      <Stack direction='row' alignItems='center' spacing={1} sx={{ minWidth: 0, overflow: 'hidden', lineHeight: 1 }}>
        <Typography
          component='button'
          variant='body2'
          fontWeight={600}
          color='primary.main'
          noWrap
          title={row.canonicalName}
          onClick={handleCanonicalNameClick}
          sx={{
            lineHeight: 1.25,
            background: 'none',
            border: 0,
            p: 0,
            cursor: 'pointer',
            textAlign: 'left',
            '&:hover': { textDecoration: 'underline' },
          }}
        >
          {row.canonicalName}
        </Typography>
        <Typography variant='caption' color='text.secondary' noWrap title={row.shortCode} sx={{ lineHeight: 1.25 }}>
          {row.shortCode}
        </Typography>
      </Stack>
    </Box>
  );
});

type TreeGridApi = {
  getRowNode: (id: GridRowId) => { type?: string; children?: GridRowId[] } | null;
  setRowChildrenExpansion: (id: GridRowId, isExpanded: boolean) => void;
};

function walkGroupNodes(api: TreeGridApi, visit: (nodeId: GridRowId, node: GridGroupNode) => void) {
  const root = api.getRowNode(GRID_ROOT_GROUP_ID);
  if (!root || root.type !== 'group' || !root.children?.length) return;

  const walk = (nodeId: GridRowId) => {
    const node = api.getRowNode(nodeId);
    if (!node || node.type !== 'group') return;

    const groupNode = node as GridGroupNode;
    if (!groupNode.children?.length) return;

    visit(nodeId, groupNode);
    groupNode.children.forEach(walk);
  };

  root.children.forEach(walk);
}

function getAreAllGroupsExpanded(api: TreeGridApi | null): boolean {
  if (!api) return false;

  let hasExpandableGroup = false;
  let allExpanded = true;

  walkGroupNodes(api, (_nodeId, groupNode) => {
    hasExpandableGroup = true;
    if (!groupNode.childrenExpanded) {
      allExpanded = false;
    }
  });

  return hasExpandableGroup && allExpanded;
}

function setAllGroupsExpanded(api: TreeGridApi | null, expanded: boolean) {
  if (!api) return;

  walkGroupNodes(api, nodeId => {
    api.setRowChildrenExpansion(nodeId, expanded);
  });
}

interface GroupStructureGridProps {
  density: GridDensity;
  onDensityChange: (density: GridDensity) => void;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
}

export function GroupStructureGrid({ density, onDensityChange, searchQuery, onSearchQueryChange }: GroupStructureGridProps) {
  const apiRef = useGridApiRef();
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
  const [viewMode, setViewMode] = useState<'table' | 'hierarchy'>('table');
  const [isAllExpanded, setIsAllExpanded] = useState(false);
  const [isBannerClosed, setIsBannerClosed] = useState<boolean | null>(null);
  const [detailRow, setDetailRow] = useState<GroupStructureRow | null>(null);
  const [editRow, setEditRow] = useState<GroupStructureRow | null>(null);
  const [editForm, setEditForm] = useState<GroupStructureEditFormState | null>(null);

  const handleCanonicalNameClick = useCallback((row: GroupStructureRow) => {
    setDetailRow(row);
  }, []);

  const handleEditRow = useCallback((row: GroupStructureRow) => {
    setEditRow(row);
    setEditForm(buildGroupStructureEditForm(row, GROUP_STRUCTURE_ROWS));
  }, []);

  const handleCloseEditDrawer = useCallback(() => {
    setEditRow(null);
    setEditForm(null);
  }, []);

  const handleSaveEdit = useCallback(() => {
    handleCloseEditDrawer();
  }, [handleCloseEditDrawer]);

  const handleCloseDetailDrawer = useCallback(() => {
    setDetailRow(null);
  }, []);

  useEffect(() => {
    setIsBannerClosed(localStorage.getItem('Banner') === 'true');
  }, []);

  const handleBannerStateChange = useCallback((closed: boolean) => {
    setIsBannerClosed(closed);
  }, []);

  const [layerFilters, setLayerFilters] = useState<filterHeaderType[]>([]);
  const [kycFilters, setKycFilters] = useState<filterHeaderType[]>([]);
  const [lifecycleFilters, setLifecycleFilters] = useState<filterHeaderType[]>([]);
  const [jurisdictionFilters, setJurisdictionFilters] = useState<filterHeaderType[]>([]);
  const [optionsFilters, setOptionsFilters] = useState<filterHeaderType[]>([]);

  const [initialLayerFilters, setInitialLayerFilters] = useState<filterHeaderType[]>([]);
  const [initialKycFilters, setInitialKycFilters] = useState<filterHeaderType[]>([]);
  const [initialLifecycleFilters, setInitialLifecycleFilters] = useState<filterHeaderType[]>([]);
  const [initialJurisdictionFilters, setInitialJurisdictionFilters] = useState<filterHeaderType[]>([]);
  const [initialOptionsFilters, setInitialOptionsFilters] = useState<filterHeaderType[]>([]);

  const [appliedFilters, setAppliedFilters] = useState<GroupStructureAppliedFilters>({
    layer: [],
    kyc: [],
    lifecycle: [],
    jurisdiction: [],
    options: [],
  });

  useEffect(() => {
    const layer = buildFilterItems(GROUP_STRUCTURE_ROWS.map(row => row.layer));
    const kyc = buildFilterItems(GROUP_STRUCTURE_ROWS.map(row => kycLabel(row.kycReview)));
    const lifecycle = buildFilterItems(GROUP_STRUCTURE_ROWS.map(row => lifecycleLabel(row.lifecycle)));
    const jurisdiction = buildFilterItems(GROUP_STRUCTURE_ROWS.map(row => row.jurisdiction));
    const options: filterHeaderType[] = [
      {
        id: 1,
        label: 'Has blocker',
        count: GROUP_STRUCTURE_ROWS.filter(row => row.blockers > 0).length,
        checked: false,
      },
      {
        id: 2,
        label: 'Exclude external',
        count: GROUP_STRUCTURE_ROWS.filter(row => row.isExternal).length,
        checked: false,
      },
    ];

    setLayerFilters(layer);
    setKycFilters(kyc);
    setLifecycleFilters(lifecycle);
    setJurisdictionFilters(jurisdiction);
    setOptionsFilters(options);

    setInitialLayerFilters(layer);
    setInitialKycFilters(kyc);
    setInitialLifecycleFilters(lifecycle);
    setInitialJurisdictionFilters(jurisdiction);
    setInitialOptionsFilters(options);
  }, []);

  const filteredRows = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return GROUP_STRUCTURE_ROWS.filter(row => {
      const byLayer = appliedFilters.layer.length === 0 || appliedFilters.layer.includes(row.layer);
      const byKyc = appliedFilters.kyc.length === 0 || appliedFilters.kyc.includes(kycLabel(row.kycReview));
      const byLifecycle = appliedFilters.lifecycle.length === 0 || appliedFilters.lifecycle.includes(lifecycleLabel(row.lifecycle));
      const byJurisdiction =
        appliedFilters.jurisdiction.length === 0 ||
        appliedFilters.jurisdiction.some(token => row.jurisdiction.toLowerCase().includes(token.toLowerCase()));
      const byHasBlocker = !appliedFilters.options.includes('Has blocker') || row.blockers > 0;
      const byExternal = !appliedFilters.options.includes('Exclude external') || !row.isExternal;

      if (!byLayer || !byKyc || !byLifecycle || !byJurisdiction || !byHasBlocker || !byExternal) {
        return false;
      }

      if (query) {
        const haystack = [row.canonicalName, row.shortCode, row.bucket, row.jurisdiction, row.layer, row.kycReview, row.lifecycle].join(' ').toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });
  }, [appliedFilters, searchQuery]);

  const appliedFilterCount = useMemo(() => {
    return Object.values(appliedFilters).reduce((total, values) => total + values.length, 0);
  }, [appliedFilters]);

  const resetFilters = useCallback(() => {
    setAppliedFilters({
      layer: [],
      kyc: [],
      lifecycle: [],
      jurisdiction: [],
      options: [],
    });
    setLayerFilters(initialLayerFilters);
    setKycFilters(initialKycFilters);
    setLifecycleFilters(initialLifecycleFilters);
    setJurisdictionFilters(initialJurisdictionFilters);
    setOptionsFilters(initialOptionsFilters);
    advancedFiltersPanelRef.current?.handleClearAll();
  }, [advancedFiltersPanelRef, initialJurisdictionFilters, initialKycFilters, initialLayerFilters, initialLifecycleFilters, initialOptionsFilters]);

  const handleApplyFilters = useCallback((filters: Partial<GroupStructureAppliedFilters>) => {
    setAppliedFilters({
      layer: filters.layer ?? [],
      kyc: filters.kyc ?? [],
      lifecycle: filters.lifecycle ?? [],
      jurisdiction: filters.jurisdiction ?? [],
      options: filters.options ?? [],
    });
  }, []);

  const filterCategories: FilterCategoryMapping[] = useMemo(
    () => [
      { name: 'Layer', items: layerFilters, onChange: setLayerFilters, isExpanded: true, fieldType: 'text' },
      { name: 'Kyc', items: kycFilters, onChange: setKycFilters, isExpanded: true, fieldType: 'text' },
      { name: 'Lifecycle', items: lifecycleFilters, onChange: setLifecycleFilters, isExpanded: true, fieldType: 'text' },
      { name: 'Jurisdiction', items: jurisdictionFilters, onChange: setJurisdictionFilters, isExpanded: true, fieldType: 'text' },
      { name: 'Options', items: optionsFilters, onChange: setOptionsFilters, isExpanded: true, fieldType: 'text' },
    ],
    [jurisdictionFilters, kycFilters, layerFilters, lifecycleFilters, optionsFilters]
  );

  const hierarchyLayerOptions = useMemo(
    () => [...new Set(GROUP_STRUCTURE_ROWS.map(row => row.layer))].filter(layer => layer !== '-').sort(),
    []
  );
  const hierarchyKycOptions = useMemo(() => [...new Set(GROUP_STRUCTURE_ROWS.map(row => kycLabel(row.kycReview)))].sort(), []);
  const hierarchyLifecycleOptions = useMemo(
    () => [...new Set(GROUP_STRUCTURE_ROWS.map(row => lifecycleLabel(row.lifecycle)))].sort(),
    []
  );

  const syncExpansionState = useCallback(() => {
    setIsAllExpanded(getAreAllGroupsExpanded(apiRef.current));
  }, [apiRef]);

  useEffect(() => {
    const frame = requestAnimationFrame(syncExpansionState);
    return () => cancelAnimationFrame(frame);
  }, [filteredRows, syncExpansionState, viewMode]);

  const expandAll = useCallback(() => {
    setAllGroupsExpanded(apiRef.current, true);
    setIsAllExpanded(true);
  }, [apiRef]);

  const collapseAll = useCallback(() => {
    setAllGroupsExpanded(apiRef.current, false);
    setIsAllExpanded(false);
  }, [apiRef]);

  const expandCollapseButton = useMemo(
    () => (
      <Button
        variant='outlined'
        size='small'
        onClick={isAllExpanded ? collapseAll : expandAll}
        startIcon={<FontAwesomeIcon icon={isAllExpanded ? faChevronUp : faChevronDown} style={{ fontSize: 16 }} />}
        sx={{
          textTransform: 'none',
          fontSize: '14px',
          fontWeight: 600,
          borderColor: (t: Theme) => t.palette.divider,
          px: 1.5,
          height: 36,
          whiteSpace: 'nowrap',
          '&:hover': { borderColor: 'primary.main', color: 'primary.main' },
        }}
      >
        {isAllExpanded ? 'Collapse All' : 'Expand All'}
      </Button>
    ),
    [collapseAll, expandAll, isAllExpanded]
  );

  const viewModeToggle = useMemo(
    () => (
      <Box sx={{ borderRadius: '12px', overflow: 'hidden', display: 'flex' }}>
        <Box sx={{ backgroundColor: viewMode === 'table' ? 'primary.main' : 'neutral.300', display: 'flex' }}>
          <Tooltip title='Table'>
            <IconButton
              aria-label='Table view'
              sx={{
                color: viewMode === 'table' ? 'common.white' : 'common.black',
                width: 50,
                borderRadius: 0,
              }}
              onClick={() => setViewMode('table')}
            >
              <SvgIcon fontSize='small'>
                <FontAwesomeIcon icon={faTable} />
              </SvgIcon>
            </IconButton>
          </Tooltip>
        </Box>
        <Box sx={{ backgroundColor: viewMode === 'hierarchy' ? 'primary.main' : 'neutral.300', display: 'flex' }}>
          <Tooltip title='Hierarchy'>
            <IconButton
              aria-label='Hierarchy view'
              sx={{
                color: viewMode === 'hierarchy' ? 'common.white' : 'common.black',
                width: 50,
                borderRadius: 0,
              }}
              onClick={() => setViewMode('hierarchy')}
            >
              <SvgIcon fontSize='small'>
                <FontAwesomeIcon icon={faSitemap} />
              </SvgIcon>
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    ),
    [viewMode]
  );

  const columns = useMemo<GridColDef<GroupStructureRow>[]>(
    () => [
      {
        field: 'layer',
        headerName: 'LAYER',
        flex: 0.35,
        minWidth: 72,
        sortable: false,
        display: 'flex',
        renderCell: params => <LayerBadge layer={params.row.layer} />,
      },
      {
        field: 'bucket',
        headerName: 'BUCKET',
        flex: 0.5,
        minWidth: 96,
        sortable: false,
        display: 'flex',
        renderCell: params => <BucketBadge bucket={params.row.bucket} />,
      },
      {
        field: 'jurisdiction',
        headerName: 'JURISDICTION',
        flex: 0.55,
        minWidth: 110,
        sortable: false,
      },
      {
        field: 'ownerPercent',
        headerName: 'OWNER %',
        flex: 0.4,
        minWidth: 88,
        sortable: false,
        display: 'flex',
        align: 'right',
        headerAlign: 'right',
        renderCell: params =>
          params.row.ownerPercent == null ? (
            <Typography variant='body2' color='text.secondary'>
              —
            </Typography>
          ) : (
            <Typography variant='body2' fontWeight={600}>
              {params.row.ownerPercent % 1 === 0 ? `${params.row.ownerPercent}%` : `${params.row.ownerPercent}%`}
            </Typography>
          ),
      },
      {
        field: 'lifecycle',
        headerName: 'LIFECYCLE',
        flex: 0.55,
        minWidth: 110,
        sortable: false,
        display: 'flex',
        renderCell: params => <LifecycleBadge lifecycle={params.row.lifecycle} />,
      },
      {
        field: 'kycReview',
        headerName: 'KYC REVIEW',
        flex: 0.7,
        minWidth: 130,
        sortable: false,
        display: 'flex',
        renderCell: params => <KycBadge status={params.row.kycReview} />,
      },
      {
        field: 'blockers',
        headerName: 'BLOCKERS',
        flex: 0.4,
        minWidth: 96,
        sortable: false,
        display: 'flex',
        align: 'center',
        headerAlign: 'center',
        renderCell: params =>
          params.row.blockers > 0 ? (
            <Stack direction='row' alignItems='center' spacing={0.5}>
              <FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#EA580C', fontSize: 14 }} />
              <Box
                component='span'
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minWidth: 22,
                  height: 22,
                  px: 0.5,
                  borderRadius: '6px',
                  border: '1px solid #FDBA74',
                  color: '#C2410C',
                  fontSize: '11px',
                  fontWeight: 700,
                }}
              >
                {params.row.blockers}
              </Box>
            </Stack>
          ) : (
            <Typography variant='body2' color='text.secondary'>
              —
            </Typography>
          ),
      },
      {
        field: 'actions',
        headerName: '',
        width: 56,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        display: 'flex',
        align: 'center',
        headerAlign: 'center',
        renderCell: (params: GridRenderCellParams<GroupStructureRow>) => (
          <Stack direction='row' alignItems='center' justifyContent='center' sx={{ width: '100%', height: '100%' }}>
            <Tooltip title='Edit'>
              <IconButton
                size='small'
                aria-label='Edit entity'
                onClick={event => {
                  event.stopPropagation();
                  handleEditRow(params.row);
                }}
                sx={{
                  opacity: 0.9,
                  width: 24,
                  height: 24,
                  color: 'text.secondary',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  '& svg': { fontSize: '14px', display: 'block' },
                }}
              >
                <FontAwesomeIcon icon={faPenToSquare} />
              </IconButton>
            </Tooltip>
          </Stack>
        ),
      },
    ],
    [handleEditRow]
  );

  const groupingColDef = useMemo<DataGridPremiumProps['groupingColDef']>(
    () => ({
      headerName: 'CANONICAL NAME',
      minWidth: 300,
      flex: 1.4,
      display: 'flex',
      align: 'left',
      hideDescendantCount: true,
      leafField: 'canonicalName',
      renderCell: params => <GroupStructureGroupingCell {...params} onCanonicalNameClick={handleCanonicalNameClick} />,
    }),
    [handleCanonicalNameClick]
  );

  return (
    <Stack spacing={0}>
      {isBannerClosed === false && viewMode === 'table' && (
        <Box
          sx={{
            flexShrink: 0,
            mb: 2,
            '& .MuiStack-root': {
              marginBottom: '0 !important',
            },
          }}
        >
          <BannerComponent
            isButtonsVisible={false}
            title='Source'
            bannerText='PPT 23-May-2028 · Ikigai chart 19-May-2028'
            bannerBorderColor='info.main'
            onBannerStateChange={handleBannerStateChange}
          />
        </Box>
      )}

      {viewMode === 'hierarchy' ? (
        <Box
          sx={{
            height: isBannerClosed ? 'calc(100dvh - 134px)' : 'calc(100dvh - 182px)',
            minHeight: 420,
            width: '100%',
            mt: 0.5,
          }}
        >
          <GroupStructureHierarchyView
            allRows={GROUP_STRUCTURE_ROWS}
            filteredRows={filteredRows}
            appliedFilters={appliedFilters}
            onFiltersChange={setAppliedFilters}
            layerOptions={hierarchyLayerOptions}
            kycOptions={hierarchyKycOptions}
            lifecycleOptions={hierarchyLifecycleOptions}
            searchQuery={searchQuery}
            onSearchQueryChange={onSearchQueryChange}
            onEntityClick={handleCanonicalNameClick}
            viewModeToggle={viewModeToggle}
            onExpandAll={() => setIsAllExpanded(true)}
            onCollapseAll={() => setIsAllExpanded(false)}
          />
        </Box>
      ) : (
      <Card
        sx={{
          flex: 1,
          minHeight: 0,
          mt: isBannerClosed ? 0.5 : 0,
          borderRadius: 2,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            height: isBannerClosed ? 'calc(100dvh - 134px)' : 'calc(100dvh - 232px)',
            minHeight: 420,
            width: '100%',
          }}
        >
            <StyledDataGrid
              apiRef={apiRef}
              treeData
              rows={filteredRows}
              columns={columns}
              getTreeDataPath={getTreeDataPath}
              groupingColDef={groupingColDef}
              density={density}
              onDensityChange={onDensityChange}
              sx={{
                ...dataGridStylesListView,
                [`& .MuiDataGrid-cell[data-field="${GRID_TREE_DATA_GROUPING_FIELD}"]`]: {
                  display: 'flex',
                  alignItems: 'center',
                  py: 0,
                },
              }}
              defaultGroupingExpansionDepth={1}
              onRowExpansionChange={syncExpansionState}
              initialState={{
                pagination: { paginationModel: { pageSize: 100 } },
                pinnedColumns: { left: [GRID_TREE_DATA_GROUPING_FIELD], right: ['actions'] },
              }}
              getRowClassName={() => 'super-app-theme--active'}
              pageSizeOptions={[25, 50, 100]}
              pagination
              disableRowSelectionOnClick
              disableAggregation
              disableRowGrouping
              slots={{
                toolbar: CustomToolbar,
                noRowsOverlay: () => <CustomNoRowsOverlay text='No entities in group structure' description='Adjust filters or search.' />,
                noResultsOverlay: CustomNoResultOverlay,
              }}
              slotProps={{
                panel: {
                  anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
                  ...(isFilterActive === false && { placement: 'bottom-end' }),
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
                  searchPlaceholder: 'Search name / short code...',
                  searchValue: searchQuery,
                  enableRealTimeFiltering: true,
                  onSearchSubmit: onSearchQueryChange,
                  showExportButton: true,
                  showCustomIconButtons: true,
                  customIconButtons: expandCollapseButton,
                  toolbarSwitchView: viewModeToggle,
              } as CustomToolbarProps,
            }}
          />
        </Box>

        <AdvancedFiltersPanel
          ref={advancedFiltersPanelRef}
          open={openAdvanceFilters}
          onClose={handleCloseAdvanceFilters}
          onApplyFilters={handleApplyFilters}
          filterCategories={filterCategories}
          onDockChange={handleDockChange}
          appliedFilters={appliedFilters}
        />
      </Card>
      )}

      <GroupStructureDetailDrawer
        row={detailRow}
        rows={GROUP_STRUCTURE_ROWS}
        onClose={handleCloseDetailDrawer}
        onSelectRow={setDetailRow}
      />

      {editRow && editForm ? (
        <GroupStructureEditDrawer
          row={editRow}
          rows={GROUP_STRUCTURE_ROWS}
          form={editForm}
          onClose={handleCloseEditDrawer}
          onSave={handleSaveEdit}
          onFormChange={updater => setEditForm(prev => (prev ? updater(prev) : prev))}
          isSaveDisabled={!editForm.canonicalName.trim()}
        />
      ) : null}
    </Stack>
  );
}
