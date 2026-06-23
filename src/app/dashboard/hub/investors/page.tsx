'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Card, IconButton, Stack, Tooltip, Typography, useTheme } from '@mui/material';
import { GridColDef, GridDensity, GridRenderCellParams } from '@mui/x-data-grid-premium';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPenToSquare } from '@fortawesome/pro-light-svg-icons';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { StyledDataGrid, CustomNoResultOverlay, CustomNoRowsOverlay, convertHexToRGBA } from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { CustomToolbarProps } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { useGridDensity } from '@/custom-hooks';
import { SeverityPill } from 'src/components/severity-pill';
import { INVESTOR_RECORDS, type InvestorRecord, type InvestorStatus, type InvestorType } from './investor-data';
import { EMPTY_INVESTOR_FORM, InvestorDrawer, type InvestorFormState } from './investor-drawer';

type DrawerMode = 'create' | 'edit';

const TYPE_LABELS: Record<InvestorType, string> = {
  LP: 'LP',
  CoInvestor: 'CoInvestor',
  GP: 'GP',
  FamilyOffice: 'FamilyOffice',
};

const STATUS_COLOR = '#16A34A';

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
  return renderAccentPill(status, STATUS_COLOR);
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

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title='Investors register'
          showProjectInfo={true}
          subTitle='LPs and co-investors — the routing engine uses domains to confirm investor mapping in parallel with primary-object detection'
        />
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
          <Typography variant='body2' fontWeight={600} color='primary.main' noWrap title={params.row.canonicalName}>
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
          <Typography variant='body2' color='text.secondary' noWrap>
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
          <Typography variant='body2' color='text.secondary' noWrap title={params.row.domains}>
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

  return (
    <Stack spacing={0} sx={{ px: { xs: 1.5, md: 2.5 }, py: 2 }}>
      <Box
        sx={{
          borderBottom: '1px solid',
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          mt: -2,
          mb: 2,
          mx: { xs: -1.5, md: -2.5 },
        }}
      />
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
        <Box sx={{ height: 'calc(100dvh - 114px)', minHeight: 420, width: '100%' }}>
          <StyledDataGrid
            rows={filteredInvestors}
            columns={columns}
            density={density}
            onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
            sx={dataGridStylesListView}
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
              toolbar: {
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
              } as CustomToolbarProps,
            }}
          />
        </Box>
      </Card>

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
    </Stack>
  );
}
