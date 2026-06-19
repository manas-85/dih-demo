'use client';

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Autocomplete, Box, Button, Card, Collapse, IconButton, Stack, Tab, TextField, Tooltip, Typography, type TextFieldProps } from '@mui/material';
import { GridColDef, GridDensity, GridRenderCellParams } from '@mui/x-data-grid-premium';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCompress, faPenToSquare } from '@fortawesome/pro-light-svg-icons';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { StyledDataGrid, CustomNoResultOverlay, CustomNoRowsOverlay } from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { CustomToolbarProps } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { atlasPrimaryTabsContainerSx, PrimaryUnderlineTabs } from 'src/custom-components/primary-tabs/primary-tabs';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import { useGridDensity } from '@/custom-hooks';
import { GroupStructureGrid } from './group-structure-grid';

type EntityBucket = 'SPVS' | 'OPCOS' | 'GROUP' | 'WINDDOWN';
type EntityStatus = 'ACTIVE' | 'NOTINCORPORATED' | 'WINDDOWN';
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

const drawerSectionLabelSx = {
  variant: 'subtitle2' as const,
  color: 'primary.main',
  fontWeight: 700,
  fontSize: '16px',
  textTransform: 'capitalize',
  display: 'block',
  mb: 0.5,
};

const drawerPanelSx = {
  bgcolor: 'background.paper',
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: 2,
  p: 2,
};

const createLocationInputSx = {
  flexGrow: 1,
  '& .MuiFilledInput-root': {
    pb: 0,
  },
  '& .MuiInputBase-input': { marginTop: '0' },
  '& .MuiOutlinedInput-notchedOutline': {
    borderStyle: 'solid',
  },
  '&.MuiTextField-root .MuiInputBase-root:hover': {
    borderColor: 'neutral.200',
  },
  '& .MuiFormLabel-asterisk': {
    color: 'error.main',
  },
  '& .MuiInputBase-root': {
    overflow: 'hidden',
  },
};

const createLocationAutocompleteSx = {
  '& .MuiFilledInput-root': {
    pt: 1,
    pb: 0,
  },
  '& .MuiInputBase-input': { marginTop: '11px' },
  '&.MuiAutocomplete-root': {
    '&.Mui-focused': {
      '& .MuiFormLabel-root.Mui-focused': {
        color: 'primary.main',
      },
    },
  },
};

const keywordsAutocompleteSx = {
  '& .MuiFilledInput-root': {
    paddingBottom: '9px !important',
    paddingTop: '9px !important',
  },
  '&.MuiAutocomplete-root': {
    '&.Mui-focused': {
      '& .MuiFormLabel-root.Mui-focused': {
        color: 'primary.main',
      },
    },
  },
};

const TOTAL_ENTITIES = 57;

const BUCKET_STYLES: Record<EntityBucket, { color: string; bg: string; border: string }> = {
  SPVS: { color: '#0F766E', bg: '#F0FDFA', border: '#99F6E4' },
  OPCOS: { color: '#334155', bg: '#F8FAFC', border: '#CBD5E1' },
  GROUP: { color: '#0369A1', bg: '#EFF6FF', border: '#BAE6FD' },
  WINDDOWN: { color: '#C2410C', bg: '#FFF7ED', border: '#FDBA74' },
};

const STATUS_STYLES: Record<EntityStatus, { color: string; bg: string; border?: string }> = {
  ACTIVE: { color: '#16A34A', bg: '#F0FDF4', border: '#16A34A' },
  NOTINCORPORATED: { color: '#64748B', bg: '#F1F5F9' },
  WINDDOWN: { color: '#C2410C', bg: '#FFF7ED', border: '#C2410C' },
};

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

function BucketBadge({ bucket }: { bucket: EntityBucket }) {
  const styles = BUCKET_STYLES[bucket];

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
        borderColor: styles.border,
        bgcolor: styles.bg,
        color: styles.color,
        fontSize: '11px',
        fontWeight: 700,
        letterSpacing: 0.4,
        whiteSpace: 'nowrap',
      }}
    >
      {bucket}
    </Box>
  );
}

function StatusBadge({ status }: { status: EntityStatus }) {
  const styles = STATUS_STYLES[status];

  return (
    <Box
      component='span'
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        height: 24,
        px: 1,
        borderRadius: '6px',
        bgcolor: styles.bg,
        color: styles.color,
        border: styles.border ? '1px solid' : 'none',
        borderColor: styles.border,
        fontSize: '11px',
        fontWeight: 700,
        letterSpacing: 0.3,
        whiteSpace: 'nowrap',
      }}
    >
      {status}
    </Box>
  );
}

function EntityDrawerSection({ title, subtitle, expanded, children }: { title: string; subtitle: string; expanded: boolean; children: ReactNode }) {
  return (
    <Box>
      <Typography {...drawerSectionLabelSx}>{title}</Typography>
      <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 1 }}>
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
        sx={{ ...createLocationInputSx, ...fieldSx }}
      />
      {displayCount && (
        <Typography
          variant='caption'
          sx={{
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
      sx={createLocationAutocompleteSx}
      renderInput={params => <TextField {...params} fullWidth label={label} sx={createLocationInputSx} />}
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
      <Typography variant='subtitle1' sx={{ mb: 1, px: 0.5 }}>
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
        sx={keywordsAutocompleteSx}
        ChipProps={{ size: 'small' }}
        renderInput={params => <TextField {...params} placeholder={placeholder} sx={createLocationInputSx} />}
      />
      {helperText ? (
        <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 0.5, ml: 0.5 }}>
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

  const allSectionsExpanded = expandedSections.identity && expandedSections.classification && expandedSections.jurisdiction;

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title='Entities'
          showProjectInfo={false}
          subTitle={
            activeTab === 'group-structure'
              ? 'PPT-sourced ownership DAG · 5 layers · KYC checklist · blockers'
              : 'Routing-classifier keywords + jurisdictions used by the document pipeline'
          }
        />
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

  const handleToggleAllSections = useCallback(() => {
    const nextExpanded = !allSectionsExpanded;
    setExpandedSections({
      identity: nextExpanded,
      classification: nextExpanded,
      jurisdiction: nextExpanded,
    });
  }, [allSectionsExpanded]);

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
          <Typography variant='body2' fontWeight={500} noWrap title={params.row.canonicalName}>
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
        renderCell: params => <BucketBadge bucket={params.row.bucket} />,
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
        flex: 1.4,
        minWidth: 220,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Typography variant='body2' color='text.secondary' noWrap title={params.row.keywords}>
            {params.row.keywords}
          </Typography>
        ),
      },
      {
        field: 'status',
        headerName: 'STATUS',
        flex: 0.65,
        minWidth: 130,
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

  return (
    <Stack spacing={0} sx={{ px: { xs: 1.5, md: 2.5 }, py: 2 }}>
      <Box sx={atlasPrimaryTabsContainerSx}>
        <PrimaryUnderlineTabs value={activeTab} onChange={handleTabChange} aria-label='hub entities tabs'>
          <Tab value='routing-register' label='Routing register' />
          <Tab value='group-structure' label='Group structure' />
        </PrimaryUnderlineTabs>
      </Box>

      <Box sx={{ pt: 2 }}>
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
              flex: 1,
              minHeight: 0,
              borderRadius: 2,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            <Box sx={{ height: 'calc(100dvh - 130px)', minHeight: 420, width: '100%' }}>
              <StyledDataGrid
                rows={filteredRecords}
                columns={columns}
                density={density}
                onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                sx={dataGridStylesListView}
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
                  } as CustomToolbarProps,
                }}
              />
            </Box>
          </Card>
        )}
      </Box>

      <CustomDrawer
        isOpen={drawerOpen}
        onClose={handleCloseDrawer}
        title='Entities'
        subTitle={drawerMode === 'create' ? 'New entity' : (editingEntity?.canonicalName ?? 'Edit entity')}
        drawerWidth={1000}
        contentPadding={0}
        actionButton={
          <Stack direction='row' alignItems='center' spacing={1}>
            {/* <Button
              onClick={handleToggleAllSections}
              variant='text'
              startIcon={<FontAwesomeIcon icon={faCompress} style={{ fontSize: 12 }} />}
              sx={{ color: 'inherit', textTransform: 'none', fontWeight: 600 }}
            >
              {allSectionsExpanded ? 'Collapse all' : 'Expand all'}
            </Button> */}
            <Button onClick={handleCloseDrawer} variant='text' sx={{ color: 'inherit' }}>
              Cancel
            </Button>
            <Button onClick={handleSaveEntity} disabled={isSaveDisabled} color='primary' variant='contained'>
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
    </Stack>
  );
}
