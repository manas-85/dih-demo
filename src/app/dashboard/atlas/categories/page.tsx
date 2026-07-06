'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Button, Card, Chip, IconButton, Stack, Tab, Tabs, TextField, Tooltip, Typography, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { GridColDef, GridDensity, GridRenderCellParams } from '@mui/x-data-grid-premium';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPenToSquare } from '@fortawesome/pro-light-svg-icons';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { CustomToolbarProps } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import { dashboardSidebarSectionTitleSx } from 'src/components/dashboard/page-layout';
import { useGridDensity } from '@/custom-hooks';
import {
  executiveDrawerActionButtonSx,
  executiveDrawerSectionLabelSx,
  executiveDrawerTextFieldSx,
  executiveDrawerValueSx,
  getExecutiveDashboardColors,
  getExecutiveDrawerPanelSx,
} from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';
import { StyledDataGrid, CustomNoResultOverlay, CustomNoRowsOverlay } from 'src/custom-components/reusable-functions/functions';
import { SeverityPill } from 'src/components/severity-pill';
import {
  AtlasLlmBadge,
  AtlasProposalPagination,
  AtlasReviewStatusBadge,
  DashboardPageShell,
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  atlasExecutiveChipTabSx,
  atlasExecutiveTabsSx,
  atlasProposalActionButtonSx,
  atlasContactsCaptionSx,
  atlasContactsTableCellSx,
  dashboardElevatedCardSx,
  dashboardSectionTitleSx,
} from '../atlas-proposals-ui';
import {
  atlasContactsGridFillSx,
  atlasContactsPageGridStackSx,
  getAtlasContactsGridSx,
  getAtlasContactsOutlinePillSx,
  mergeExecutiveDataGridSlotProps,
  mergeExecutiveDataGridClasses,
} from '../contacts/atlas-contacts-theme';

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

function TypeBadge({ label }: { label: CategoryType }) {
  const theme = useTheme();
  const accent = label === 'Built-in' ? theme.palette.primary.main : theme.palette.info.main;

  return <SeverityPill sx={getAtlasContactsOutlinePillSx(theme, accent)}>{label}</SeverityPill>;
}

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

function CategoryProposalMetaLine({ proposal }: { proposal: CategoryProposal }) {
  return (
    <Stack alignItems='center' direction='row' flexWrap='wrap' spacing={0.75} useFlexGap>
      <Stack alignItems='center' direction='row' spacing={0.5}>
        <Box sx={{ bgcolor: 'success.main', borderRadius: '50%', flexShrink: 0, height: 6, width: 6 }} />
        <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', fontWeight: 600 }}>
          {proposal.confidence}%
        </Typography>
      </Stack>
      <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary' }}>·</Typography>
      <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary' }}>{proposal.seenCount}x seen</Typography>
      <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary' }}>·</Typography>
      <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary' }}>domain: {proposal.domain}</Typography>
      <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary' }}>·</Typography>
      <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary' }}>via {proposal.sourceEmail}</Typography>
      <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', display: { xs: 'none', md: 'inline' } }}>·</Typography>
      <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', display: { xs: 'none', md: 'inline' } }}>
        {formatProposalDateRange(proposal.dateFrom, proposal.dateTo)}
      </Typography>
    </Stack>
  );
}

function buildSeedCategories(): ContactCategory[] {
  return CATEGORIES.map((category, idx) => ({ ...category, id: idx + 1 }));
}

export default function Page() {
  const theme = useTheme();
  const executiveColors = getExecutiveDashboardColors(theme);
  const isMounted = useMounted();
  const isMdDown = useMediaQuery(theme.breakpoints.down('md'));
  const { setComponent, showSnackbar } = useUI<UiContextType>();
  const gridSx = useMemo(
    () =>
      getAtlasContactsGridSx(theme, {
        minWidth: isMdDown ? CATEGORIES_TABLE_COMPACT_MIN_WIDTH : CATEGORIES_TABLE_MIN_WIDTH,
      }),
    [isMdDown, theme]
  );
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
            DIH Atlas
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
            Categories
          </Typography>
          <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', lineHeight: 1.5, maxWidth: 640, mt: 0.35 }}>
            Manage the contact taxonomy. Editing a description also changes how the LLM categorises future contacts.
          </Typography>
        </Stack>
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
    <>
      <DashboardPageShell search={false}>
        <Stack spacing={1.5} sx={atlasContactsPageGridStackSx}>
          <Tabs aria-label='category tabs' onChange={handleTabChange} sx={{ ...atlasExecutiveTabsSx, flexShrink: 0 }} value={activeTab}>
            <Tab label='Categories' value='categories' />
            <Tab label='Proposals' value='proposals' />
          </Tabs>

          {activeTab === 'proposals' ? (
            <Stack direction='row' flexShrink={0} flexWrap='wrap' spacing={1} useFlexGap>
              {proposalSubTabItems.map(item => (
                <Chip
                  key={item.value}
                  clickable
                  label={item.label}
                  onClick={() => handleProposalSubTabChange(item.value)}
                  sx={atlasExecutiveChipTabSx(proposalSubTab === item.value)}
                  variant='outlined'
                />
              ))}
            </Stack>
          ) : null}

          {activeTab === 'categories' ? (
            <Card sx={{ ...dashboardElevatedCardSx, ...atlasContactsGridFillSx, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <Box sx={atlasContactsGridFillSx}>
                <StyledDataGrid
                  columnHeaderHeight={36}
                  columns={columns}
                  columnVisibilityModel={columnVisibilityModel}
                  density={density}
                  disableAggregation
                  disableRowGrouping
                  disableRowSelectionOnClick
                  getRowClassName={() => 'super-app-theme--active'}
                  initialState={{
                    pagination: {
                      paginationModel: {
                        pageSize: 25,
                      },
                    },
                  }}
                  onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                  pageSizeOptions={[25, 50, 100]}
                  pagination
                  rows={filteredRows}
                  rowHeight={44}
                  classes={mergeExecutiveDataGridClasses()}
                  slotProps={mergeExecutiveDataGridSlotProps({
                    panel: {
                      anchorEl: columnsButtonEl,
                      placement: 'bottom-end',
                    },
                    toolbar: {
                      compactTypography: true,
                      enableRealTimeFiltering: true,
                      loadingState: false,
                      onSearchSubmit: setSearchQuery,
                      searchPlaceholder: 'Search categories...',
                      searchValue: searchQuery,
                      setColumnsButtonEl,
                      setFilterActive,
                      showCreateButton: false,
                      showCustomFilterButton: false,
                      showEllipsisButton: false,
                      showEllipsisMenuButton: false,
                      showExportButton: true,
                      showFilterButton: false,
                      showSearchBar: true,
                    } as CustomToolbarProps,
                  })}
                  slots={{
                    noResultsOverlay: CustomNoResultOverlay,
                    noRowsOverlay: CustomNoRowsOverlay,
                    toolbar: CustomToolbar,
                  }}
                  sx={gridSx}
                />
              </Box>
            </Card>
          ) : (
            <Box sx={{ display: 'flex', flex: 1, flexDirection: 'column', minHeight: 0, overflow: 'auto', width: '100%' }}>
              <Stack spacing={1.25} sx={{ flex: 1, minHeight: 0 }}>
                {paginatedProposals.length === 0 ? (
                  <Card sx={{ ...dashboardElevatedCardSx, p: 3 }}>
                    <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', textAlign: 'center' }}>
                      No {proposalSubTab} category proposals.
                    </Typography>
                  </Card>
                ) : (
                  paginatedProposals.map(proposal => (
                    <Card
                      key={proposal.id}
                      sx={{
                        ...dashboardElevatedCardSx,
                        borderLeft: '4px solid',
                        borderLeftColor: 'primary.main',
                        overflow: 'hidden',
                      }}
                    >
                      <Stack spacing={1} sx={{ px: 1.75, py: 1.5 }}>
                        <Stack alignItems='flex-start' direction='row' justifyContent='space-between' spacing={1}>
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography noWrap sx={{ ...atlasContactsTableCellSx, color: 'text.primary', fontWeight: 700, lineHeight: 1.3 }}>
                              {proposal.displayName}
                            </Typography>
                            <Typography
                              sx={{
                                ...atlasContactsCaptionSx,
                                color: 'text.secondary',
                                display: 'block',
                                fontFamily: 'monospace',
                                mt: 0.25,
                              }}
                            >
                              {proposal.systemName}
                            </Typography>
                          </Box>

                          <Stack alignItems='center' direction='row' spacing={0.75} sx={{ flexShrink: 0 }}>
                            <AtlasLlmBadge />
                            <AtlasReviewStatusBadge status={proposal.status} />
                          </Stack>
                        </Stack>

                        <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', lineHeight: 1.5 }}>
                          {proposal.description}
                        </Typography>

                        <CategoryProposalMetaLine proposal={proposal} />

                        <Stack
                          alignItems={{ xs: 'flex-start', sm: 'center' }}
                          direction={{ xs: 'column', sm: 'row' }}
                          justifyContent='space-between'
                          spacing={1}
                        >
                          <Typography noWrap sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', lineHeight: 1.4 }}>
                            {proposal.subject}
                          </Typography>

                          {proposal.status === 'pending' ? (
                            <Stack alignItems='center' direction='row' flexWrap='wrap' spacing={0.75} sx={{ flexShrink: 0 }} useFlexGap>
                              <Button
                                color='inherit'
                                onClick={() => handleRejectProposal(proposal.id)}
                                size='small'
                                sx={{ ...atlasProposalActionButtonSx, color: 'text.secondary', minWidth: 'auto', px: 1 }}
                                variant='text'
                              >
                                Reject
                              </Button>
                              <Button
                                color='inherit'
                                onClick={() => handleMapToExisting(proposal.id)}
                                size='small'
                                sx={{ ...atlasProposalActionButtonSx, color: 'primary.main', minWidth: 'auto', px: 1 }}
                                variant='text'
                              >
                                Map to existing
                              </Button>
                              <Button onClick={() => handleConfirmProposal(proposal.id)} size='small' sx={atlasProposalActionButtonSx} variant='contained'>
                                Confirm as new category
                              </Button>
                            </Stack>
                          ) : null}
                        </Stack>
                      </Stack>
                    </Card>
                  ))
                )}
              </Stack>

              <AtlasProposalPagination
                onPageChange={setProposalPage}
                page={proposalPage}
                rangeEnd={proposalRangeEnd}
                rangeStart={proposalRangeStart}
                totalItems={filteredProposals.length}
                totalPages={proposalTotalPages}
              />
            </Box>
          )}
        </Stack>
      </DashboardPageShell>

      <CustomDrawer
        compactTypography
        content={
          editingCategory ? (
            <Scrollbar sx={{ maxHeight: 'calc(100dvh - 116px)' }}>
              <Stack spacing={1.5} sx={{ px: 2, py: 2 }}>
                <Box>
                  <Typography sx={executiveDrawerSectionLabelSx}>Category</Typography>
                  <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', display: 'block', mb: 1 }}>
                    Read-only taxonomy entry being edited
                  </Typography>
                  <Box sx={getExecutiveDrawerPanelSx(executiveColors)}>
                    <Typography sx={executiveDrawerValueSx}>{editingCategory.displayName}</Typography>
                  </Box>
                </Box>

                <Box>
                  <Typography sx={executiveDrawerSectionLabelSx}>Details</Typography>
                  <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', display: 'block', mb: 1 }}>
                    Update how this category appears and guides the LLM categorizer
                  </Typography>
                  <Box sx={getExecutiveDrawerPanelSx(executiveColors)}>
                    <Stack spacing={1.5}>
                      <Box>
                        <TextField
                          fullWidth
                          inputProps={{ maxLength: MAX_DISPLAY_NAME_LENGTH }}
                          label='Display name'
                          onChange={event => setFormDisplayName(event.target.value.slice(0, MAX_DISPLAY_NAME_LENGTH))}
                          required
                          sx={executiveDrawerTextFieldSx}
                          value={formDisplayName}
                        />
                        <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', display: 'block', mt: 0.75, textAlign: 'right' }}>
                          {formDisplayName.length}/{MAX_DISPLAY_NAME_LENGTH}
                        </Typography>
                      </Box>

                      <Box>
                        <TextField
                          fullWidth
                          inputProps={{ maxLength: MAX_DESCRIPTION_LENGTH }}
                          label='Description'
                          minRows={4}
                          multiline
                          onChange={event => setFormDescription(event.target.value.slice(0, MAX_DESCRIPTION_LENGTH))}
                          required
                          sx={executiveDrawerTextFieldSx}
                          value={formDescription}
                        />
                        <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', display: 'block', mt: 0.75, textAlign: 'right' }}>
                          {formDescription.length}/{MAX_DESCRIPTION_LENGTH}
                        </Typography>
                      </Box>
                    </Stack>
                  </Box>
                </Box>
              </Stack>
            </Scrollbar>
          ) : null
        }
        contentPadding={0}
        drawerWidth={1000}
        headerContent={
          <Stack spacing={0.25} sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                ...dashboardSidebarSectionTitleSx,
                color: 'text.secondary',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              Categories
            </Typography>
            <Typography noWrap sx={{ ...atlasContactsCaptionSx, color: 'primary.main', fontWeight: 700, lineHeight: 1.35 }}>
              {editingCategory?.displayName ?? 'Edit Category'}
            </Typography>
          </Stack>
        }
        hideHeader
        isOpen={editDrawerOpen}
        onClose={handleCloseEditDrawer}
        actionButton={
          <Stack direction='row' spacing={0.75} useFlexGap>
            <Button
              onClick={handleCloseEditDrawer}
              size='small'
              sx={{
                ...executiveDrawerActionButtonSx,
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
                color: 'text.secondary',
                '&:hover': { bgcolor: 'background.paper', borderColor: 'primary.main', color: 'primary.main', boxShadow: 'none' },
              }}
              variant='outlined'
            >
              Cancel
            </Button>
            <Button
              color='primary'
              disabled={isSaveDisabled}
              onClick={handleSaveCategory}
              size='small'
              sx={{
                ...executiveDrawerActionButtonSx,
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                '&:hover': { bgcolor: 'primary.dark', boxShadow: 'none' },
              }}
              variant='contained'
            >
              Save
            </Button>
          </Stack>
        }
      />
    </>
  );
}
