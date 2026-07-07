'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Card, IconButton, Stack, Tooltip, Typography, useTheme } from '@mui/material';
import { GridColDef, GridDensity, GridRenderCellParams } from '@mui/x-data-grid-premium';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPenToSquare } from '@fortawesome/pro-light-svg-icons';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import { StyledDataGrid, CustomNoResultOverlay, CustomNoRowsOverlay } from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { CustomToolbarProps } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { useGridDensity } from '@/custom-hooks';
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
import { FUNCTION_RULE_RECORDS, type FunctionRuleRecord } from './function-data';
import { EMPTY_FUNCTION_RULE_FORM, FunctionRuleDrawer, type FunctionRuleFormState } from './function-rule-drawer';

type DialogMode = 'create' | 'edit';

function recordToForm(record: FunctionRuleRecord): FunctionRuleFormState {
  return {
    functionName: record.functionName,
    subFolder: record.subFolder,
    keywords: record.keywords,
  };
}

export default function Page() {
  const theme = useTheme();
  const isMounted = useMounted();
  const { setComponent, showSnackbar } = useUI<UiContextType>();
  const [density, setDensity] = useGridDensity();
  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [rules, setRules] = useState<FunctionRuleRecord[]>(() => [...FUNCTION_RULE_RECORDS]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<DialogMode>('create');
  const [editingRule, setEditingRule] = useState<FunctionRuleRecord | null>(null);
  const [ruleForm, setRuleForm] = useState<FunctionRuleFormState>(EMPTY_FUNCTION_RULE_FORM);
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
            Functions
          </Typography>
          <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', lineHeight: 1.5, maxWidth: 760, mt: 0.35 }}>
            Precedence-5: subject contains a keyword → /Functions/&lt;Function&gt;/&lt;SubFolder&gt;
          </Typography>
        </Stack>
      );
    }
  }, [isMounted, setComponent]);

  const filteredRules = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return rules;

    return rules.filter(row => {
      const haystack = [row.functionName, row.subFolder, row.keywords].join(' ').toLowerCase();
      return haystack.includes(query);
    });
  }, [rules, searchQuery]);

  const handleCloseDialog = useCallback(() => {
    setDialogOpen(false);
    setDialogMode('create');
    setEditingRule(null);
    setRuleForm(EMPTY_FUNCTION_RULE_FORM);
  }, []);

  const handleNewRule = useCallback(() => {
    setDialogMode('create');
    setEditingRule(null);
    setRuleForm(EMPTY_FUNCTION_RULE_FORM);
    setDialogOpen(true);
  }, []);

  const handleEditRule = useCallback((record: FunctionRuleRecord) => {
    setDialogMode('edit');
    setEditingRule(record);
    setRuleForm(recordToForm(record));
    setDialogOpen(true);
  }, []);

  const handleSaveRule = useCallback(() => {
    const functionName = ruleForm.functionName.trim();
    const subFolder = ruleForm.subFolder.trim();
    const keywords = ruleForm.keywords.trim();

    if (!functionName || !subFolder) {
      showSnackbar('warning', 'Function and sub-folder are required.');
      return;
    }

    const payload = { functionName, subFolder, keywords };

    if (dialogMode === 'edit' && editingRule) {
      setRules(prev => prev.map(record => (record.id === editingRule.id ? { ...record, ...payload } : record)));
      showSnackbar('success', 'Function rule updated successfully.');
    } else {
      setRules(prev => [
        {
          id: Math.max(0, ...prev.map(record => record.id)) + 1,
          ...payload,
        },
        ...prev,
      ]);
      showSnackbar('success', 'Function rule created successfully.');
    }

    handleCloseDialog();
  }, [dialogMode, editingRule, handleCloseDialog, ruleForm, showSnackbar]);

  const isSaveDisabled = ruleForm.functionName.trim().length === 0 || ruleForm.subFolder.trim().length === 0;

  const columns = useMemo<GridColDef<FunctionRuleRecord>[]>(
    () => [
      {
        field: 'functionName',
        headerName: 'FUNCTION',
        flex: 0.7,
        minWidth: 140,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Typography sx={{ ...atlasContactsCaptionSx, fontWeight: 700, color: 'primary.main' }} noWrap title={params.row.functionName}>
            {params.row.functionName}
          </Typography>
        ),
      },
      {
        field: 'subFolder',
        headerName: 'SUB-FOLDER',
        flex: 0.8,
        minWidth: 160,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.primary' }} noWrap title={params.row.subFolder}>
            {params.row.subFolder}
          </Typography>
        ),
      },
      {
        field: 'keywords',
        headerName: 'KEYWORDS',
        flex: 1.5,
        minWidth: 280,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary' }} noWrap title={params.row.keywords}>
            {params.row.keywords}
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
        renderCell: (params: GridRenderCellParams<FunctionRuleRecord>) => (
          <Stack direction='row' alignItems='center' justifyContent='center' sx={{ width: '100%', height: '100%' }}>
            <Tooltip title='Edit'>
              <IconButton
                size='small'
                aria-label='Edit function rule'
                onClick={() => handleEditRule(params.row)}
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
    [handleEditRule]
  );

  const gridToolbarProps: CustomToolbarProps = {
    compactTypography: true,
    setColumnsButtonEl,
    loadingState: false,
    showEllipsisButton: false,
    showEllipsisMenuButton: false,
    showCreateButton: true,
    buttonText: 'New rule',
    onCreateButtonClick: handleNewRule,
    showFilterButton: false,
    showCustomFilterButton: false,
    showSearchBar: true,
    searchPlaceholder: 'Search function...',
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
              rows={filteredRules}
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
                noRowsOverlay: () => <CustomNoRowsOverlay text='No function rules found' description='Adjust your search or add a new rule.' />,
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

      <FunctionRuleDrawer
        isOpen={dialogOpen}
        mode={dialogMode}
        editingLabel={editingRule ? `${editingRule.functionName} / ${editingRule.subFolder}` : undefined}
        form={ruleForm}
        onClose={handleCloseDialog}
        onSave={handleSaveRule}
        onFormChange={setRuleForm}
        isSaveDisabled={isSaveDisabled}
      />
    </DashboardPageShell>
  );
}
