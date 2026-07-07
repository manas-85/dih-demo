'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import NextLink from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Box, Card, IconButton, Stack, Tab, Tabs, Tooltip, Typography, useTheme } from '@mui/material';
import type { GridColumnVisibilityModel, GridDensity, GridRenderCellParams } from '@mui/x-data-grid-premium';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPenToSquare } from '@fortawesome/pro-light-svg-icons';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import { StyledDataGrid, CustomNoResultOverlay, CustomNoRowsOverlay, convertHexToRGBA } from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { CustomToolbarProps } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { useGridDensity } from '@/custom-hooks';
import { getSemanticToneColor } from '@/lib/theme/dashboard-module-theme';
import { SeverityPill } from 'src/components/severity-pill';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';
import {
  DashboardPageShell,
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  atlasExecutiveTabsSx,
  atlasContactsCaptionSx,
  dashboardElevatedCardSx,
  dashboardSectionTitleSx,
} from '../../atlas/atlas-proposals-ui';
import {
  atlasContactsGridFillSx,
  atlasContactsPageGridStackSx,
  getAtlasContactsGridSx,
  mergeExecutiveDataGridSlotProps,
  mergeExecutiveDataGridClasses,
} from '../../atlas/contacts/atlas-contacts-theme';
import { buildDefaultDealColumnVisibility } from './deal-column-config';
import { DealColumnPanelButton } from './deal-column-panel';
import { DEAL_RECORDS, EMPTY_DEAL_FORM, recordToForm, type DealRecord, type LifecycleStatus } from './deal-data';
import { DealDrawer } from './deal-drawer';
import { createDealGridColumns } from './deal-grid-columns';
import { buildDealDetailsPath } from './deal-detail-data';
import { DealPipelineDashboard } from './deal-pipeline-dashboard';

type DealTab = 'overview' | 'pipeline';
type DrawerMode = 'create' | 'edit';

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

function LifecycleBadge({ status }: { status: LifecycleStatus }) {
  const theme = useTheme();
  const tone = status === 'ACTIVE' ? 'success' : 'neutral';
  return renderAccentPill(status, getSemanticToneColor(theme, tone));
}

function EditAction({ onEdit }: { onEdit: () => void }) {
  return (
    <Stack direction='row' alignItems='center' justifyContent='center' sx={{ width: '100%', height: '100%' }}>
      <Tooltip title='Edit'>
        <IconButton
          size='small'
          aria-label='Edit deal'
          onClick={onEdit}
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
  );
}

export default function Page() {
  const theme = useTheme();
  const isMounted = useMounted();
  const searchParams = useSearchParams();
  const { setComponent, showSnackbar } = useUI<UiContextType>();
  const [density, setDensity] = useGridDensity();
  const [activeTab, setActiveTab] = useState<DealTab>(() => (searchParams.get('tab') === 'pipeline' ? 'pipeline' : 'overview'));
  const [searchQuery, setSearchQuery] = useState('');
  const [columnVisibilityModel, setColumnVisibilityModel] = useState<GridColumnVisibilityModel>(() => buildDefaultDealColumnVisibility());
  const handleColumnVisibilityChange = useCallback((model: GridColumnVisibilityModel) => {
    setColumnVisibilityModel({
      ...model,
      codename: true,
    });
  }, []);
  const [deals, setDeals] = useState<DealRecord[]>(() => [...DEAL_RECORDS]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<DrawerMode>('create');
  const [editingDeal, setEditingDeal] = useState<DealRecord | null>(null);
  const [dealForm, setDealForm] = useState(EMPTY_DEAL_FORM);
  const gridSx = useMemo(() => getAtlasContactsGridSx(theme, { minWidth: 1820 }), [theme]);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'pipeline' || tab === 'overview') {
      setActiveTab(tab);
    }
  }, [searchParams]);

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <Stack spacing={0.35} sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              ...dashboardSectionTitleSx,
              color: 'text.secondary',
              fontFamily: DIH_FONT_FAMILY,
              fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.sectionLabel,
              letterSpacing: '0.08em',
              lineHeight: 1.3,
              textTransform: 'uppercase',
            }}
          >
            DIH Hub
          </Typography>
          <Typography
            sx={{
              color: 'primary.main',
              fontFamily: DIH_FONT_FAMILY,
              fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.pageTitle,
              fontWeight: 700,
              letterSpacing: '-0.01em',
              lineHeight: 1.2,
            }}
          >
            {activeTab === 'pipeline' ? 'Pipeline Dashboard' : 'Deals Register'}
          </Typography>
          <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', lineHeight: 1.5, maxWidth: 760, mt: 0.35 }}>
            {activeTab === 'pipeline'
              ? 'Financial view of the active deal pipeline — USD-converted at stored FX rates.'
              : 'DIH Pipeline Tracker — toggle column groups to reveal Tier 2-6 metadata, filter per column.'}
          </Typography>
        </Stack>
      );
    }
  }, [activeTab, isMounted, setComponent]);

  const handleTabChange = (_event: React.SyntheticEvent, value: DealTab) => {
    setActiveTab(value);
    setSearchQuery('');
  };

  const activeDeals = useMemo(() => deals.filter(deal => deal.lifecycleStatus === 'ACTIVE'), [deals]);

  const tabDeals = useMemo(() => {
    if (activeTab === 'pipeline') {
      return activeDeals;
    }
    return deals;
  }, [activeDeals, activeTab, deals]);

  const filteredDeals = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return tabDeals;

    return tabDeals.filter(row => {
      const haystack = [
        row.codename,
        row.dealId,
        row.targetName,
        row.vertical,
        row.country,
        row.dihRegion,
        row.stage,
        row.pipelineStatus,
        row.aliases,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [tabDeals, searchQuery]);

  const handleCloseDrawer = useCallback(() => {
    setDrawerOpen(false);
    setDrawerMode('create');
    setEditingDeal(null);
    setDealForm(EMPTY_DEAL_FORM);
  }, []);

  const handleNewDeal = useCallback(() => {
    setDrawerMode('create');
    setEditingDeal(null);
    setDealForm(EMPTY_DEAL_FORM);
    setDrawerOpen(true);
  }, []);

  const handleEditDeal = useCallback((record: DealRecord) => {
    setDrawerMode('edit');
    setEditingDeal(record);
    setDealForm(recordToForm(record));
    setDrawerOpen(true);
  }, []);

  const handleSaveDeal = useCallback(() => {
    const codename = dealForm.codename.trim();
    if (!codename) {
      showSnackbar('warning', 'Codename is required.');
      return;
    }

    if (drawerMode === 'edit' && editingDeal) {
      setDeals(prev => prev.map(record => (record.id === editingDeal.id ? { ...record, ...dealForm, codename } : record)));
      showSnackbar('success', 'Deal updated successfully.');
    } else {
      setDeals(prev => [
        {
          id: Math.max(0, ...prev.map(record => record.id)) + 1,
          ...dealForm,
          codename,
          modified: dealForm.dateSourced || dealForm.modified,
          lastUpdated: dealForm.dateSourced,
          currency: dealForm.currency || dealForm.currencyMix,
        },
        ...prev,
      ]);
      showSnackbar('success', 'Deal created successfully.');
    }

    handleCloseDrawer();
  }, [dealForm, drawerMode, editingDeal, handleCloseDrawer, showSnackbar]);

  const isSaveDisabled = dealForm.codename.trim().length === 0;

  const columns = useMemo(
    () =>
      createDealGridColumns({
        renderCodename: params => (
          <Typography
            component={NextLink}
            href={buildDealDetailsPath(params.row.id, 'overview')}
            variant='body2'
            fontWeight={700}
            color='primary.main'
            noWrap
            title={params.row.codename}
            sx={{
              textDecoration: 'none',
              '&:hover': { textDecoration: 'underline' },
            }}
          >
            {params.row.codename}
          </Typography>
        ),
        renderLifecycleStatus: params => <LifecycleBadge status={params.row.lifecycleStatus} />,
        renderEditAction: (params: GridRenderCellParams<DealRecord>) => <EditAction onEdit={() => handleEditDeal(params.row)} />,
      }),
    [handleEditDeal]
  );

  const gridToolbarProps: CustomToolbarProps = {
    compactTypography: true,
    loadingState: false,
    showEllipsisButton: false,
    showEllipsisMenuButton: false,
    showCreateButton: true,
    buttonText: 'New deal',
    onCreateButtonClick: handleNewDeal,
    showFilterButton: false,
    showCustomFilterButton: false,
    showColumnsButton: false,
    customColumnsButton: (
      <DealColumnPanelButton columnVisibilityModel={columnVisibilityModel} onColumnVisibilityModelChange={handleColumnVisibilityChange} />
    ),
    showSearchBar: true,
    searchPlaceholder: 'Search codename',
    searchValue: searchQuery,
    enableRealTimeFiltering: true,
    onSearchSubmit: setSearchQuery,
    showExportButton: true,
  };

  return (
    <DashboardPageShell search={false}>
      <Stack spacing={1.5} sx={atlasContactsPageGridStackSx}>
        <Tabs aria-label='hub deals tabs' onChange={handleTabChange} sx={{ ...atlasExecutiveTabsSx, flexShrink: 0 }} value={activeTab}>
          <Tab value='overview' label='Overview' />
          <Tab value='pipeline' label='Pipeline' />
        </Tabs>

        {activeTab === 'pipeline' ? (
          <DealPipelineDashboard activeDeals={activeDeals} />
        ) : (
          <Card
            sx={{
              ...dashboardElevatedCardSx,
              ...atlasContactsGridFillSx,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            <Box sx={atlasContactsGridFillSx}>
              <StyledDataGrid
                rows={filteredDeals}
                columns={columns}
                columnVisibilityModel={columnVisibilityModel}
                onColumnVisibilityModelChange={handleColumnVisibilityChange}
                density={density}
                onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                sx={gridSx}
                rowHeight={44}
                columnHeaderHeight={36}
                initialState={{
                  pagination: { paginationModel: { pageSize: 25 } },
                  pinnedColumns: { left: ['codename'], right: ['actions'] },
                }}
                getRowClassName={() => 'super-app-theme--active'}
                pageSizeOptions={[25, 50, 100]}
                pagination
                disableRowSelectionOnClick
                disableAggregation
                disableRowGrouping
                slots={{
                  toolbar: CustomToolbar,
                  noRowsOverlay: () => (
                    <CustomNoRowsOverlay text='No deals found' description='Adjust your search or add a new deal.' />
                  ),
                  noResultsOverlay: CustomNoResultOverlay,
                }}
                classes={mergeExecutiveDataGridClasses()}
                slotProps={mergeExecutiveDataGridSlotProps({
                  toolbar: gridToolbarProps,
                })}
              />
            </Box>
          </Card>
        )}

        <DealDrawer
          isOpen={drawerOpen}
          mode={drawerMode}
          editingCodename={editingDeal?.codename}
          form={dealForm}
          onClose={handleCloseDrawer}
          onSave={handleSaveDeal}
          onFormChange={setDealForm}
          isSaveDisabled={isSaveDisabled}
        />
      </Stack>
    </DashboardPageShell>
  );
}
