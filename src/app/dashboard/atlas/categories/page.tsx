'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Button, Card, IconButton, Stack, Tab, Table, TableBody, TableCell, TableRow, TextField, Tooltip, Typography, useMediaQuery } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { GridColDef, GridDensity, GridRenderCellParams } from '@mui/x-data-grid-premium';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight, faPenToSquare } from '@fortawesome/pro-light-svg-icons';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { StyledDataGrid, CustomNoResultOverlay, CustomNoRowsOverlay, convertHexToRGBA } from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { CustomToolbarProps } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import { SeverityPill } from 'src/components/severity-pill';
import { getSemanticBadgeStyle, getSubtlePanelBg, type SemanticTone } from '@/lib/theme/dashboard-module-theme';
import { useGridDensity } from '@/custom-hooks';
import { SecondaryChipTabs } from 'src/custom-components/secondary-chip-tabs/secondary-chip-tabs';
import { atlasPrimaryTabsContainerSx, PrimaryUnderlineTabs } from 'src/custom-components/primary-tabs/primary-tabs';

const MAX_DISPLAY_NAME_LENGTH = 200;
const MAX_DESCRIPTION_LENGTH = 2000;
const PROPOSAL_PAGE_SIZE = 20;
const CATEGORIES_TABLE_MIN_WIDTH = 640;
const CATEGORIES_TABLE_COMPACT_MIN_WIDTH = 368;

type CategoryType = 'Built-in' | 'Custom';

type ProposalStatus = 'pending' | 'confirmed' | 'rejected';

type ContactCategory = {
  id: number;
  categoryIndex: number;
  displayName: string;
  description: string;
  type: CategoryType;
};

type CategoryProposal = {
  id: number;
  displayName: string;
  systemName: string;
  description: string;
  confidence: number;
  seenCount: number;
  domain: string;
  sourceEmail: string;
  dateFrom: Date;
  dateTo: Date;
  subject: string;
  status: ProposalStatus;
};

type TabValue = 'categories' | 'proposals';
type ProposalTabValue = ProposalStatus;

const renderOutlinePill = (label: string, accentColor: string) => (
  <SeverityPill
    sx={theme => ({
      color: accentColor,
      backgroundColor: theme.palette.mode === 'dark' ? 'transparent' : theme.palette.background.paper,
      borderColor: convertHexToRGBA(accentColor, theme.palette.mode === 'dark' ? 72 : 40),
      borderStyle: 'solid',
      borderWidth: 1,
      whiteSpace: 'nowrap',
    })}
  >
    {label}
  </SeverityPill>
);

const CATEGORIES: Omit<ContactCategory, 'id'>[] = [
  {
    categoryIndex: 0,
    displayName: 'Banks & Lenders',
    description: 'Commercial banks, debt providers, lenders.',
    type: 'Built-in',
  },
  {
    categoryIndex: 1,
    displayName: 'Investors & Funds',
    description: 'Equity investors, PE/VC funds, LPs, sovereign wealth.',
    type: 'Built-in',
  },
  {
    categoryIndex: 2,
    displayName: 'Legal Counsel',
    description: 'Law firms, in-house legal.',
    type: 'Built-in',
  },
  {
    categoryIndex: 3,
    displayName: 'Financial Advisors',
    description: 'M&A advisors, investment bankers (sell-side / buy-side advisors), brokers.',
    type: 'Built-in',
  },
  {
    categoryIndex: 4,
    displayName: 'Audit, Tax & Accounting',
    description: 'Audit firms, tax advisors, accountants.',
    type: 'Built-in',
  },
  {
    categoryIndex: 5,
    displayName: 'Technology & Platforms',
    description: 'Technology vendors, SaaS platforms, infra providers.',
    type: 'Built-in',
  },
  {
    categoryIndex: 6,
    displayName: 'Deal Counterparties',
    description: 'Counterparties to a transaction (targets, sellers, JV partners, strategic partners).',
    type: 'Built-in',
  },
  {
    categoryIndex: 7,
    displayName: 'DIH Internal',
    description: 'Internal staff at the operating team — only when the contact is clearly part of the team itself.',
    type: 'Built-in',
  },
];

const BASE_CATEGORY_PROPOSALS: Omit<CategoryProposal, 'id' | 'status'>[] = [
  {
    displayName: 'Individual / Unknown Contacts',
    systemName: 'IndividualContact',
    description: 'Personal or private individuals with no clear affiliation or role in a deal, project, or organization.',
    confidence: 95,
    seenCount: 4,
    domain: 'yahoo.fr',
    sourceEmail: 'belga73@yahoo.fr',
    dateFrom: new Date('2026-05-25'),
    dateTo: new Date('2026-06-15'),
    subject: 'Re: Some meeting Changes',
  },
  {
    displayName: 'Hotels & Hospitality',
    systemName: 'HotelsAndHospitality',
    description: 'Hotels, resorts, and hospitality operators relevant to travel, site visits, or project logistics.',
    confidence: 90,
    seenCount: 1,
    domain: 'fourseasons.com',
    sourceEmail: 'hams.doh.dsl@fourseasons.com',
    dateFrom: new Date('2026-05-25'),
    dateTo: new Date('2026-05-25'),
    subject: 'Re: Airport transfer confirmation',
  },
  {
    displayName: 'Government & Regulators',
    systemName: 'GovernmentRegulators',
    description: 'Government agencies, regulators, and public-sector bodies involved in approvals or compliance.',
    confidence: 88,
    seenCount: 3,
    domain: 'gov.ae',
    sourceEmail: 'liaison@gov.ae',
    dateFrom: new Date('2026-05-20'),
    dateTo: new Date('2026-06-01'),
    subject: 'Re: Regulatory filing follow-up',
  },
  {
    displayName: 'Media & Public Relations',
    systemName: 'MediaAndPR',
    description: 'Journalists, media outlets, and PR agencies covering transactions or corporate announcements.',
    confidence: 82,
    seenCount: 2,
    domain: 'reuters.com',
    sourceEmail: 'pressdesk@reuters.com',
    dateFrom: new Date('2026-05-18'),
    dateTo: new Date('2026-05-28'),
    subject: 'Re: Interview request',
  },
  {
    displayName: 'Insurance Providers',
    systemName: 'InsuranceProviders',
    description: 'Insurance brokers and underwriters relevant to project risk, assets, or operations.',
    confidence: 79,
    seenCount: 5,
    domain: 'aig.com',
    sourceEmail: 'claims@aig.com',
    dateFrom: new Date('2026-05-12'),
    dateTo: new Date('2026-06-10'),
    subject: 'Re: Policy renewal terms',
  },
];

function buildSeedCategoryProposals(): CategoryProposal[] {
  const pending = Array.from({ length: 62 }, (_, idx) => {
    const base = BASE_CATEGORY_PROPOSALS[idx % BASE_CATEGORY_PROPOSALS.length];
    return {
      ...base,
      id: idx + 1,
      status: 'pending' as const,
      confidence: Math.max(72, base.confidence - (idx % 6) * 2),
      seenCount: base.seenCount + (idx % 4),
    };
  });

  return pending;
}

function formatProposalDateRange(from: Date, to: Date) {
  const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };
  return `${from.toLocaleDateString('en-US', options)} – ${to.toLocaleDateString('en-US', options)}`;
}

function buildSeedCategories(): ContactCategory[] {
  return CATEGORIES.map((category, idx) => ({ ...category, id: idx + 1 }));
}

function TypeBadge({ label }: { label: CategoryType }) {
  const theme = useTheme();
  const tone: SemanticTone = label === 'Built-in' ? 'primary' : 'info';
  const style = getSemanticBadgeStyle(theme, tone);
  return renderOutlinePill(label, style.color);
}

function ProposalStatusBadge({ status }: { status: ProposalStatus }) {
  const theme = useTheme();

  const styles = {
    pending: {
      color: theme.palette.warning.dark,
      borderColor: theme.palette.warning.main,
      bgcolor: alpha(theme.palette.warning.main, 0.08),
    },
    confirmed: {
      color: theme.palette.success.dark,
      borderColor: theme.palette.success.main,
      bgcolor: alpha(theme.palette.success.main, 0.08),
    },
    rejected: {
      color: theme.palette.text.secondary,
      borderColor: theme.palette.divider,
      bgcolor: theme.palette.background.paper,
    },
  }[status];

  return (
    <Box
      component='span'
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        height: 22,
        px: 1,
        borderRadius: '6px',
        border: '1px solid',
        fontSize: '11px',
        fontWeight: 600,
        lineHeight: 1,
        textTransform: 'capitalize',
        ...styles,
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
        px: 1,
        borderRadius: '6px',
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        fontSize: '11px',
        fontWeight: 600,
        lineHeight: 1,
        color: 'text.secondary',
      }}
    >
      LLM
    </Box>
  );
}

const paginationButtonSx = {
  textTransform: 'none',
  fontWeight: 600,
  fontSize: '0.8125rem',
  minHeight: 32,
  minWidth: { xs: 36, sm: 96 },
  px: { xs: 1, sm: 1.5 },
  py: 0.5,
  borderRadius: 0,
  color: 'text.secondary',
  boxShadow: 'none',
  '&:hover': {
    bgcolor: 'action.hover',
  },
  '&.Mui-disabled': {
    opacity: 0.38,
  },
} as const;

const actionButtonSx = {
  textTransform: 'none',
  fontWeight: 600,
  fontSize: '0.8125rem',
  minHeight: 30,
  px: 1.25,
  py: 0.25,
  borderRadius: 1,
  whiteSpace: 'nowrap',
} as const;

export default function Page() {
  const theme = useTheme();
  const isMounted = useMounted();
  const isMdDown = useMediaQuery(theme.breakpoints.down('md'));
  const { setComponent, showSnackbar } = useUI<UiContextType>();
  const [density, setDensity] = useGridDensity();
  const [activeTab, setActiveTab] = useState<TabValue>('categories');
  const [searchQuery, setSearchQuery] = useState('');
  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [, setFilterActive] = useState(false);
  const [categories, setCategories] = useState<ContactCategory[]>(() => buildSeedCategories());
  const [proposals, setProposals] = useState<CategoryProposal[]>(() => buildSeedCategoryProposals());
  const [proposalSubTab, setProposalSubTab] = useState<ProposalTabValue>('pending');
  const [proposalPage, setProposalPage] = useState(0);
  const [editDrawerOpen, setEditDrawerOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ContactCategory | null>(null);
  const [formDisplayName, setFormDisplayName] = useState('');
  const [formDescription, setFormDescription] = useState('');

  const rows = categories;

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <Stack>
              <Typography variant='overline' color='text.secondary'>
                DIH ATLAS Dashboard
              </Typography>
              <Typography variant='h2'>Categories</Typography>
            </Stack>
          }
          showProjectInfo={false}
          subTitle='Manage the contact taxonomy. Editing a description also changes how the LLM categorises future contacts.'
        />
      );
    }
  }, [isMounted, setComponent]);

  const filteredRows = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return rows;

    return rows.filter(row => [row.displayName, row.description, row.type, String(row.categoryIndex)].join(' ').toLowerCase().includes(query));
  }, [rows, searchQuery]);

  const handleCloseEditDrawer = useCallback(() => {
    setEditDrawerOpen(false);
    setEditingCategory(null);
    setFormDisplayName('');
    setFormDescription('');
  }, []);

  const handleEdit = useCallback((category: ContactCategory) => {
    setEditingCategory(category);
    setFormDisplayName(category.displayName);
    setFormDescription(category.description);
    setEditDrawerOpen(true);
  }, []);

  const handleSaveCategory = useCallback(() => {
    if (!editingCategory) return;

    const trimmedName = formDisplayName.trim();
    const trimmedDescription = formDescription.trim();
    if (!trimmedName || !trimmedDescription) return;

    setCategories(prev =>
      prev.map(category => (category.id === editingCategory.id ? { ...category, displayName: trimmedName, description: trimmedDescription } : category))
    );
    handleCloseEditDrawer();
    showSnackbar('success', 'Category updated successfully.');
  }, [editingCategory, formDescription, formDisplayName, handleCloseEditDrawer, showSnackbar]);

  const isSaveDisabled = !formDisplayName.trim() || !formDescription.trim();

  const columnVisibilityModel = useMemo(() => ({ description: !isMdDown }), [isMdDown]);

  const columns = useMemo<GridColDef<ContactCategory>[]>(
    () => [
      {
        field: 'categoryIndex',
        headerName: '#',
        width: 52,
        minWidth: 52,
        sortable: false,
        display: 'flex',
        renderCell: (params: GridRenderCellParams<ContactCategory>) => (
          <Typography variant='body2' color='text.secondary'>
            {params.value}
          </Typography>
        ),
      },
      {
        field: 'displayName',
        headerName: 'DISPLAY NAME',
        flex: isMdDown ? 1 : 0.6,
        minWidth: isMdDown ? 148 : 180,
        sortable: false,
        display: 'flex',
        renderCell: (params: GridRenderCellParams<ContactCategory>) => (
          <Typography variant='body2' sx={{ fontWeight: 600 }} noWrap>
            {params.value}
          </Typography>
        ),
      },
      {
        field: 'description',
        headerName: 'DESCRIPTION',
        flex: 1,
        minWidth: 220,
        sortable: false,
        display: 'flex',
        renderCell: (params: GridRenderCellParams<ContactCategory>) => (
          <Typography variant='body2' color='text.secondary' noWrap>
            {params.value}
          </Typography>
        ),
      },
      {
        field: 'type',
        headerName: 'TYPE',
        width: 118,
        minWidth: 118,
        sortable: false,
        display: 'flex',
        renderCell: (params: GridRenderCellParams<ContactCategory>) => <TypeBadge label={params.value as CategoryType} />,
      },
      {
        field: 'actions',
        headerName: '',
        width: 52,
        minWidth: 52,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        display: 'flex',
        align: 'center',
        headerAlign: 'center',
        renderCell: (params: GridRenderCellParams<ContactCategory>) => (
          <Stack direction='row' alignItems='center' justifyContent='center' sx={{ width: '100%', height: '100%' }}>
            <Tooltip title='Edit'>
              <IconButton
                size='small'
                aria-label='Edit'
                onClick={() => handleEdit(params.row)}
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
    [handleEdit, isMdDown]
  );

  const handleTabChange = (_event: React.SyntheticEvent, value: TabValue) => {
    setActiveTab(value);
    if (value === 'proposals') {
      setProposalPage(0);
    }
  };

  const proposalCounts = useMemo(
    () => ({
      pending: proposals.filter(proposal => proposal.status === 'pending').length,
      confirmed: proposals.filter(proposal => proposal.status === 'confirmed').length,
      rejected: proposals.filter(proposal => proposal.status === 'rejected').length,
    }),
    [proposals]
  );

  const filteredProposals = useMemo(() => proposals.filter(proposal => proposal.status === proposalSubTab), [proposalSubTab, proposals]);

  const proposalTotalPages = Math.max(1, Math.ceil(filteredProposals.length / PROPOSAL_PAGE_SIZE));

  useEffect(() => {
    if (proposalPage > proposalTotalPages - 1) {
      setProposalPage(Math.max(0, proposalTotalPages - 1));
    }
  }, [proposalPage, proposalTotalPages]);

  const paginatedProposals = useMemo(() => {
    const start = proposalPage * PROPOSAL_PAGE_SIZE;
    return filteredProposals.slice(start, start + PROPOSAL_PAGE_SIZE);
  }, [filteredProposals, proposalPage]);

  const proposalRangeStart = filteredProposals.length === 0 ? 0 : proposalPage * PROPOSAL_PAGE_SIZE + 1;
  const proposalRangeEnd = Math.min((proposalPage + 1) * PROPOSAL_PAGE_SIZE, filteredProposals.length);

  const handleProposalSubTabChange = (value: ProposalTabValue) => {
    setProposalSubTab(value);
    setProposalPage(0);
  };

  const proposalSubTabItems = useMemo(
    () => [
      { value: 'pending' as const, label: `Pending (${proposalCounts.pending})` },
      { value: 'confirmed' as const, label: `Confirmed (${proposalCounts.confirmed})` },
      { value: 'rejected' as const, label: `Rejected (${proposalCounts.rejected})` },
    ],
    [proposalCounts]
  );

  const updateProposalStatus = useCallback(
    (id: number, status: ProposalStatus, message: string) => {
      setProposals(prev => prev.map(proposal => (proposal.id === id ? { ...proposal, status } : proposal)));
      showSnackbar('success', message);
    },
    [showSnackbar]
  );

  const handleRejectProposal = useCallback((id: number) => updateProposalStatus(id, 'rejected', 'Category proposal rejected.'), [updateProposalStatus]);

  const handleConfirmProposal = useCallback(
    (id: number) => updateProposalStatus(id, 'confirmed', 'Category confirmed as new category.'),
    [updateProposalStatus]
  );

  const handleMapToExisting = useCallback(
    (id: number) => {
      showSnackbar('info', 'Map to existing category — coming soon.');
      void id;
    },
    [showSnackbar]
  );

  return (
    <Stack spacing={0} sx={{ px: { xs: 1.5, md: 2.5 }, py: 2, width: '100%', minWidth: 0, overflowX: 'hidden', boxSizing: 'border-box' }}>
      <Box sx={atlasPrimaryTabsContainerSx}>
        <PrimaryUnderlineTabs value={activeTab} onChange={handleTabChange} aria-label='category tabs'>
          <Tab value='categories' label='Categories' />
          <Tab value='proposals' label='Proposals' />
        </PrimaryUnderlineTabs>
      </Box>

      {activeTab === 'proposals' && (
        <Box
          sx={{
            mx: { xs: -1.5, md: -2.5 },
            px: { xs: 1.5, md: 2.5 },
            py: 2,
          }}
        >
          <SecondaryChipTabs value={proposalSubTab} items={proposalSubTabItems} onChange={handleProposalSubTabChange} aria-label='category proposal sub-tabs' />
        </Box>
      )}

      <Box sx={{ pt: activeTab === 'proposals' ? 0 : 2 }}>
        {activeTab === 'categories' ? (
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
            <Box sx={{ height: 'calc(100dvh - 128px)', width: '100%', minWidth: 0, overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
              <StyledDataGrid
                rows={filteredRows}
                columns={columns}
                columnVisibilityModel={columnVisibilityModel}
                density={density}
                onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                sx={{
                  ...dataGridStylesListView,
                  minWidth: isMdDown ? CATEGORIES_TABLE_COMPACT_MIN_WIDTH : CATEGORIES_TABLE_MIN_WIDTH,
                  border: 'none',
                  '& .MuiDataGrid-columnHeaderTitle': {
                    overflow: 'visible',
                    textOverflow: 'clip',
                  },
                }}
                initialState={{
                  pagination: {
                    paginationModel: {
                      pageSize: 25,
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
                  noRowsOverlay: CustomNoRowsOverlay,
                  noResultsOverlay: CustomNoResultOverlay,
                }}
                slotProps={{
                  panel: {
                    anchorEl: columnsButtonEl,
                    placement: 'bottom-end',
                  },
                  toolbar: {
                    setColumnsButtonEl,
                    setFilterActive,
                    loadingState: false,
                    showEllipsisButton: false,
                    showEllipsisMenuButton: false,
                    showCreateButton: false,
                    showFilterButton: false,
                    showCustomFilterButton: false,
                    showSearchBar: true,
                    searchPlaceholder: 'Search',
                    searchValue: searchQuery,
                    enableRealTimeFiltering: true,
                    onSearchSubmit: setSearchQuery,
                    showExportButton: true,
                  } as CustomToolbarProps,
                }}
              />
            </Box>
          </Card>
        ) : (
          <>
            <Stack spacing={1.25} sx={{ flex: 1, minHeight: 0, pb: 1 }}>
              {paginatedProposals.length === 0 ? (
                <Card sx={{ borderRadius: 1.5, p: 3, border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
                  <Typography variant='body2' color='text.secondary' textAlign='center'>
                    No {proposalSubTab} category proposals.
                  </Typography>
                </Card>
              ) : (
                paginatedProposals.map(proposal => (
                  <Card
                    key={proposal.id}
                    sx={{
                      borderRadius: 1.5,
                      border: '1px solid',
                      borderColor: 'divider',
                      borderLeft: '2px solid',
                      borderLeftColor: 'primary.main',
                      boxShadow: 'none',
                      overflow: 'hidden',
                      bgcolor: getSubtlePanelBg(theme),
                    }}
                  >
                    <Stack spacing={1.25} sx={{ px: 1.5, py: 1.5 }}>
                      <Stack direction='row' alignItems='flex-start' justifyContent='space-between' spacing={1}>
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Typography variant='body2' sx={{ fontWeight: 700, fontSize: '0.9375rem', lineHeight: 1.3 }}>
                            {proposal.displayName}
                          </Typography>
                          <Typography variant='caption' color='text.secondary' sx={{ fontFamily: 'monospace', display: 'block', mt: 0.25 }}>
                            {proposal.systemName}
                          </Typography>
                        </Box>

                        <Stack direction='row' alignItems='center' spacing={0.75} sx={{ flexShrink: 0 }}>
                          <LlmBadge />
                          <ProposalStatusBadge status={proposal.status} />
                        </Stack>
                      </Stack>

                      <Typography variant='body2' color='text.secondary' sx={{ lineHeight: 1.5 }}>
                        {proposal.description}
                      </Typography>

                      <Stack direction='row' alignItems='center' spacing={0.75} flexWrap='wrap' useFlexGap>
                        <Stack direction='row' alignItems='center' spacing={0.5}>
                          <Box
                            sx={{
                              width: 6,
                              height: 6,
                              borderRadius: '50%',
                              bgcolor: 'success.main',
                              flexShrink: 0,
                            }}
                          />
                          <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600 }}>
                            {proposal.confidence}%
                          </Typography>
                        </Stack>
                        <Typography variant='caption' color='text.secondary'>
                          ·
                        </Typography>
                        <Typography variant='caption' color='text.secondary'>
                          {proposal.seenCount}x seen
                        </Typography>
                        <Typography variant='caption' color='text.secondary'>
                          ·
                        </Typography>
                        <Typography variant='caption' color='text.secondary'>
                          domain: {proposal.domain}
                        </Typography>
                        <Typography variant='caption' color='text.secondary'>
                          ·
                        </Typography>
                        <Typography variant='caption' color='text.secondary'>
                          via {proposal.sourceEmail}
                        </Typography>
                        <Typography variant='caption' color='text.secondary' sx={{ display: { xs: 'none', md: 'inline' } }}>
                          ·
                        </Typography>
                        <Typography variant='caption' color='text.secondary' sx={{ display: { xs: 'none', md: 'inline' } }}>
                          {formatProposalDateRange(proposal.dateFrom, proposal.dateTo)}
                        </Typography>
                      </Stack>

                      <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'flex-start', sm: 'center' }} justifyContent='space-between' spacing={1}>
                        <Typography variant='caption' color='text.secondary' sx={{ lineHeight: 1.4 }} noWrap>
                          {proposal.subject}
                        </Typography>

                        {proposal.status === 'pending' && (
                          <Stack direction='row' alignItems='center' spacing={0.75} sx={{ flexShrink: 0, flexWrap: 'wrap' }} useFlexGap>
                            <Button
                              size='small'
                              variant='outlined'
                              color='inherit'
                              onClick={() => handleRejectProposal(proposal.id)}
                              sx={{ ...actionButtonSx, borderColor: 'divider', color: 'text.secondary' }}
                            >
                              Reject
                            </Button>
                            <Button
                              size='small'
                              variant='outlined'
                              color='inherit'
                              onClick={() => handleMapToExisting(proposal.id)}
                              sx={{ ...actionButtonSx, borderColor: 'divider', color: 'text.secondary' }}
                            >
                              Map to existing
                            </Button>
                            <Button size='small' variant='contained' onClick={() => handleConfirmProposal(proposal.id)} sx={actionButtonSx}>
                              Confirm as new category
                            </Button>
                          </Stack>
                        )}
                      </Stack>
                    </Stack>
                  </Card>
                ))
              )}
            </Stack>

            {filteredProposals.length > 0 && (
              <Box
                sx={{
                  mt: 1.5,
                  pt: 1.5,
                  borderTop: 1,
                  borderColor: 'divider',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 2,
                  flexWrap: 'wrap',
                }}
              >
                <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 500, letterSpacing: 0.1 }}>
                  {proposalRangeStart}–{proposalRangeEnd} of {filteredProposals.length.toLocaleString()}
                </Typography>

                <Stack
                  direction='row'
                  alignItems='center'
                  sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 1,
                    overflow: 'hidden',
                    bgcolor: theme.palette.mode === 'dark' ? alpha(theme.palette.common.white, 0.02) : 'background.paper',
                  }}
                >
                  <Button
                    size='small'
                    variant='text'
                    color='inherit'
                    disabled={proposalPage === 0}
                    onClick={() => setProposalPage(prev => prev - 1)}
                    startIcon={<FontAwesomeIcon icon={faChevronLeft} style={{ fontSize: 11 }} />}
                    sx={{
                      ...paginationButtonSx,
                      borderRight: '1px solid',
                      borderColor: 'divider',
                      '& .MuiButton-startIcon': { mr: { xs: 0, sm: 0.75 }, ml: { xs: 0, sm: -0.25 } },
                    }}
                  >
                    <Box component='span' sx={{ display: { xs: 'none', sm: 'inline' } }}>
                      Previous
                    </Box>
                  </Button>

                  <Typography
                    variant='caption'
                    color='text.secondary'
                    sx={{
                      px: { xs: 1.5, sm: 2 },
                      py: 0.875,
                      fontWeight: 600,
                      whiteSpace: 'nowrap',
                      borderRight: '1px solid',
                      borderColor: 'divider',
                      bgcolor: getSubtlePanelBg(theme),
                    }}
                  >
                    Page {proposalPage + 1} of {proposalTotalPages}
                  </Typography>

                  <Button
                    size='small'
                    variant='text'
                    color='inherit'
                    disabled={proposalPage >= proposalTotalPages - 1}
                    onClick={() => setProposalPage(prev => prev + 1)}
                    endIcon={<FontAwesomeIcon icon={faChevronRight} style={{ fontSize: 11 }} />}
                    sx={{
                      ...paginationButtonSx,
                      '& .MuiButton-endIcon': { ml: { xs: 0, sm: 0.75 }, mr: { xs: 0, sm: -0.25 } },
                    }}
                  >
                    <Box component='span' sx={{ display: { xs: 'none', sm: 'inline' } }}>
                      Next
                    </Box>
                  </Button>
                </Stack>
              </Box>
            )}
          </>
        )}
      </Box>

      <CustomDrawer
        isOpen={editDrawerOpen}
        onClose={handleCloseEditDrawer}
        title='Categories'
        subTitle='Edit Category'
        drawerWidth={1000}
        contentPadding={2}
        actionButton={
          <>
            <Button onClick={handleCloseEditDrawer} variant='text' sx={{ color: 'inherit' }}>
              Cancel
            </Button>
            <Button onClick={handleSaveCategory} disabled={isSaveDisabled} color='primary' variant='contained'>
              Save
            </Button>
          </>
        }
        content={
          <Scrollbar sx={{ maxHeight: 'calc(100dvh - 116px)' }}>
            <Table
              className='editable-tasks-drawer noRowBorders standardPadding'
              sx={{
                minWidth: { xs: 'auto', sm: 700 },
                '& .MuiTableCell-body:first-child': {
                  width: { xs: 'auto', sm: '226px' },
                  color: 'text.secondary',
                  verticalAlign: 'top',
                  pt: 2.25,
                },
                '& .MuiTableCell-body:last-child': {
                  verticalAlign: 'top',
                },
              }}
            >
              <TableBody>
                {editingCategory && (
                  <TableRow>
                    <TableCell>Category</TableCell>
                    <TableCell>
                      <Box
                        component='span'
                        sx={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          height: 28,
                          px: 1.25,
                          borderRadius: 1,
                          border: '1px solid',
                          borderColor: 'divider',
                          bgcolor: getSubtlePanelBg(theme),
                          fontSize: '0.8125rem',
                          fontWeight: 600,
                          color: 'text.primary',
                        }}
                      >
                        {editingCategory.displayName}
                      </Box>
                    </TableCell>
                  </TableRow>
                )}

                <TableRow>
                  <TableCell>
                    Display name <sup className='required-asterisk'>*</sup>
                  </TableCell>
                  <TableCell>
                    <TextField
                      fullWidth
                      value={formDisplayName}
                      onChange={event => setFormDisplayName(event.target.value.slice(0, MAX_DISPLAY_NAME_LENGTH))}
                      inputProps={{ maxLength: MAX_DISPLAY_NAME_LENGTH }}
                      sx={{
                        '& .MuiInputBase-input': { paddingTop: 1.75, paddingBottom: 2.375 },
                      }}
                    />
                    <Typography variant='caption' color='text.secondary' sx={{ display: 'block', textAlign: 'right', mt: 0.75 }}>
                      {formDisplayName.length}/{MAX_DISPLAY_NAME_LENGTH}
                    </Typography>
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>
                    <Box>
                      Description <sup className='required-asterisk'>*</sup>
                      <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 0.25 }}>
                        (also shown to the LLM categorizer)
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <TextField
                      fullWidth
                      multiline
                      minRows={4}
                      value={formDescription}
                      onChange={event => setFormDescription(event.target.value.slice(0, MAX_DESCRIPTION_LENGTH))}
                      inputProps={{ maxLength: MAX_DESCRIPTION_LENGTH }}
                      sx={{
                        '& .MuiFilledInput-root': { paddingTop: 1.75 },
                      }}
                    />
                    <Typography variant='caption' color='text.secondary' sx={{ display: 'block', textAlign: 'right', mt: 0.75 }}>
                      {formDescription.length}/{MAX_DESCRIPTION_LENGTH}
                    </Typography>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </Scrollbar>
        }
      />
    </Stack>
  );
}
