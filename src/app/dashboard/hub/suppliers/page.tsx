'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Button, Card, IconButton, Stack, Tab, Tooltip, Typography } from '@mui/material';
import { GridColDef, GridDensity, GridRenderCellParams } from '@mui/x-data-grid-premium';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPenToSquare } from '@fortawesome/pro-light-svg-icons';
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
import { LLM_SUGGESTED_SUPPLIERS, SUPPLIER_RECORDS, type LlmSuggestedSupplier, type SupplierRecord, type SupplierStatus } from './supplier-data';
import { EMPTY_SUPPLIER_FORM, SupplierDrawer, type SupplierFormState } from './supplier-drawer';

type SupplierTab = 'supplier' | 'llm-suggested';
type DrawerMode = 'create' | 'edit';

function recordToForm(record: SupplierRecord): SupplierFormState {
  return {
    canonicalName: record.canonicalName,
    type: record.type,
    status: record.status,
    subtype: record.subtype === '—' ? '' : record.subtype,
    domains: record.domains === '—' ? '' : record.domains,
  };
}

const STATUS_STYLE = { color: '#16A34A', bg: '#F0FDF4', border: '#16A34A' };

function StatusBadge({ status }: { status: SupplierStatus }) {
  return (
    <Box
      component='span'
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        height: 24,
        px: 1,
        borderRadius: '6px',
        border: '1px solid',
        borderColor: STATUS_STYLE.border,
        bgcolor: STATUS_STYLE.bg,
        color: STATUS_STYLE.color,
        fontSize: '11px',
        fontWeight: 700,
        letterSpacing: 0.4,
        whiteSpace: 'nowrap',
      }}
    >
      {status}
    </Box>
  );
}

function LlmBadge() {
  return (
    <Box
      component='span'
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        height: 22,
        px: 0.75,
        mr: 1,
        borderRadius: '4px',
        bgcolor: '#E0F2FE',
        color: 'primary.main',
        fontSize: '11px',
        fontWeight: 700,
        letterSpacing: 0.3,
        flexShrink: 0,
      }}
    >
      LLM
    </Box>
  );
}

export default function Page() {
  const isMounted = useMounted();
  const { setComponent, showSnackbar } = useUI<UiContextType>();
  const [density, setDensity] = useGridDensity();
  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [activeTab, setActiveTab] = useState<SupplierTab>('supplier');
  const [searchQuery, setSearchQuery] = useState('');
  const [suppliers, setSuppliers] = useState<SupplierRecord[]>(() => [...SUPPLIER_RECORDS]);
  const [llmSuggestions, setLlmSuggestions] = useState<LlmSuggestedSupplier[]>(() => [...LLM_SUGGESTED_SUPPLIERS]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<DrawerMode>('create');
  const [editingSupplier, setEditingSupplier] = useState<SupplierRecord | null>(null);
  const [supplierForm, setSupplierForm] = useState<SupplierFormState>(EMPTY_SUPPLIER_FORM);

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={activeTab === 'supplier' ? 'Supplier panel' : 'LLM-suggested suppliers'}
          showProjectInfo={false}
          subTitle={
            activeTab === 'supplier'
              ? 'Banking, legal, audit-tax, advisory, technology, corporate services, insurance, business services — with sender domains for routing'
              : 'Proposed supplier paths from LLM classification awaiting human approval'
          }
        />
      );
    }
  }, [activeTab, isMounted, setComponent]);

  const handleTabChange = (_event: React.SyntheticEvent, value: SupplierTab) => {
    setActiveTab(value);
    setSearchQuery('');
  };

  const filteredSuppliers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return suppliers;

    return suppliers.filter(row => {
      const haystack = [row.canonicalName, row.type, row.subtype, row.domains, row.status].join(' ').toLowerCase();
      return haystack.includes(query);
    });
  }, [searchQuery, suppliers]);

  const filteredLlmSuggestions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return llmSuggestions;

    return llmSuggestions.filter(row => {
      const haystack = [row.proposed, row.suggestedPath, row.keywords, row.suggestedAt].join(' ').toLowerCase();
      return haystack.includes(query);
    });
  }, [llmSuggestions, searchQuery]);

  const handleApproveLlm = useCallback(
    (id: number) => {
      setLlmSuggestions(prev => prev.filter(row => row.id !== id));
      showSnackbar('success', 'Supplier suggestion approved.');
    },
    [showSnackbar]
  );

  const handleRejectLlm = useCallback(
    (id: number) => {
      setLlmSuggestions(prev => prev.filter(row => row.id !== id));
      showSnackbar('info', 'Supplier suggestion rejected.');
    },
    [showSnackbar]
  );

  const handleCloseDrawer = useCallback(() => {
    setDrawerOpen(false);
    setDrawerMode('create');
    setEditingSupplier(null);
    setSupplierForm(EMPTY_SUPPLIER_FORM);
  }, []);

  const handleNewSupplier = useCallback(() => {
    setDrawerMode('create');
    setEditingSupplier(null);
    setSupplierForm(EMPTY_SUPPLIER_FORM);
    setDrawerOpen(true);
  }, []);

  const handleEditSupplier = useCallback((record: SupplierRecord) => {
    setDrawerMode('edit');
    setEditingSupplier(record);
    setSupplierForm(recordToForm(record));
    setDrawerOpen(true);
  }, []);

  const handleSaveSupplier = useCallback(() => {
    const canonicalName = supplierForm.canonicalName.trim();
    if (!canonicalName) {
      showSnackbar('warning', 'Canonical name is required.');
      return;
    }

    const payload = {
      canonicalName,
      type: supplierForm.type,
      subtype: supplierForm.subtype.trim() || '—',
      domains: supplierForm.domains.trim() || '—',
      status: supplierForm.status,
    };

    if (drawerMode === 'edit' && editingSupplier) {
      setSuppliers(prev => prev.map(record => (record.id === editingSupplier.id ? { ...record, ...payload } : record)));
      showSnackbar('success', 'Supplier updated successfully.');
    } else {
      setSuppliers(prev => [
        {
          id: Math.max(0, ...prev.map(record => record.id)) + 1,
          ...payload,
        },
        ...prev,
      ]);
      showSnackbar('success', 'Supplier created successfully.');
    }

    handleCloseDrawer();
  }, [drawerMode, editingSupplier, handleCloseDrawer, showSnackbar, supplierForm]);

  const isSaveDisabled = supplierForm.canonicalName.trim().length === 0;

  const supplierColumns = useMemo<GridColDef<SupplierRecord>[]>(
    () => [
      {
        field: 'canonicalName',
        headerName: 'CANONICAL NAME',
        flex: 1.2,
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
        flex: 0.7,
        minWidth: 130,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Typography variant='body2' color='text.secondary' noWrap>
            {params.row.type}
          </Typography>
        ),
      },
      {
        field: 'subtype',
        headerName: 'SUBTYPE',
        flex: 0.8,
        minWidth: 150,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Typography variant='body2' color='text.secondary' noWrap>
            {params.row.subtype}
          </Typography>
        ),
      },
      {
        field: 'domains',
        headerName: 'DOMAINS',
        flex: 1,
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
        flex: 0.5,
        minWidth: 110,
        sortable: false,
        display: 'flex',
        align: 'right',
        headerAlign: 'right',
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
        renderCell: (params: GridRenderCellParams<SupplierRecord>) => (
          <Stack direction='row' alignItems='center' justifyContent='center' sx={{ width: '100%', height: '100%' }}>
            <Tooltip title='Edit'>
              <IconButton
                size='small'
                aria-label='Edit supplier'
                onClick={() => handleEditSupplier(params.row)}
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
    [handleEditSupplier]
  );

  const llmColumns = useMemo<GridColDef<LlmSuggestedSupplier>[]>(
    () => [
      {
        field: 'proposed',
        headerName: 'PROPOSED',
        flex: 1,
        minWidth: 200,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Stack direction='row' alignItems='center' sx={{ minWidth: 0, overflow: 'hidden' }}>
            <LlmBadge />
            <Typography variant='body2' fontWeight={600} color='primary.main' noWrap title={params.row.proposed}>
              {params.row.proposed}
            </Typography>
          </Stack>
        ),
      },
      {
        field: 'suggestedPath',
        headerName: 'SUGGESTED PATH',
        flex: 1.6,
        minWidth: 280,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Typography variant='body2' color='text.secondary' noWrap title={params.row.suggestedPath}>
            {params.row.suggestedPath}
          </Typography>
        ),
      },
      {
        field: 'keywords',
        headerName: 'KEYWORDS',
        flex: 0.5,
        minWidth: 100,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Typography variant='body2' color='text.secondary'>
            {params.row.keywords}
          </Typography>
        ),
      },
      {
        field: 'suggestedAt',
        headerName: 'SUGGESTED',
        flex: 0.5,
        minWidth: 110,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Typography variant='body2' color='text.secondary'>
            {params.row.suggestedAt}
          </Typography>
        ),
      },
      {
        field: 'actions',
        headerName: '',
        width: 200,
        sortable: false,
        display: 'flex',
        align: 'right',
        headerAlign: 'right',
        renderCell: params => (
          <Stack direction='row' spacing={1} justifyContent='flex-end' sx={{ width: '100%' }}>
            <Button variant='contained' size='small' onClick={() => handleApproveLlm(params.row.id)} sx={{ textTransform: 'none', minWidth: 80, height: 32 }}>
              Approve
            </Button>
            <Button variant='outlined' size='small' onClick={() => handleRejectLlm(params.row.id)} sx={{ textTransform: 'none', minWidth: 72, height: 32 }}>
              Reject
            </Button>
          </Stack>
        ),
      },
    ],
    [handleApproveLlm, handleRejectLlm]
  );

  return (
    <Stack spacing={0} sx={{ px: { xs: 1.5, md: 2.5 }, py: 2 }}>
      <Box sx={atlasPrimaryTabsContainerSx}>
        <PrimaryUnderlineTabs value={activeTab} onChange={handleTabChange} aria-label='hub suppliers tabs'>
          <Tab value='supplier' label='Supplier' />
          <Tab value='llm-suggested' label='LLM-suggested Supplier' />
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
          {activeTab === 'supplier' ? (
            <Box sx={{ height: 'calc(100dvh - 130px)', minHeight: 420, width: '100%' }}>
              <StyledDataGrid
                rows={filteredSuppliers}
                columns={supplierColumns}
                density={density}
                onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                sx={dataGridStylesListView}
                initialState={{
                  pagination: { paginationModel: { pageSize: 40 } },
                }}
                getRowClassName={() => 'super-app-theme--active'}
                pageSizeOptions={[25, 40, 50, 100]}
                pagination
                disableRowSelectionOnClick
                disableAggregation
                disableRowGrouping
                slots={{
                  toolbar: CustomToolbar,
                  noRowsOverlay: () => <CustomNoRowsOverlay text='No suppliers found' description='Adjust your search or add a new supplier.' />,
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
                    buttonText: 'New supplier',
                    onCreateButtonClick: handleNewSupplier,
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
          ) : (
            <Box sx={{ height: 'calc(100dvh - 130px)', minHeight: 420, width: '100%' }}>
              <StyledDataGrid
                rows={filteredLlmSuggestions}
                columns={llmColumns}
                density={density}
                onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                sx={{
                  ...dataGridStylesListView,
                  '& .llm-suggestion-row': {
                    bgcolor: '#F8FAFC',
                  },
                  '& .llm-suggestion-row:hover': {
                    bgcolor: '#EFF6FF',
                  },
                }}
                getRowClassName={() => 'super-app-theme--active llm-suggestion-row'}
                initialState={{
                  pagination: { paginationModel: { pageSize: 25 } },
                }}
                pageSizeOptions={[25, 50, 100]}
                pagination
                disableRowSelectionOnClick
                disableAggregation
                disableRowGrouping
                slots={{
                  toolbar: CustomToolbar,
                  noRowsOverlay: () => <CustomNoRowsOverlay text='No pending LLM suggestions' description='All proposed suppliers have been reviewed.' />,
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
                    showCreateButton: false,
                    showFilterButton: false,
                    showCustomFilterButton: false,
                    showSearchBar: true,
                    searchPlaceholder: 'Search proposed name / path...',
                    searchValue: searchQuery,
                    enableRealTimeFiltering: true,
                    onSearchSubmit: setSearchQuery,
                    showExportButton: true,
                  } as CustomToolbarProps,
                }}
              />
            </Box>
          )}
        </Card>
      </Box>

      <SupplierDrawer
        isOpen={drawerOpen}
        mode={drawerMode}
        editingName={editingSupplier?.canonicalName}
        form={supplierForm}
        onClose={handleCloseDrawer}
        onSave={handleSaveSupplier}
        onFormChange={setSupplierForm}
        isSaveDisabled={isSaveDisabled}
      />
    </Stack>
  );
}
