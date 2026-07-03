'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Button, Card, Stack, Tab, Tabs, Typography } from '@mui/material';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import {
  AtlasInfoBanner,
  AtlasLlmBadge,
  AtlasProposalPagination,
  AtlasReviewStatusBadge,
  DashboardPageShell,
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  atlasContactsCaptionSx,
  atlasContactsTableCellSx,
  atlasExecutiveTabsSx,
  atlasProposalActionButtonSx,
  dashboardElevatedCardSx,
  dashboardSectionTitleSx,
} from '../atlas-proposals-ui';

type ProposalStatus = 'pending' | 'confirmed' | 'rejected';

type ProjectProposal = {
  id: number;
  name: string;
  confidence: number;
  seenCount: number;
  sourcePerson: string;
  dateFrom: Date;
  dateTo: Date;
  subject: string;
  status: ProposalStatus;
};

type TabValue = ProposalStatus;

const PAGE_SIZE = 20;

const BASE_PROPOSALS: Omit<ProjectProposal, 'id' | 'status'>[] = [
  {
    name: 'Project Terra',
    confidence: 96,
    seenCount: 249,
    sourcePerson: 'Caitlin Garzoli',
    dateFrom: new Date('2026-05-25'),
    dateTo: new Date('2026-05-29'),
    subject: 'Project Terra - Unison',
  },
  {
    name: 'HayatCom',
    confidence: 97,
    seenCount: 54,
    sourcePerson: 'Jamie Ciciro',
    dateFrom: new Date('2026-05-25'),
    dateTo: new Date('2026-05-29'),
    subject: 'RE: HayatCom',
  },
  {
    name: 'Project Moon',
    confidence: 95,
    seenCount: 52,
    sourcePerson: 'Mina Srećković',
    dateFrom: new Date('2026-05-25'),
    dateTo: new Date('2026-05-29'),
    subject: 'RE: Project Moon - Few Questions',
  },
  {
    name: 'Bravo',
    confidence: 87,
    seenCount: 96,
    sourcePerson: 'Tamir Meiri',
    dateFrom: new Date('2026-05-25'),
    dateTo: new Date('2026-05-29'),
    subject: 'Bravo - Follow Up',
  },
  {
    name: 'MESEC',
    confidence: 92,
    seenCount: 118,
    sourcePerson: 'Ghalia Homsi',
    dateFrom: new Date('2026-05-25'),
    dateTo: new Date('2026-05-29'),
    subject: 'MESEC - Infrastructure Review',
  },
];

function formatDateRange(from: Date, to: Date) {
  const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };
  return `${from.toLocaleDateString('en-US', options)} – ${to.toLocaleDateString('en-US', options)}`;
}

function buildSeedProposals(): ProjectProposal[] {
  return Array.from({ length: 424 }, (_, idx) => {
    const base = BASE_PROPOSALS[idx % BASE_PROPOSALS.length];
    return {
      ...base,
      id: idx + 1,
      status: 'pending' as const,
      confidence: Math.max(72, base.confidence - (idx % 7) * 2),
      seenCount: base.seenCount + idx * 3,
    };
  });
}

function ProposalMetaLine({ proposal }: { proposal: ProjectProposal }) {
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
      <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary' }}>via {proposal.sourcePerson}</Typography>
      <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', display: { xs: 'none', md: 'inline' } }}>·</Typography>
      <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', display: { xs: 'none', md: 'inline' } }}>
        {formatDateRange(proposal.dateFrom, proposal.dateTo)}
      </Typography>
    </Stack>
  );
}

export default function Page() {
  const isMounted = useMounted();
  const { setComponent, showSnackbar } = useUI<UiContextType>();
  const [proposals, setProposals] = useState<ProjectProposal[]>(() => buildSeedProposals());
  const [activeTab, setActiveTab] = useState<TabValue>('pending');
  const [page, setPage] = useState(0);
  const [isBannerClosed, setIsBannerClosed] = useState<boolean | null>(null);

  useEffect(() => {
    setIsBannerClosed(localStorage.getItem('Banner') === 'true');
  }, []);

  const handleCloseBanner = useCallback(() => {
    setIsBannerClosed(true);
    localStorage.setItem('Banner', 'true');
  }, []);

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
            Project Proposals
          </Typography>
          <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', lineHeight: 1.5, maxWidth: 640, mt: 0.35 }}>
            Names extracted by the LLM awaiting review.
          </Typography>
        </Stack>
      );
    }
  }, [isMounted, setComponent]);

  const counts = useMemo(
    () => ({
      pending: proposals.filter(proposal => proposal.status === 'pending').length,
      confirmed: proposals.filter(proposal => proposal.status === 'confirmed').length,
      rejected: proposals.filter(proposal => proposal.status === 'rejected').length,
    }),
    [proposals]
  );

  const filteredProposals = useMemo(() => proposals.filter(proposal => proposal.status === activeTab), [activeTab, proposals]);

  const totalPages = Math.max(1, Math.ceil(filteredProposals.length / PAGE_SIZE));

  useEffect(() => {
    if (page > totalPages - 1) {
      setPage(Math.max(0, totalPages - 1));
    }
  }, [page, totalPages]);

  const paginatedProposals = useMemo(() => {
    const start = page * PAGE_SIZE;
    return filteredProposals.slice(start, start + PAGE_SIZE);
  }, [filteredProposals, page]);

  const rangeStart = filteredProposals.length === 0 ? 0 : page * PAGE_SIZE + 1;
  const rangeEnd = Math.min((page + 1) * PAGE_SIZE, filteredProposals.length);

  const handleTabChange = (_event: React.SyntheticEvent, value: TabValue) => {
    setActiveTab(value);
    setPage(0);
  };

  const updateProposalStatus = useCallback(
    (id: number, status: ProposalStatus, message: string) => {
      setProposals(prev => prev.map(proposal => (proposal.id === id ? { ...proposal, status } : proposal)));
      showSnackbar('success', message);
    },
    [showSnackbar]
  );

  const handleReject = useCallback((id: number) => updateProposalStatus(id, 'rejected', 'Project proposal rejected.'), [updateProposalStatus]);

  const handleConfirm = useCallback((id: number) => updateProposalStatus(id, 'confirmed', 'Project confirmed successfully.'), [updateProposalStatus]);

  return (
    <DashboardPageShell search={false}>
      <Stack spacing={1.5}>
        <Tabs aria-label='project proposal tabs' onChange={handleTabChange} sx={atlasExecutiveTabsSx} value={activeTab}>
          <Tab label={`Pending (${counts.pending})`} value='pending' />
          <Tab label={`Confirmed (${counts.confirmed})`} value='confirmed' />
          <Tab label={`Rejected (${counts.rejected})`} value='rejected' />
        </Tabs>

        {activeTab === 'pending' && isBannerClosed === false ? (
          <AtlasInfoBanner
            label='Project proposals:'
            onClose={handleCloseBanner}
            text='Names extracted by the LLM awaiting review.'
          />
        ) : null}

        <Stack spacing={1.25} sx={{ flex: 1, minHeight: 0 }}>
          {paginatedProposals.length === 0 ? (
            <Card sx={{ ...dashboardElevatedCardSx, p: 3 }}>
              <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', textAlign: 'center' }}>
                No {activeTab} project proposals.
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
                      <Typography noWrap sx={{ ...atlasContactsTableCellSx, color: 'text.primary', fontWeight: 700, lineHeight: 1.3, mb: 0.5 }}>
                        {proposal.name}
                      </Typography>
                      <ProposalMetaLine proposal={proposal} />
                    </Box>

                    <Stack alignItems='center' direction='row' spacing={0.75} sx={{ flexShrink: 0 }}>
                      <AtlasLlmBadge />
                      <AtlasReviewStatusBadge status={proposal.status} />
                    </Stack>
                  </Stack>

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
                      <Stack alignItems='center' direction='row' spacing={0.75} sx={{ flexShrink: 0 }}>
                        <Button
                          color='inherit'
                          onClick={() => handleReject(proposal.id)}
                          size='small'
                          sx={{ ...atlasProposalActionButtonSx, color: 'text.secondary', minWidth: 'auto', px: 1 }}
                          variant='text'
                        >
                          Reject
                        </Button>
                        <Button onClick={() => handleConfirm(proposal.id)} size='small' sx={atlasProposalActionButtonSx} variant='contained'>
                          Confirm as project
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
          onPageChange={setPage}
          page={page}
          rangeEnd={rangeEnd}
          rangeStart={rangeStart}
          totalItems={filteredProposals.length}
          totalPages={totalPages}
        />
      </Stack>
    </DashboardPageShell>
  );
}
