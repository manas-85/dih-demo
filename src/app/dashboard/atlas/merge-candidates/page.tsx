'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Box, Button, Card, Snackbar, Stack, Tab, Tabs, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faChevronLeft, faChevronRight } from '@fortawesome/pro-light-svg-icons';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import BannerComponent from 'src/components/bannercomponent/banner-component';

type MergeStatus = 'pending' | 'merged' | 'dismissed';

type MergeContact = {
  name: string;
  email: string;
  domain: string;
};

type MergeCandidate = {
  id: number;
  foundDate: Date;
  similarity: number;
  status: MergeStatus;
  contactA: MergeContact;
  contactB: MergeContact;
};

type TabValue = MergeStatus;

const PAGE_SIZE = 20;

const BASE_PAIRS: Omit<MergeCandidate, 'id' | 'status'>[] = [
  {
    foundDate: new Date('2026-06-04'),
    similarity: 1,
    contactA: { name: 'Hisham Kassim', email: 'hak@kassimlegal.com', domain: 'kassimlegal.com' },
    contactB: { name: 'Hisham Kassim', email: 'hkassim@kassimlegal.com', domain: 'kassimlegal.com' },
  },
  {
    foundDate: new Date('2026-05-29'),
    similarity: 0.86,
    contactA: { name: 'DIH-PMO', email: 'dpmo@digitalinfra.com', domain: 'digitalinfra.com' },
    contactB: { name: 'DIH-IMO', email: 'dpmo@digitalinfra.com', domain: 'digitalinfra.com' },
  },
  {
    foundDate: new Date('2026-05-22'),
    similarity: 0.92,
    contactA: { name: 'Dan Ryan', email: 'dan.ryan@digitalinfra.com', domain: 'digitalinfra.com' },
    contactB: { name: 'Dan Ryan', email: 'dryan@digitalinfra.com', domain: 'digitalinfra.com' },
  },
  {
    foundDate: new Date('2026-05-18'),
    similarity: 0.78,
    contactA: { name: 'Philippe Berard', email: 'pberard@pwrhouseco.com', domain: 'pwrhouseco.com' },
    contactB: { name: 'Philippe Berard', email: 'philippe.berard@pwrhouseco.com', domain: 'pwrhouseco.com' },
  },
  {
    foundDate: new Date('2026-05-12'),
    similarity: 0.74,
    contactA: { name: 'Ghalia Homsi', email: 'ghalia@digitalinfra.com', domain: 'digitalinfra.com' },
    contactB: { name: 'G. Homsi', email: 'ghomsi@digitalinfra.com', domain: 'digitalinfra.com' },
  },
];

function formatFoundDate(date: Date) {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

function buildSeedCandidates(): MergeCandidate[] {
  const pending = Array.from({ length: 97 }, (_, idx) => {
    const base = BASE_PAIRS[idx % BASE_PAIRS.length];
    return {
      ...base,
      id: idx + 1,
      status: 'pending' as const,
      foundDate: new Date(base.foundDate.getTime() - idx * 24 * 60 * 60 * 1000),
      similarity: Math.max(0.2, base.similarity - (idx % 5) * 0.04),
    };
  });

  const merged: MergeCandidate = {
    id: 1000,
    foundDate: new Date('2026-04-10'),
    similarity: 0.95,
    status: 'merged',
    contactA: { name: 'Aya Khirfan', email: 'aya.khirfan@digitalinfra.com', domain: 'digitalinfra.com' },
    contactB: { name: 'Aya Khirfan', email: 'akhirfan@digitalinfra.com', domain: 'digitalinfra.com' },
  };

  return [...pending, merged];
}

function StatusBadge({ status }: { status: MergeStatus }) {
  const theme = useTheme();

  const styles = {
    pending: {
      color: theme.palette.warning.dark,
      borderColor: theme.palette.warning.main,
      bgcolor: alpha(theme.palette.warning.main, 0.08),
    },
    merged: {
      color: theme.palette.success.dark,
      borderColor: theme.palette.success.main,
      bgcolor: alpha(theme.palette.success.main, 0.08),
    },
    dismissed: {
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

function ContactPanel({ label, contact }: { label: 'A' | 'B'; contact: MergeContact }) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        flex: 1,
        minWidth: 0,
        display: 'flex',
        alignItems: 'flex-start',
        gap: 1,
        borderRadius: 1,
        px: 1.25,
        py: 1,
        bgcolor: theme.palette.mode === 'dark' ? alpha(theme.palette.common.white, 0.04) : '#F8F9FB',
      }}
    >
      <Box
        sx={{
          width: 20,
          height: 20,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 0.75,
          bgcolor: alpha(theme.palette.primary.main, 0.1),
          color: 'primary.main',
          fontSize: '11px',
          fontWeight: 700,
          lineHeight: 1,
        }}
      >
        {label}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant='body2' sx={{ fontWeight: 600, fontSize: '0.8125rem', lineHeight: 1.3 }} noWrap>
          {contact.name}
        </Typography>
        <Typography variant='caption' color='text.secondary' sx={{ display: 'block', lineHeight: 1.3 }} noWrap>
          {contact.email} · {contact.domain}
        </Typography>
      </Box>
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
  const [candidates, setCandidates] = useState<MergeCandidate[]>(() => buildSeedCandidates());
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
              <Typography variant='h2'>Merge candidates</Typography>
            </Stack>
          }
          showProjectInfo={false}
          subTitle='Duplicate contact pairs suggested for merge.'
        />
      );
    }
  }, [isMounted, setComponent]);

  const counts = useMemo(
    () => ({
      pending: candidates.filter(candidate => candidate.status === 'pending').length,
      merged: candidates.filter(candidate => candidate.status === 'merged').length,
      dismissed: candidates.filter(candidate => candidate.status === 'dismissed').length,
    }),
    [candidates]
  );

  const filteredCandidates = useMemo(() => candidates.filter(candidate => candidate.status === activeTab), [activeTab, candidates]);

  const totalPages = Math.max(1, Math.ceil(filteredCandidates.length / PAGE_SIZE));

  useEffect(() => {
    if (page > totalPages - 1) {
      setPage(Math.max(0, totalPages - 1));
    }
  }, [page, totalPages]);

  const paginatedCandidates = useMemo(() => {
    const start = page * PAGE_SIZE;
    return filteredCandidates.slice(start, start + PAGE_SIZE);
  }, [filteredCandidates, page]);

  const rangeStart = filteredCandidates.length === 0 ? 0 : page * PAGE_SIZE + 1;
  const rangeEnd = Math.min((page + 1) * PAGE_SIZE, filteredCandidates.length);

  const handleTabChange = (_event: React.SyntheticEvent, value: TabValue) => {
    setActiveTab(value);
    setPage(0);
  };

  const updateCandidateStatus = useCallback((id: number, status: MergeStatus, message: string) => {
    setCandidates(prev => prev.map(candidate => (candidate.id === id ? { ...candidate, status } : candidate)));
    setSnackbar({ open: true, message });
  }, []);

  const handleDismiss = useCallback((id: number) => updateCandidateStatus(id, 'dismissed', 'Merge candidate dismissed.'), [updateCandidateStatus]);

  const handleMerge = useCallback(
    (id: number, direction: 'a-into-b' | 'b-into-a') => {
      const message = direction === 'b-into-a' ? 'Merged B into A successfully.' : 'Merged A into B successfully.';
      updateCandidateStatus(id, 'merged', message);
    },
    [updateCandidateStatus]
  );

  return (
    <Stack spacing={0} sx={{ px: { xs: 1.5, md: 2.5 }, py: 2 }}>
      {/* <Box
        sx={{
          borderBottom: '1px solid',
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          mt: -2,
          mx: { xs: -1.5, md: -2.5 },
        }}
      /> */}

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
          aria-label='merge candidate tabs'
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
          <Tab value='merged' label={`Merged (${counts.merged})`} />
          <Tab value='dismissed' label={`Dismissed (${counts.dismissed})`} />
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
              title='Merge candidates'
              bannerText={`${counts.pending.toLocaleString()} pending pairs`}
              bannerBorderColor='info.main'
              onBannerStateChange={handleBannerStateChange}
            />
          </Box>
        )}

        <Stack spacing={1.25} sx={{ flex: 1, minHeight: 0, pb: 1 }}>
          {paginatedCandidates.length === 0 ? (
            <Card sx={{ borderRadius: 1.5, p: 3, border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
              <Typography variant='body2' color='text.secondary' textAlign='center'>
                No {activeTab} merge candidates.
              </Typography>
            </Card>
          ) : (
            paginatedCandidates.map(candidate => (
              <Card
                key={candidate.id}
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
                <Stack spacing={1.25} sx={{ px: 1.5, py: 1.25 }}>
                  <Stack direction='row' alignItems='center' justifyContent='space-between' spacing={1}>
                    <Typography variant='caption' color='text.secondary' sx={{ lineHeight: 1.2 }}>
                      Found {formatFoundDate(candidate.foundDate)} · similarity {candidate.similarity.toFixed(2)}
                    </Typography>
                    <StatusBadge status={candidate.status} />
                  </Stack>

                  <Stack
                    direction={{ xs: 'column', lg: 'row' }}
                    alignItems={{ xs: 'stretch', lg: 'center' }}
                    spacing={1}
                  >
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                      <ContactPanel label='A' contact={candidate.contactA} />
                      <ContactPanel label='B' contact={candidate.contactB} />
                    </Stack>

                    {candidate.status === 'pending' && (
                      <Stack
                        direction='row'
                        justifyContent={{ xs: 'flex-end', lg: 'flex-end' }}
                        alignItems='center'
                        spacing={0.75}
                        flexWrap='wrap'
                        useFlexGap
                        sx={{ flexShrink: 0, pt: { xs: 0.25, lg: 0 } }}
                      >
                        <Button
                          size='small'
                          variant='outlined'
                          color='inherit'
                          onClick={() => handleDismiss(candidate.id)}
                          sx={{ ...actionButtonSx, borderColor: 'divider', color: 'text.secondary' }}
                        >
                          Dismiss
                        </Button>
                        <Button
                          size='small'
                          variant='contained'
                          onClick={() => handleMerge(candidate.id, 'b-into-a')}
                          endIcon={<FontAwesomeIcon icon={faArrowRight} style={{ fontSize: 10 }} />}
                          sx={actionButtonSx}
                        >
                          B → A
                        </Button>
                        <Button
                          size='small'
                          variant='contained'
                          onClick={() => handleMerge(candidate.id, 'a-into-b')}
                          endIcon={<FontAwesomeIcon icon={faArrowRight} style={{ fontSize: 10 }} />}
                          sx={actionButtonSx}
                        >
                          A → B
                        </Button>
                      </Stack>
                    )}
                  </Stack>
                </Stack>
              </Card>
            ))
          )}
        </Stack>

        {filteredCandidates.length > 0 && (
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
              {rangeStart}–{rangeEnd} of {filteredCandidates.length.toLocaleString()}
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
