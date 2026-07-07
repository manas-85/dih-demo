'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Card, IconButton, Stack, Tooltip, Typography, useTheme } from '@mui/material';
import { GridColDef, GridDensity, GridRenderCellParams } from '@mui/x-data-grid-premium';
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
  atlasContactsCaptionSx,
  dashboardElevatedCardSx,
  dashboardSectionTitleSx,
} from '../../atlas/atlas-proposals-ui';
import {
  atlasContactsGridFillSx,
  atlasContactsPageGridStackSx,
  getAtlasContactsGridSx,
} from '../../atlas/contacts/atlas-contacts-theme';
import { INVESTOR_RECORDS, type InvestorRecord, type InvestorStatus, type InvestorType } from './investor-data';
import { EMPTY_INVESTOR_FORM, InvestorDrawer, type InvestorFormState } from './investor-drawer';

type DrawerMode = 'create' | 'edit';

const TYPE_LABELS: Record<InvestorType, string> = {
  LP: 'LP',
  CoInvestor: 'CoInvestor',
  GP: 'GP',
  FamilyOffice: 'FamilyOffice',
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

function recordToForm(record: InvestorRecord): InvestorFormState {
  return {
    canonicalName: record.canonicalName,
    type: record.type,
    status: record.status,
    domains: record.domains === '—' ? '' : record.domains,
  };
}

function StatusBadge({ status }: { status: InvestorStatus }) {
  const theme = useTheme();
  return renderAccentPill(status, getSemanticToneColor(theme, 'success'));
}

export default function Page() {
  const theme = useTheme();
  const isMounted = useMounted();
  const { setComponent, showSnackbar } = useUI<UiContextType>();
  const [density, setDensity] = useGridDensity();
  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [investors, setInvestors] = useState<InvestorRecord[]>(() => [...INVESTOR_RECORDS]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<DrawerMode>('create');
  const [editingInvestor, setEditingInvestor] = useState<InvestorRecord | null>(null);
  const [investorForm, setInvestorForm] = useState<InvestorFormState>(EMPTY_INVESTOR_FORM);
  const gridSx = useMemo(() => getAtlasContactsGridSx(theme, { minWidth: 980 }), [theme]);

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
            Investors
          </Typography>
          <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', lineHeight: 1.5, maxWidth: 760, mt: 0.35 }}>
            LPs and co-investors — the routing engine uses domains to confirm investor mapping in parallel with primary-object detection
          </Typography>
        </Stack>
      );
    }
  }, [isMounted, setComponent]);

  const filteredInvestors = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return investors;

    return investors.filter(row => {
      const haystack = [row.canonicalName, row.type, row.domains, row.status].join(' ').toLowerCase();
      return haystack.includes(query);
    });
  }, [investors, searchQuery]);

  const handleCloseDrawer = useCallback(() => {
    setDrawerOpen(false);
    setDrawerMode('create');
    setEditingInvestor(null);
    setInvestorForm(EMPTY_INVESTOR_FORM);
  }, []);

  const handleNewInvestor = useCallback(() => {
    setDrawerMode('create');
    setEditingInvestor(null);
    setInvestorForm(EMPTY_INVESTOR_FORM);
    setDrawerOpen(true);
  }, []);

  const handleEditInvestor = useCallback((record: InvestorRecord) => {
    setDrawerMode('edit');
    setEditingInvestor(record);
    setInvestorForm(recordToForm(record));
    setDrawerOpen(true);
  }, []);

  const handleSaveInvestor = useCallback(() => {
    const canonicalName = investorForm.canonicalName.trim();
    if (!canonicalName) {
      showSnackbar('warning', 'Canonical name is required.');
      return;
    }

    const payload = {
      canonicalName,
      type: investorForm.type,
      domains: investorForm.domains.trim() || '—',
      status: investorForm.status,
    };

    if (drawerMode === 'edit' && editingInvestor) {
      setInvestors(prev => prev.map(record => (record.id === editingInvestor.id ? { ...record, ...payload } : record)));
      showSnackbar('success', 'Investor updated successfully.');
    } else {
      setInvestors(prev => [
        {
          id: Math.max(0, ...prev.map(record => record.id)) + 1,
          ...payload,
        },
        ...prev,
      ]);
      showSnackbar('success', 'Investor created successfully.');
    }

    handleCloseDrawer();
  }, [drawerMode, editingInvestor, handleCloseDrawer, investorForm, showSnackbar]);

  const isSaveDisabled = investorForm.canonicalName.trim().length === 0;

  const columns = useMemo<GridColDef<InvestorRecord>[]>(
    () => [
      {
        field: 'canonicalName',
        headerName: 'CANONICAL NAME',
        flex: 0.5,
        minWidth: 200,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Typography sx={{ ...atlasContactsCaptionSx, fontWeight: 600, color: 'primary.main' }} noWrap title={params.row.canonicalName}>
            {params.row.canonicalName}
          </Typography>
        ),
      },
      {
        field: 'type',
        headerName: 'TYPE',
        flex: 0.4,
        minWidth: 120,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary' }} noWrap>
            {TYPE_LABELS[params.row.type]}
          </Typography>
        ),
      },
      {
        field: 'domains',
        headerName: 'DOMAINS',
        flex: 0.5,
        minWidth: 180,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary' }} noWrap title={params.row.domains}>
            {params.row.domains}
          </Typography>
        ),
      },
      {
        field: 'status',
        headerName: 'STATUS',
        flex: 0.4,
        minWidth: 110,
        sortable: false,
        display: 'flex',
        renderCell: params => <StatusBadge status={params.row.status} />,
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
        renderCell: (params: GridRenderCellParams<InvestorRecord>) => (
          <Stack direction='row' alignItems='center' justifyContent='center' sx={{ width: '100%', height: '100%' }}>
            <Tooltip title='Edit'>
              <IconButton
                size='small'
                aria-label='Edit investor'
                onClick={() => handleEditInvestor(params.row)}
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
    [handleEditInvestor]
  );

  const gridToolbarProps: CustomToolbarProps = {
    compactTypography: true,
    setColumnsButtonEl,
    loadingState: false,
    showEllipsisButton: false,
    showEllipsisMenuButton: false,
    showCreateButton: true,
    buttonText: 'New investor',
    onCreateButtonClick: handleNewInvestor,
    showFilterButton: false,
    showCustomFilterButton: false,
    showSearchBar: true,
    searchPlaceholder: 'Search name...',
    searchValue: searchQuery,
    enableRealTimeFiltering: true,
    onSearchSubmit: setSearchQuery,
    showExportButton: true,
    showColumnsButton: true,
    showDensitySelector: true,
  };

  return (
    <DashboardPageShell search={false}>
      <Stack spacing={1.25} sx={atlasContactsPageGridStackSx}>
        <Card
          sx={{
            ...dashboardElevatedCardSx,
            ...atlasContactsGridFillSx,
            borderRadius: 1.5,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          <Box sx={atlasContactsGridFillSx}>
            <StyledDataGrid
              rows={filteredInvestors}
              columns={columns}
              density={density}
              onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
              sx={gridSx}
              rowHeight={44}
              columnHeaderHeight={36}
              initialState={{
                pagination: { paginationModel: { pageSize: 25 } },
              }}
              getRowClassName={() => 'super-app-theme--active'}
              pageSizeOptions={[25, 50, 100]}
              pagination
              disableRowSelectionOnClick
              disableAggregation
              disableRowGrouping
              slots={{
                toolbar: CustomToolbar,
                noRowsOverlay: () => <CustomNoRowsOverlay text='No investors found' description='Adjust your search or add a new investor.' />,
                noResultsOverlay: CustomNoResultOverlay,
              }}
              slotProps={{
                panel: {
                  anchorEl: columnsButtonEl,
                  placement: 'bottom-end',
                },
                toolbar: gridToolbarProps,
              }}
            />
          </Box>
        </Card>
      </Stack>

      <InvestorDrawer
        isOpen={drawerOpen}
        mode={drawerMode}
        editingName={editingInvestor?.canonicalName}
        form={investorForm}
        onClose={handleCloseDrawer}
        onSave={handleSaveInvestor}
        onFormChange={setInvestorForm}
        isSaveDisabled={isSaveDisabled}
      />
    </DashboardPageShell>
  );
}
