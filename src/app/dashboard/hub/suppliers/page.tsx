'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Card, IconButton, ListItemText, Menu, MenuItem, Stack, Tab, Tabs, Tooltip, Typography, useTheme } from '@mui/material';
import { GridColDef, GridDensity, GridRenderCellParams, GridRowClassNameParams } from '@mui/x-data-grid-premium';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEllipsisStrokeVertical, faPenToSquare } from '@fortawesome/pro-light-svg-icons';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import { StyledDataGrid, CustomNoResultOverlay, CustomNoRowsOverlay, convertHexToRGBA } from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { CustomToolbarProps } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { useGridDensity } from '@/custom-hooks';
import { SeverityPill } from 'src/components/severity-pill';
import { alpha } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles';
import { getSemanticToneColor } from '@/lib/theme/dashboard-module-theme';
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
} from '../../atlas/contacts/atlas-contacts-theme';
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

function StatusBadge({ status }: { status: SupplierStatus }) {
  const theme = useTheme();
  return renderAccentPill(status, getSemanticToneColor(theme, 'success'));
}

function LlmBadge() {
  const theme = useTheme();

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
        bgcolor: theme => alpha(theme.palette.info.main, theme.palette.mode === 'dark' ? 0.16 : 0.12),
        color: 'info.main',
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
  const theme = useTheme();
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
  const [llmActionsAnchor, setLlmActionsAnchor] = useState<HTMLElement | null>(null);
  const [llmActionRowId, setLlmActionRowId] = useState<number | null>(null);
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
            Suppliers
          </Typography>
          <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', lineHeight: 1.5, maxWidth: 760, mt: 0.35 }}>
            {activeTab === 'supplier'
              ? 'Banking, legal, audit-tax, advisory, technology, corporate services, insurance, business services — with sender domains for routing'
              : 'Proposed supplier paths from LLM classification awaiting human approval'}
          </Typography>
        </Stack>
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

  const handleOpenLlmActions = useCallback((event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    event.stopPropagation();
    setLlmActionsAnchor(event.currentTarget);
    setLlmActionRowId(rowId);
  }, []);

  const handleCloseLlmActions = useCallback(() => {
    setLlmActionsAnchor(null);
    setLlmActionRowId(null);
  }, []);

  const handleApproveLlmFromMenu = useCallback(() => {
    if (llmActionRowId != null) {
      handleApproveLlm(llmActionRowId);
    }
    handleCloseLlmActions();
  }, [handleApproveLlm, handleCloseLlmActions, llmActionRowId]);

  const handleRejectLlmFromMenu = useCallback(() => {
    if (llmActionRowId != null) {
      handleRejectLlm(llmActionRowId);
    }
    handleCloseLlmActions();
  }, [handleCloseLlmActions, handleRejectLlm, llmActionRowId]);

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
          <Typography sx={{ ...atlasContactsCaptionSx, fontWeight: 600, color: 'primary.main' }} noWrap title={params.row.canonicalName}>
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
          <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary' }} noWrap>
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
          <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary' }} noWrap>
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
          <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary' }} noWrap title={params.row.domains}>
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
            <Typography sx={{ ...atlasContactsCaptionSx, fontWeight: 600, color: 'primary.main' }} noWrap title={params.row.proposed}>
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
          <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary' }} noWrap title={params.row.suggestedPath}>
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
          <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary' }}>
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
          <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary' }}>
            {params.row.suggestedAt}
          </Typography>
        ),
      },
      {
        field: 'actions',
        headerName: '',
        maxWidth: 60,
        flex: 0.02,
        sortable: false,
        filterable: false,
        hideable: false,
        disableColumnMenu: true,
        align: 'center',
        cellClassName: 'option-cell',
        display: 'flex',
        renderCell: params => {
          const isMenuOpen = llmActionRowId === params.row.id;

          return (
            <IconButton
              aria-label='supplier-suggestion-actions'
              aria-haspopup='true'
              aria-expanded={isMenuOpen}
              size='small'
              sx={{ width: 34, opacity: isMenuOpen ? 1 : undefined }}
              onClick={event => handleOpenLlmActions(event, params.row.id)}
            >
              <FontAwesomeIcon icon={faEllipsisStrokeVertical} style={{ fontSize: 18 }} />
            </IconButton>
          );
        },
      },
    ],
    [handleOpenLlmActions, llmActionRowId]
  );

  const llmGridSx = useMemo(
    () => [
      ...(Array.isArray(gridSx) ? gridSx : [gridSx]),
      {
        '& .MuiDataGrid-row.llm-suggestion-row': {
          bgcolor: 'action.hover',
        },
        '& .MuiDataGrid-row.llm-suggestion-row:hover, & .MuiDataGrid-row.llm-suggestion-row.option-menu-open': {
          bgcolor: (t: Theme) => alpha(t.palette.primary.main, t.palette.mode === 'dark' ? 0.12 : 0.06),
        },
        '& .MuiDataGrid-row.option-menu-open .option-cell .MuiIconButton-root': {
          opacity: 1,
        },
      },
    ],
    [gridSx]
  );

  const supplierToolbarBase: CustomToolbarProps = {
    compactTypography: true,
    setColumnsButtonEl,
    loadingState: false,
    showEllipsisButton: false,
    showEllipsisMenuButton: false,
    showFilterButton: false,
    showCustomFilterButton: false,
    showSearchBar: true,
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
        <Tabs aria-label='hub suppliers tabs' onChange={handleTabChange} sx={{ ...atlasExecutiveTabsSx, flexShrink: 0 }} value={activeTab}>
          <Tab value='supplier' label='Supplier' />
          <Tab value='llm-suggested' label='LLM-suggested Supplier' />
        </Tabs>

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
          {activeTab === 'supplier' ? (
            <Box sx={atlasContactsGridFillSx}>
              <StyledDataGrid
                rows={filteredSuppliers}
                columns={supplierColumns}
                density={density}
                onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                sx={gridSx}
                rowHeight={44}
                columnHeaderHeight={36}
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
                    ...supplierToolbarBase,
                    showCreateButton: true,
                    buttonText: 'New supplier',
                    onCreateButtonClick: handleNewSupplier,
                    searchPlaceholder: 'Search name...',
                  } as CustomToolbarProps,
                }}
              />
            </Box>
          ) : (
            <Box sx={atlasContactsGridFillSx}>
              <StyledDataGrid
                rows={filteredLlmSuggestions}
                columns={llmColumns}
                density={density}
                onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                sx={llmGridSx}
                rowHeight={44}
                columnHeaderHeight={36}
                getRowClassName={(params: GridRowClassNameParams) =>
                  llmActionRowId === params.id
                    ? 'super-app-theme--active llm-suggestion-row option-menu-open'
                    : 'super-app-theme--active llm-suggestion-row'
                }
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
                    ...supplierToolbarBase,
                    showCreateButton: false,
                    searchPlaceholder: 'Search proposed name / path...',
                  } as CustomToolbarProps,
                }}
              />
            </Box>
          )}
        </Card>
      </Stack>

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

      <Menu
        anchorEl={llmActionsAnchor}
        open={Boolean(llmActionsAnchor)}
        onClose={handleCloseLlmActions}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: {
              mt: 0.5,
              minWidth: 140,
              '& .MuiMenuItem-root': {
                fontFamily: DIH_FONT_FAMILY,
                fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
              },
            },
          },
        }}
      >
        <MenuItem onClick={handleApproveLlmFromMenu}>
          <ListItemText primaryTypographyProps={{ sx: atlasContactsCaptionSx }}>Approve</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleRejectLlmFromMenu}>
          <ListItemText primaryTypographyProps={{ sx: atlasContactsCaptionSx }}>Reject</ListItemText>
        </MenuItem>
      </Menu>
    </DashboardPageShell>
  );
}
