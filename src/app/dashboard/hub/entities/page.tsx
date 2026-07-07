'use client';

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Autocomplete, Box, Button, Card, Collapse, IconButton, Stack, Tab, Tabs, TextField, Tooltip, Typography, useTheme, type TextFieldProps } from '@mui/material';
import { GridColDef, GridDensity, GridRenderCellParams } from '@mui/x-data-grid-premium';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPenToSquare } from '@fortawesome/pro-light-svg-icons';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import { StyledDataGrid, CustomNoResultOverlay, CustomNoRowsOverlay } from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { CustomToolbarProps } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import { useGridDensity } from '@/custom-hooks';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';
import {
  dashboardSidebarSectionTitleSx,
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
} from 'src/components/dashboard/page-layout';
import {
  executiveDrawerActionButtonSx,
  executiveDrawerAutocompleteListboxProps,
  executiveDrawerAutocompleteSx,
  executiveDrawerSectionLabelSx,
  executiveDrawerTagsAutocompleteSx,
  executiveDrawerTextFieldSx,
} from '@/components/dashboard/page-layout/executive-dashboard-theme';
import {
  DashboardPageShell,
  atlasExecutiveTabsSx,
  atlasContactsCaptionSx,
  dashboardElevatedCardSx,
  dashboardSectionTitleSx,
} from '../../atlas/atlas-proposals-ui';
import {
  atlasContactsGridFillSx,
  atlasContactsPageGridStackSx,
  getAtlasContactsGridSx,
  mergeExecutiveDataGridClasses,
  mergeExecutiveDataGridSlotProps,
} from '../../atlas/contacts/atlas-contacts-theme';
import { GroupStructureGrid } from './group-structure-grid';
import { BucketPill, EntityStatusPill, type EntityStatus } from './entity-pill-badges';
import { drawerPanelSx } from '../drawer-styles';

type EntityBucket = 'SPVS' | 'OPCOS' | 'GROUP' | 'WINDDOWN';
type EntityTab = 'routing-register' | 'group-structure';
type DrawerMode = 'create' | 'edit';
type EntitySection = 'identity' | 'classification' | 'jurisdiction';

interface EntityRecord {
  id: number;
  canonicalName: string;
  bucket: EntityBucket;
  jurisdictions: string;
  keywords: string;
  status: EntityStatus;
  tab: EntityTab;
}

interface EntityFormState {
  canonicalName: string;
  status: EntityStatus;
  matchKeywords: string[];
  bucket: EntityBucket;
  governingLaw: string;
  jurisdictions: string[];
  validFrom: string;
  validTo: string;
}

const EMPTY_ENTITY_FORM: EntityFormState = {
  canonicalName: '',
  status: 'ACTIVE',
  matchKeywords: [],
  bucket: 'OPCOS',
  governingLaw: '',
  jurisdictions: [],
  validFrom: '',
  validTo: '',
};

const STATUS_FORM_OPTIONS: { label: string; value: EntityStatus }[] = [
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Not incorporated', value: 'NOTINCORPORATED' },
  { label: 'Wind down', value: 'WINDDOWN' },
];

const BUCKET_FORM_OPTIONS: { label: string; value: EntityBucket }[] = [
  { label: 'SPVS', value: 'SPVS' },
  { label: 'Opcos', value: 'OPCOS' },
  { label: 'Group', value: 'GROUP' },
  { label: 'Wind down', value: 'WINDDOWN' },
];

const TOTAL_ENTITIES = 57;

const BASE_ENTITIES: Omit<EntityRecord, 'id'>[] = [
  {
    canonicalName: 'ADGM Feeder Fund',
    bucket: 'SPVS',
    jurisdictions: 'AE',
    keywords: 'ADGM, Feeder Fund',
    status: 'ACTIVE',
    tab: 'routing-register',
  },
  {
    canonicalName: 'Towers Holding Limited',
    bucket: 'OPCOS',
    jurisdictions: 'AE',
    keywords: 'TTH',
    status: 'ACTIVE',
    tab: 'routing-register',
  },
  {
    canonicalName: 'Infra',
    bucket: 'GROUP',
    jurisdictions: 'JO',
    keywords: 'Infrastructure group',
    status: 'ACTIVE',
    tab: 'routing-register',
  },
  {
    canonicalName: 'Telecom Assets Europe sarl',
    bucket: 'OPCOS',
    jurisdictions: 'Luxembourg',
    keywords: 'Telecom Assets Europe sarl, TAE',
    status: 'ACTIVE',
    tab: 'routing-register',
  },
  {
    canonicalName: 'Infrastructure Property Company Limited',
    bucket: 'SPVS',
    jurisdictions: 'Jersey',
    keywords: 'TASC Infrastructure Property Company Limited, TIPCO',
    status: 'ACTIVE',
    tab: 'routing-register',
  },
  {
    canonicalName: 'Infrastructure Property Europe Limited',
    bucket: 'SPVS',
    jurisdictions: 'England & Wales',
    keywords: 'TASC Infrastructure Property Europe Limited, TIPE',
    status: 'ACTIVE',
    tab: 'routing-register',
  },
  {
    canonicalName: 'Infrastructure Property Italy LLP',
    bucket: 'WINDDOWN',
    jurisdictions: 'Spain',
    keywords: 'Infrastructure Property Italy',
    status: 'WINDDOWN',
    tab: 'routing-register',
  },
  {
    canonicalName: 'TT KSA Dubai',
    bucket: 'OPCOS',
    jurisdictions: 'AE',
    keywords: 'TT KSA, Dubai',
    status: 'ACTIVE',
    tab: 'routing-register',
  },
  {
    canonicalName: 'TASC Infrastructure Holdings Limited',
    bucket: 'GROUP',
    jurisdictions: 'KY',
    keywords: 'TASC, Holdings',
    status: 'ACTIVE',
    tab: 'routing-register',
  },
  {
    canonicalName: 'Digital Infrastructure Holdings',
    bucket: 'GROUP',
    jurisdictions: 'GB',
    keywords: 'DIH, Holdings',
    status: 'ACTIVE',
    tab: 'routing-register',
  },
  {
    canonicalName: 'Mesec RooftopCo SPV',
    bucket: 'SPVS',
    jurisdictions: 'RS',
    keywords: 'Mesec, RooftopCo',
    status: 'ACTIVE',
    tab: 'routing-register',
  },
  {
    canonicalName: 'Project Heirloom SPV',
    bucket: 'SPVS',
    jurisdictions: 'AE',
    keywords: 'Heirloom, SPV',
    status: 'NOTINCORPORATED',
    tab: 'routing-register',
  },
  {
    canonicalName: 'HayatCom Platform Ltd',
    bucket: 'OPCOS',
    jurisdictions: 'GB',
    keywords: 'HayatCom',
    status: 'ACTIVE',
    tab: 'routing-register',
  },
  {
    canonicalName: 'Project Terra Unison',
    bucket: 'SPVS',
    jurisdictions: 'IT',
    keywords: 'Terra, Unison',
    status: 'ACTIVE',
    tab: 'routing-register',
  },
  {
    canonicalName: 'Gulf Capital Advisor SPV',
    bucket: 'SPVS',
    jurisdictions: 'KY',
    keywords: 'Gulf Capital',
    status: 'NOTINCORPORATED',
    tab: 'routing-register',
  },
  {
    canonicalName: 'BNP Paribas Custody Entity',
    bucket: 'OPCOS',
    jurisdictions: 'FR',
    keywords: 'BNP, Custody',
    status: 'ACTIVE',
    tab: 'routing-register',
  },
  {
    canonicalName: 'Redis Technology Platform',
    bucket: 'OPCOS',
    jurisdictions: 'US',
    keywords: 'Redis',
    status: 'ACTIVE',
    tab: 'routing-register',
  },
  {
    canonicalName: 'DIH Signal Project Co',
    bucket: 'SPVS',
    jurisdictions: 'PL',
    keywords: 'DIH, Signal',
    status: 'ACTIVE',
    tab: 'routing-register',
  },
  {
    canonicalName: 'Lakers Tower SPV',
    bucket: 'SPVS',
    jurisdictions: 'GR',
    keywords: 'Lakers, Tower',
    status: 'ACTIVE',
    tab: 'routing-register',
  },
  {
    canonicalName: 'Wind Down Legacy SPV',
    bucket: 'WINDDOWN',
    jurisdictions: 'AE',
    keywords: 'Legacy wind down',
    status: 'WINDDOWN',
    tab: 'routing-register',
  },
];

function buildEntities(): EntityRecord[] {
  return Array.from({ length: TOTAL_ENTITIES }, (_, index) => {
    const base = BASE_ENTITIES[index % BASE_ENTITIES.length];
    return {
      id: index + 1,
      ...base,
      canonicalName: index < BASE_ENTITIES.length ? base.canonicalName : `${base.canonicalName.replace(/\s+(SPV|Ltd|Limited|sarl|LLP|Co)$/i, '')} ${index + 1}`,
    };
  });
}

function parseKeywords(keywords: string): string[] {
  return keywords
    .split(',')
    .map(keyword => keyword.trim())
    .filter(Boolean);
}

function formatKeywords(keywords: string[]): string {
  return keywords
    .map(keyword => keyword.trim())
    .filter(Boolean)
    .join(', ');
}

const KEYWORD_SUGGESTIONS = Array.from(new Set(BASE_ENTITIES.flatMap(entity => parseKeywords(entity.keywords)))).sort((a, b) => a.localeCompare(b));

const JURISDICTION_SUGGESTIONS = Array.from(new Set(BASE_ENTITIES.flatMap(entity => parseKeywords(entity.jurisdictions)))).sort((a, b) => a.localeCompare(b));

function EntityDrawerSection({ title, subtitle, expanded, children }: { title: string; subtitle: string; expanded: boolean; children: ReactNode }) {
  return (
    <Box>
      <Typography sx={executiveDrawerSectionLabelSx}>{title}</Typography>
      <Typography
        sx={{
          ...atlasContactsCaptionSx,
          color: 'text.secondary',
          display: 'block',
          mb: 1,
        }}
      >
        {subtitle}
      </Typography>
      <Collapse in={expanded}>
        <Box sx={drawerPanelSx}>{children}</Box>
      </Collapse>
    </Box>
  );
}

type DropdownOption<T extends string> = { label: string; value: T };

type EntityFormTextFieldProps = Omit<TextFieldProps, 'sx'> & {
  maxLength?: number;
  showCharacterCount?: boolean;
  fieldSx?: TextFieldProps['sx'];
};

function EntityFormTextField({ maxLength, showCharacterCount, fieldSx, value, helperText, inputProps, rows, ...props }: EntityFormTextFieldProps) {
  const stringValue = typeof value === 'string' ? value : String(value ?? '');
  const displayCount = showCharacterCount && maxLength != null;

  return (
    <Box>
      <TextField
        {...props}
        value={value}
        helperText={helperText}
        rows={displayCount ? 2 : rows}
        inputProps={{
          ...inputProps,
          ...(maxLength != null ? { maxLength } : {}),
        }}
        sx={{ ...executiveDrawerTextFieldSx, ...fieldSx }}
      />
      {displayCount && (
        <Typography
          sx={{
            ...atlasContactsCaptionSx,
            display: 'block',
            textAlign: 'right',
            mt: 0.5,
            mr: 1.25,
            fontWeight: 300,
            color: 'text.secondary',
          }}
        >
          {`${stringValue.length}/${maxLength}`}
        </Typography>
      )}
    </Box>
  );
}

function EntityDropdownField<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: DropdownOption<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  const selectedOption = options.find(option => option.value === value);

  return (
    <Autocomplete
      fullWidth
      options={options}
      getOptionLabel={option => option.label}
      value={selectedOption ?? undefined}
      onChange={(_event, option) => {
        if (option) onChange(option.value);
      }}
      isOptionEqualToValue={(option, current) => option.value === current.value}
      disableClearable
      ListboxProps={executiveDrawerAutocompleteListboxProps}
      sx={executiveDrawerAutocompleteSx}
      renderInput={params => <TextField {...params} fullWidth label={label} sx={executiveDrawerTextFieldSx} />}
    />
  );
}

function EntityKeywordsField({
  label,
  value,
  onChange,
  options,
  helperText,
  placeholder = 'Type and press Enter...',
}: {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  options: string[];
  helperText?: string;
  placeholder?: string;
}) {
  return (
    <Box>
      <Typography
        sx={{
          ...executiveDrawerSectionLabelSx,
          mb: 1,
          px: 0.5,
          textTransform: 'none',
        }}
      >
        {label}
      </Typography>
      <Autocomplete
        multiple
        freeSolo
        fullWidth
        options={options}
        value={value}
        onChange={(_event, newValue) => {
          const normalized = newValue.map(item => (typeof item === 'string' ? item.trim() : String(item).trim())).filter(Boolean);
          onChange(Array.from(new Set(normalized)));
        }}
        filterSelectedOptions
        disableCloseOnSelect
        ListboxProps={executiveDrawerAutocompleteListboxProps}
        sx={executiveDrawerTagsAutocompleteSx}
        ChipProps={{ size: 'small' }}
        renderInput={params => <TextField {...params} placeholder={placeholder} />}
      />
      {helperText ? (
        <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', display: 'block', mt: 0.5, ml: 0.5 }}>
          {helperText}
        </Typography>
      ) : null}
    </Box>
  );
}

function recordToForm(record: EntityRecord): EntityFormState {
  return {
    canonicalName: record.canonicalName,
    status: record.status,
    matchKeywords: parseKeywords(record.keywords),
    bucket: record.bucket,
    governingLaw: '',
    jurisdictions: parseKeywords(record.jurisdictions),
    validFrom: '',
    validTo: '',
  };
}

export default function Page() {
  const theme = useTheme();
  const isMounted = useMounted();
  const { setComponent, showSnackbar } = useUI<UiContextType>();
  const [density, setDensity] = useGridDensity();
  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [filterButtonEl, setFilterButtonEl] = useState<HTMLButtonElement | null>(null);
  const [isFilterActive, setFilterActive] = useState(false);
  const [activeTab, setActiveTab] = useState<EntityTab>('routing-register');
  const [searchQuery, setSearchQuery] = useState('');
  const [allRecords, setAllRecords] = useState<EntityRecord[]>(() => buildEntities());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<DrawerMode>('create');
  const [editingEntity, setEditingEntity] = useState<EntityRecord | null>(null);
  const [entityForm, setEntityForm] = useState<EntityFormState>(EMPTY_ENTITY_FORM);
  const [expandedSections, setExpandedSections] = useState<Record<EntitySection, boolean>>({
    identity: true,
    classification: true,
    jurisdiction: true,
  });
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
            Entities
          </Typography>
          <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', lineHeight: 1.5, maxWidth: 760, mt: 0.35 }}>
            {activeTab === 'group-structure'
              ? 'PPT-sourced ownership DAG · 5 layers · KYC checklist · blockers'
              : 'Routing-classifier keywords + jurisdictions used by the document pipeline'}
          </Typography>
        </Stack>
      );
    }
  }, [activeTab, isMounted, setComponent]);

  const openDrawer = useCallback((mode: DrawerMode, record?: EntityRecord) => {
    setDrawerMode(mode);
    setEditingEntity(record ?? null);
    setEntityForm(record ? recordToForm(record) : EMPTY_ENTITY_FORM);
    setExpandedSections({ identity: true, classification: true, jurisdiction: true });
    setDrawerOpen(true);
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setDrawerOpen(false);
    setEditingEntity(null);
    setEntityForm(EMPTY_ENTITY_FORM);
  }, []);

  const handleCreateEntity = useCallback(() => {
    openDrawer('create');
  }, [openDrawer]);

  const handleEditEntity = useCallback(
    (record: EntityRecord) => {
      openDrawer('edit', record);
    },
    [openDrawer]
  );

  const handleSaveEntity = useCallback(() => {
    const canonicalName = entityForm.canonicalName.trim();
    if (!canonicalName) {
      showSnackbar('warning', 'Canonical name is required.');
      return;
    }

    if (drawerMode === 'edit' && editingEntity) {
      setAllRecords(prev =>
        prev.map(record =>
          record.id === editingEntity.id
            ? {
                ...record,
                canonicalName,
                status: entityForm.status,
                keywords: formatKeywords(entityForm.matchKeywords),
                bucket: entityForm.bucket,
                jurisdictions: formatKeywords(entityForm.jurisdictions),
              }
            : record
        )
      );
      showSnackbar('success', 'Entity updated successfully.');
    } else {
      setAllRecords(prev => [
        {
          id: Math.max(0, ...prev.map(record => record.id)) + 1,
          canonicalName,
          status: entityForm.status,
          keywords: formatKeywords(entityForm.matchKeywords),
          bucket: entityForm.bucket,
          jurisdictions: formatKeywords(entityForm.jurisdictions),
          tab: 'routing-register',
        },
        ...prev,
      ]);
      showSnackbar('success', 'Entity created successfully.');
    }

    handleCloseDrawer();
  }, [drawerMode, editingEntity, entityForm, handleCloseDrawer, showSnackbar]);

  const isSaveDisabled = entityForm.canonicalName.trim().length === 0;

  const filteredRecords = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return allRecords;

    return allRecords.filter(record => {
      const haystack = [record.canonicalName, record.bucket, record.jurisdictions, record.keywords, record.status].join(' ').toLowerCase();
      return haystack.includes(query);
    });
  }, [allRecords, searchQuery]);

  const handleTabChange = (_event: React.SyntheticEvent, value: EntityTab) => {
    setActiveTab(value);
    setSearchQuery('');
  };

  const emptyOverlay = useMemo(() => {
    if (activeTab === 'routing-register') {
      return function RoutingRegisterEmptyOverlay() {
        return <CustomNoRowsOverlay text='No entities found' description='Adjust your search or add a new entity.' />;
      };
    }

    return function GroupStructureEmptyOverlay() {
      return <CustomNoRowsOverlay text='No group structure defined' description='Group hierarchy will appear here once configured.' />;
    };
  }, [activeTab]);

  const columns = useMemo<GridColDef<EntityRecord>[]>(
    () => [
      {
        field: 'canonicalName',
        headerName: 'CANONICAL NAME',
        flex: 1.3,
        minWidth: 220,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Typography sx={{ ...atlasContactsCaptionSx, fontWeight: 500 }} noWrap title={params.row.canonicalName}>
            {params.row.canonicalName}
          </Typography>
        ),
      },
      {
        field: 'bucket',
        headerName: 'BUCKET',
        flex: 0.55,
        minWidth: 100,
        sortable: false,
        display: 'flex',
        renderCell: params => <BucketPill bucket={params.row.bucket} />,
      },
      {
        field: 'jurisdictions',
        headerName: 'JURISDICTIONS',
        flex: 0.7,
        minWidth: 120,
        sortable: false,
      },
      {
        field: 'keywords',
        headerName: 'KEYWORDS',
        flex: 1,
        minWidth: 220,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary' }} noWrap title={params.row.keywords}>
            {params.row.keywords}
          </Typography>
        ),
      },
      {
        field: 'status',
        headerName: 'STATUS',
        flex: 0.55,
        minWidth: 130,
        sortable: false,
        display: 'flex',
        renderCell: params => <EntityStatusPill status={params.row.status} />,
      },
      {
        field: 'actions',
        headerName: '',
        width: 70,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        display: 'flex',
        align: 'center',
        headerAlign: 'center',
        renderCell: (params: GridRenderCellParams<EntityRecord>) => (
          <Stack direction='row' alignItems='center' justifyContent='center' sx={{ width: '100%', height: '100%' }}>
            <Tooltip title='Edit'>
              <IconButton
                size='small'
                aria-label='Edit entity'
                onClick={() => handleEditEntity(params.row)}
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
    [handleEditEntity]
  );

  const gridToolbarProps: CustomToolbarProps = {
    compactTypography: true,
    setColumnsButtonEl,
    setFilterButtonEl,
    setFilterActive,
    loadingState: false,
    showEllipsisButton: false,
    showEllipsisMenuButton: false,
    showCreateButton: true,
    buttonText: 'New entity',
    onCreateButtonClick: handleCreateEntity,
    showFilterButton: true,
    showCustomFilterButton: false,
    showSearchBar: true,
    searchPlaceholder: 'Search name...',
    searchValue: searchQuery,
    enableRealTimeFiltering: true,
    onSearchSubmit: setSearchQuery,
    showExportButton: true,
  };

  return (
    <DashboardPageShell search={false}>
      <Stack spacing={1.5} sx={atlasContactsPageGridStackSx}>
        <Tabs aria-label='hub entities tabs' onChange={handleTabChange} sx={{ ...atlasExecutiveTabsSx, flexShrink: 0 }} value={activeTab}>
          <Tab value='routing-register' label='Routing register' />
          <Tab value='group-structure' label='Group structure' />
        </Tabs>

        {activeTab === 'group-structure' ? (
          <GroupStructureGrid
            density={density}
            onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
          />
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
                rows={filteredRecords}
                columns={columns}
                density={density}
                onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                sx={gridSx}
                rowHeight={44}
                columnHeaderHeight={36}
                initialState={{
                  pagination: {
                    paginationModel: {
                      pageSize: 50,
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
                  noRowsOverlay: emptyOverlay,
                  noResultsOverlay: CustomNoResultOverlay,
                }}
                classes={mergeExecutiveDataGridClasses()}
                slotProps={mergeExecutiveDataGridSlotProps({
                  panel: {
                    anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
                    ...(isFilterActive === false && {
                      placement: 'bottom-end',
                    }),
                  },
                  toolbar: gridToolbarProps,
                })}
              />
            </Box>
          </Card>
        )}
      </Stack>

      <CustomDrawer
        isOpen={drawerOpen}
        onClose={handleCloseDrawer}
        hideHeader
        compactTypography
        headerContent={
          <Stack spacing={0.15} sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                ...dashboardSidebarSectionTitleSx,
                color: 'text.secondary',
                fontFamily: DIH_FONT_FAMILY,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              Entities
            </Typography>
            <Typography
              sx={{
                color: 'text.primary',
                fontFamily: DIH_FONT_FAMILY,
                fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
                fontStyle: 'italic',
                fontWeight: 600,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
              noWrap
            >
              {drawerMode === 'create' ? 'New Entity' : (editingEntity?.canonicalName ?? 'Edit Entity')}
            </Typography>
          </Stack>
        }
        drawerWidth={1000}
        contentPadding={0}
        actionButton={
          <Stack direction='row' alignItems='center' spacing={1}>
            <Button
              onClick={handleCloseDrawer}
              size='small'
              sx={{
                ...executiveDrawerActionButtonSx,
                color: 'text.primary',
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveEntity}
              disabled={isSaveDisabled}
              color='primary'
              size='small'
              variant='contained'
              sx={executiveDrawerActionButtonSx}
            >
              Save
            </Button>
          </Stack>
        }
        content={
          <Scrollbar sx={{ maxHeight: 'calc(100dvh - 116px)' }}>
            <Stack spacing={2.5} sx={{ px: 3, py: 2.5 }}>
              <EntityDrawerSection title='Identity' subtitle='Core naming and routing match data' expanded={expandedSections.identity}>
                <Stack spacing={2}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <Box sx={{ width: '50%' }}>
                      <EntityFormTextField
                        fullWidth
                        required
                        label='Canonical name'
                        placeholder='e.g. DIH Infrastructure Holdin'
                        value={entityForm.canonicalName}
                        onChange={event => setEntityForm(prev => ({ ...prev, canonicalName: event.target.value }))}
                        maxLength={100}
                        showCharacterCount
                      />
                    </Box>
                    <Box sx={{ width: '50%' }}>
                      <EntityDropdownField
                        label='Status'
                        options={STATUS_FORM_OPTIONS}
                        value={entityForm.status}
                        onChange={status => setEntityForm(prev => ({ ...prev, status }))}
                      />
                    </Box>
                  </Stack>

                  <EntityKeywordsField
                    label='Match keywords'
                    value={entityForm.matchKeywords}
                    onChange={matchKeywords => setEntityForm(prev => ({ ...prev, matchKeywords }))}
                    options={KEYWORD_SUGGESTIONS}
                    helperText='Used by the routing engine to match documents to this entity'
                  />
                </Stack>
              </EntityDrawerSection>

              <EntityDrawerSection title='Classification' subtitle='Structural grouping and legal context' expanded={expandedSections.classification}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <Box sx={{ width: '50%' }}>
                    <EntityDropdownField
                      label='Bucket'
                      options={BUCKET_FORM_OPTIONS}
                      value={entityForm.bucket}
                      onChange={bucket => setEntityForm(prev => ({ ...prev, bucket }))}
                    />
                  </Box>
                  <Box sx={{ width: '50%' }}>
                    <EntityFormTextField
                      fullWidth
                      label='Governing law'
                      placeholder='e.g. English law'
                      value={entityForm.governingLaw}
                      onChange={event => setEntityForm(prev => ({ ...prev, governingLaw: event.target.value }))}
                      maxLength={100}
                      showCharacterCount
                    />
                  </Box>
                </Stack>
              </EntityDrawerSection>

              <EntityDrawerSection
                title='Jurisdiction & validity'
                subtitle='Where the entity is registered and its active date range'
                expanded={expandedSections.jurisdiction}
              >
                <Stack spacing={2}>
                  <EntityKeywordsField
                    label='Jurisdictions'
                    value={entityForm.jurisdictions}
                    onChange={jurisdictions => setEntityForm(prev => ({ ...prev, jurisdictions }))}
                    options={JURISDICTION_SUGGESTIONS}
                    placeholder='e.g. AE, KY...'
                    helperText='ISO-3166 alpha-2 codes'
                  />

                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <Box sx={{ width: '50%' }}>
                      <EntityFormTextField
                        fullWidth
                        type='date'
                        label='Valid from'
                        value={entityForm.validFrom}
                        onChange={event => setEntityForm(prev => ({ ...prev, validFrom: event.target.value }))}
                        InputLabelProps={{ shrink: true }}
                      />
                    </Box>
                    <Box sx={{ width: '50%' }}>
                      <EntityFormTextField
                        fullWidth
                        type='date'
                        label='Valid to'
                        value={entityForm.validTo}
                        onChange={event => setEntityForm(prev => ({ ...prev, validTo: event.target.value }))}
                        InputLabelProps={{ shrink: true }}
                      />
                    </Box>
                  </Stack>
                </Stack>
              </EntityDrawerSection>
            </Stack>
          </Scrollbar>
        }
      />
    </DashboardPageShell>
  );
}
