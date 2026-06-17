'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Box, Button, Card, Snackbar, Stack, Tab, Tabs, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight } from '@fortawesome/pro-light-svg-icons';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import BannerComponent from 'src/components/bannercomponent/banner-component';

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

function StatusBadge({ status }: { status: ProposalStatus }) {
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
  const { setComponent } = useUI<UiContextType>();
  const [proposals, setProposals] = useState<ProjectProposal[]>(() => buildSeedProposals());
  const [activeTab, setActiveTab] = useState<TabValue>('pending');
  const [page, setPage] = useState(0);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string }>({ open: false, message: '' });
  const [isBannerClosed, setIsBannerClosed] = useState<boolean | null>(null);

  useEffect(() => {
    setIsBannerClosed(localStorage.getItem('Banner') === 'true');
  }, []);

  const handleBannerStateChange = (closed: boolean) => {
    setIsBannerClosed(closed);
  };

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <Stack>
              <Typography variant='overline' color='text.secondary'>
                DIH ATLAS Dashboard
              </Typography>
              <Typography variant='h2'>Project proposals</Typography>
            </Stack>
          }
          showProjectInfo={false}
          subTitle='Names extracted by the LLM awaiting review.'
        />
      );
    }
  }, [isMounted, setComponent]);

  const counts = useMemo(
    () => ({
      pending: proposals.filter(proposal => proposal.status === 'pending').length,
      confirmed: proposals.filter(proposal => proposal.status === 'confirmed').length,
      rejected: proposals.filter(proposal => proposal.status === 'rejected').length,
    }),
    [proposals],
  );

  const filteredProposals = useMemo(
    () => proposals.filter(proposal => proposal.status === activeTab),
    [activeTab, proposals],
  );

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

  const updateProposalStatus = useCallback((id: number, status: ProposalStatus, message: string) => {
    setProposals(prev => prev.map(proposal => (proposal.id === id ? { ...proposal, status } : proposal)));
    setSnackbar({ open: true, message });
  }, []);

  const handleReject = useCallback(
    (id: number) => updateProposalStatus(id, 'rejected', 'Project proposal rejected.'),
    [updateProposalStatus],
  );

  const handleConfirm = useCallback(
    (id: number) => updateProposalStatus(id, 'confirmed', 'Project confirmed successfully.'),
    [updateProposalStatus],
  );

  return (
    <Stack spacing={0} sx={{ px: { xs: 1.5, md: 2.5 }, py: 2 }}>
      <Box
        sx={{
          borderBottom: 1,
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          mx: { xs: -1.5, md: -2.5 },
          px: { xs: 1.5, md: 2.5 },
          mt: -2,
        }}
      >
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          aria-label='project proposal tabs'
          variant='scrollable'
          scrollButtons='auto'
          sx={{
            minHeight: 36,
            '& .MuiTab-root': {
              minHeight: 36,
              pt: 0,
              pb: 1,
              px: 0,
              minWidth: 'auto',
              mr: 3,
              textTransform: 'none',
              fontWeight: 500,
              fontSize: '0.875rem',
              color: 'text.secondary',
              '&:hover': {
                color: 'primary.main',
              },
            },
            '& .MuiTab-root.Mui-selected': {
              color: 'info.main',
            },
            '& .MuiTabs-indicator': {
              backgroundColor: 'info.main',
            },
          }}
        >
          <Tab value='pending' label={`Pending (${counts.pending})`} />
          <Tab value='confirmed' label={`Confirmed (${counts.confirmed})`} />
          <Tab value='rejected' label={`Rejected (${counts.rejected})`} />
        </Tabs>
      </Box>

      <Box sx={{ pt: 2 }}>
        {activeTab === 'pending' && isBannerClosed === false && (
          <Box
            sx={{
              flexShrink: 0,
              mb: 2,
              '& .MuiStack-root': {
                marginBottom: '0 !important',
              },
            }}
          >
            <BannerComponent
              isButtonsVisible={false}
              title='Project proposals'
              bannerText='Names extracted by the LLM awaiting review.'
              bannerBorderColor='info.main'
              statValue={counts.pending}
              statLabel='pending proposals'
              onBannerStateChange={handleBannerStateChange}
            />
          </Box>
        )}

        <Stack spacing={1.25} sx={{ flex: 1, minHeight: 0, pb: 1 }}>
          {paginatedProposals.length === 0 ? (
            <Card sx={{ borderRadius: 1.5, p: 3, border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
              <Typography variant='body2' color='text.secondary' textAlign='center'>
                No {activeTab} project proposals.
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
                }}
              >
                <Stack spacing={1} sx={{ px: 1.5, py: 1.25 }}>
                  <Stack direction='row' alignItems='flex-start' justifyContent='space-between' spacing={1}>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography variant='body2' sx={{ fontWeight: 700, fontSize: '0.9375rem', lineHeight: 1.3, mb: 0.5 }} noWrap>
                        {proposal.name}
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
                          via {proposal.sourcePerson}
                        </Typography>
                        <Typography variant='caption' color='text.secondary' sx={{ display: { xs: 'none', md: 'inline' } }}>
                          ·
                        </Typography>
                        <Typography variant='caption' color='text.secondary' sx={{ display: { xs: 'none', md: 'inline' } }}>
                          {formatDateRange(proposal.dateFrom, proposal.dateTo)}
                        </Typography>
                      </Stack>
                    </Box>

                    <Stack direction='row' alignItems='center' spacing={0.75} sx={{ flexShrink: 0 }}>
                      <LlmBadge />
                      <StatusBadge status={proposal.status} />
                    </Stack>
                  </Stack>

                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    alignItems={{ xs: 'flex-start', sm: 'center' }}
                    justifyContent='space-between'
                    spacing={1}
                  >
                    <Typography variant='caption' color='text.secondary' sx={{ lineHeight: 1.4 }} noWrap>
                      {proposal.subject}
                    </Typography>

                    {proposal.status === 'pending' && (
                      <Stack direction='row' alignItems='center' spacing={0.75} sx={{ flexShrink: 0 }}>
                        <Button
                          size='small'
                          variant='text'
                          color='inherit'
                          onClick={() => handleReject(proposal.id)}
                          sx={{ ...actionButtonSx, color: 'text.secondary', minWidth: 'auto', px: 1 }}
                        >
                          Reject
                        </Button>
                        <Button
                          size='small'
                          variant='contained'
                          onClick={() => handleConfirm(proposal.id)}
                          sx={actionButtonSx}
                        >
                          Confirm as project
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
              {rangeStart}–{rangeEnd} of {filteredProposals.length.toLocaleString()}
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
                disabled={page === 0}
                onClick={() => setPage(prev => prev - 1)}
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
                  bgcolor: theme.palette.mode === 'dark' ? alpha(theme.palette.common.white, 0.04) : '#F8F9FB',
                }}
              >
                Page {page + 1} of {totalPages}
              </Typography>

              <Button
                size='small'
                variant='text'
                color='inherit'
                disabled={page >= totalPages - 1}
                onClick={() => setPage(prev => prev + 1)}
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
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={2200}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert onClose={() => setSnackbar(prev => ({ ...prev, open: false }))} severity='success' variant='filled' sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Stack>
  );
}
