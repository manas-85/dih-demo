'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Button, Card, CardContent, IconButton, Stack, Tab, Tabs, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faChevronLeft, faChevronRight, faXmark } from '@fortawesome/pro-light-svg-icons';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import {
  DashboardPageShell,
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  dashboardElevatedCardSx,
  dashboardSectionTitleSx,
} from 'src/components/dashboard/page-layout';
import { getExecutiveDashboardColors } from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { SeverityPill } from 'src/components/severity-pill';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import {
  atlasContactsCaptionSx,
  atlasContactsTableCellSx,
  getAtlasContactsOutlinePillSx,
} from '../contacts/atlas-contacts-theme';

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

const captionSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
  lineHeight: 1.4,
} as const;

const actionButtonSx = {
  borderRadius: '6px',
  boxShadow: 'none',
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.button,
  fontWeight: 600,
  lineHeight: 1.25,
  minHeight: 32,
  px: 1.25,
  py: 0.5,
  textTransform: 'none',
  whiteSpace: 'nowrap',
} as const;

const paginationButtonSx = {
  ...captionSx,
  borderRadius: 0,
  boxShadow: 'none',
  color: 'text.secondary',
  fontWeight: 600,
  minHeight: 32,
  minWidth: { xs: 36, sm: 96 },
  px: { xs: 1, sm: 1.5 },
  py: 0.5,
  textTransform: 'none',
  '&:hover': {
    bgcolor: 'action.hover',
  },
  '&.Mui-disabled': {
    opacity: 0.38,
  },
} as const;

const mergeTabsSx = {
  borderBottom: '1px solid',
  borderColor: 'divider',
  minHeight: 40,
  '& .MuiTab-root': {
    ...captionSx,
    fontWeight: 600,
    letterSpacing: '0.02em',
    minHeight: 40,
    px: 1.5,
    textTransform: 'none',
  },
} as const;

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

  const accent =
    status === 'pending'
      ? theme.palette.warning.dark
      : status === 'merged'
        ? theme.palette.success.dark
        : theme.palette.text.secondary;

  return (
    <SeverityPill sx={getAtlasContactsOutlinePillSx(theme, accent)}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </SeverityPill>
  );
}

function ContactPanel({ label, contact }: { label: 'A' | 'B'; contact: MergeContact }) {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);

  return (
    <Box
      sx={{
        alignItems: 'flex-start',
        bgcolor: colors.subtlePanel,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '8px',
        display: 'flex',
        flex: 1,
        gap: 1,
        minWidth: 0,
        px: 1.25,
        py: 1,
      }}
    >
      <Box
        sx={{
          alignItems: 'center',
          bgcolor: alpha(theme.palette.primary.main, 0.1),
          borderRadius: '6px',
          color: 'primary.main',
          display: 'flex',
          flexShrink: 0,
          fontFamily: DIH_FONT_FAMILY,
          fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
          fontWeight: 700,
          height: 20,
          justifyContent: 'center',
          lineHeight: 1,
          width: 20,
        }}
      >
        {label}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography noWrap sx={{ ...atlasContactsTableCellSx, color: 'text.primary', fontWeight: 600, lineHeight: 1.3 }}>
          {contact.name}
        </Typography>
        <Typography noWrap sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', display: 'block', lineHeight: 1.3 }}>
          {contact.email} · {contact.domain}
        </Typography>
      </Box>
    </Box>
  );
}

export default function Page() {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);
  const isMounted = useMounted();
  const { setComponent, showSnackbar } = useUI<UiContextType>();
  const [candidates, setCandidates] = useState<MergeCandidate[]>(() => buildSeedCandidates());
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
            Merge Candidates
          </Typography>
          <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', lineHeight: 1.5, maxWidth: 640, mt: 0.35 }}>
            Duplicate contact pairs suggested for merge.
          </Typography>
        </Stack>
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

  const updateCandidateStatus = useCallback(
    (id: number, status: MergeStatus, message: string) => {
      setCandidates(prev => prev.map(candidate => (candidate.id === id ? { ...candidate, status } : candidate)));
      showSnackbar('success', message);
    },
    [showSnackbar]
  );

  const handleDismiss = useCallback((id: number) => updateCandidateStatus(id, 'dismissed', 'Merge candidate dismissed.'), [updateCandidateStatus]);

  const handleMerge = useCallback(
    (id: number, direction: 'a-into-b' | 'b-into-a') => {
      const message = direction === 'b-into-a' ? 'Merged B into A successfully.' : 'Merged A into B successfully.';
      updateCandidateStatus(id, 'merged', message);
    },
    [updateCandidateStatus]
  );

  return (
    <DashboardPageShell search={false}>
      <Stack spacing={1.5}>
        <Tabs aria-label='merge candidate tabs' onChange={handleTabChange} sx={mergeTabsSx} value={activeTab}>
          <Tab label={`Pending (${counts.pending})`} value='pending' />
          <Tab label={`Merged (${counts.merged})`} value='merged' />
          <Tab label={`Dismissed (${counts.dismissed})`} value='dismissed' />
        </Tabs>

        {activeTab === 'pending' && isBannerClosed === false ? (
          <Card sx={{ ...dashboardElevatedCardSx, borderLeft: '4px solid', borderLeftColor: 'info.main', flexShrink: 0 }}>
            <CardContent
              sx={{
                alignItems: 'center',
                display: 'flex',
                justifyContent: 'space-between',
                gap: 1,
                px: 1.75,
                py: 1.25,
                '&:last-child': { pb: 1.25 },
              }}
            >
              <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary' }}>
                <Box component='span' sx={{ color: 'primary.main', fontWeight: 700 }}>
                  Merge candidates:
                </Box>{' '}
                {counts.pending.toLocaleString()} pending pairs
              </Typography>
              <IconButton aria-label='Dismiss banner' onClick={handleCloseBanner} size='small' sx={{ color: 'text.secondary', flexShrink: 0 }}>
                <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
              </IconButton>
            </CardContent>
          </Card>
        ) : null}

        <Stack spacing={1.25} sx={{ flex: 1, minHeight: 0 }}>
          {paginatedCandidates.length === 0 ? (
            <Card sx={{ ...dashboardElevatedCardSx, p: 3 }}>
              <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', textAlign: 'center' }}>
                No {activeTab} merge candidates.
              </Typography>
            </Card>
          ) : (
            paginatedCandidates.map(candidate => (
              <Card
                key={candidate.id}
                sx={{
                  ...dashboardElevatedCardSx,
                  borderLeft: '4px solid',
                  borderLeftColor: 'primary.main',
                  overflow: 'hidden',
                }}
              >
                <Stack spacing={1.25} sx={{ px: 1.75, py: 1.5 }}>
                  <Stack alignItems='center' direction='row' justifyContent='space-between' spacing={1}>
                    <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', lineHeight: 1.2 }}>
                      Found {formatFoundDate(candidate.foundDate)} · similarity {candidate.similarity.toFixed(2)}
                    </Typography>
                    <StatusBadge status={candidate.status} />
                  </Stack>

                  <Stack
                    alignItems={{ xs: 'stretch', lg: 'center' }}
                    direction={{ xs: 'column', lg: 'row' }}
                    spacing={1}
                  >
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                      <ContactPanel contact={candidate.contactA} label='A' />
                      <ContactPanel contact={candidate.contactB} label='B' />
                    </Stack>

                    {candidate.status === 'pending' ? (
                      <Stack
                        alignItems='center'
                        direction='row'
                        flexWrap='wrap'
                        justifyContent={{ xs: 'flex-end', lg: 'flex-end' }}
                        spacing={0.75}
                        sx={{ flexShrink: 0, pt: { xs: 0.25, lg: 0 } }}
                        useFlexGap
                      >
                        <Button
                          color='inherit'
                          onClick={() => handleDismiss(candidate.id)}
                          size='small'
                          sx={{ ...actionButtonSx, border: '1px solid', borderColor: 'divider', color: 'text.secondary' }}
                          variant='outlined'
                        >
                          Dismiss
                        </Button>
                        <Button
                          endIcon={<FontAwesomeIcon icon={faArrowRight} style={{ fontSize: 10 }} />}
                          onClick={() => handleMerge(candidate.id, 'b-into-a')}
                          size='small'
                          sx={actionButtonSx}
                          variant='contained'
                        >
                          B → A
                        </Button>
                        <Button
                          endIcon={<FontAwesomeIcon icon={faArrowRight} style={{ fontSize: 10 }} />}
                          onClick={() => handleMerge(candidate.id, 'a-into-b')}
                          size='small'
                          sx={actionButtonSx}
                          variant='contained'
                        >
                          A → B
                        </Button>
                      </Stack>
                    ) : null}
                  </Stack>
                </Stack>
              </Card>
            ))
          )}
        </Stack>

        {filteredCandidates.length > 0 ? (
          <Box
            sx={{
              alignItems: 'center',
              borderTop: '1px solid',
              borderColor: 'divider',
              display: 'flex',
              flexWrap: 'wrap',
              gap: 2,
              justifyContent: 'space-between',
              pt: 1.25,
            }}
          >
            <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', fontWeight: 500 }}>
              {rangeStart}–{rangeEnd} of {filteredCandidates.length.toLocaleString()}
            </Typography>

            <Stack
              alignItems='center'
              direction='row'
              sx={{
                bgcolor: colors.card,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '8px',
                overflow: 'hidden',
              }}
            >
              <Button
                color='inherit'
                disabled={page === 0}
                onClick={() => setPage(prev => prev - 1)}
                size='small'
                startIcon={<FontAwesomeIcon icon={faChevronLeft} style={{ fontSize: 11 }} />}
                sx={{
                  ...paginationButtonSx,
                  borderRight: '1px solid',
                  borderColor: 'divider',
                  '& .MuiButton-startIcon': { mr: { xs: 0, sm: 0.75 }, ml: { xs: 0, sm: -0.25 } },
                }}
                variant='text'
              >
                <Box component='span' sx={{ display: { xs: 'none', sm: 'inline' } }}>
                  Previous
                </Box>
              </Button>

              <Typography
                sx={{
                  ...captionSx,
                  bgcolor: colors.subtlePanel,
                  borderRight: '1px solid',
                  borderColor: 'divider',
                  color: 'text.secondary',
                  fontWeight: 600,
                  px: { xs: 1.5, sm: 2 },
                  py: 0.875,
                  whiteSpace: 'nowrap',
                }}
              >
                Page {page + 1} of {totalPages}
              </Typography>

              <Button
                color='inherit'
                disabled={page >= totalPages - 1}
                endIcon={<FontAwesomeIcon icon={faChevronRight} style={{ fontSize: 11 }} />}
                onClick={() => setPage(prev => prev + 1)}
                size='small'
                sx={{
                  ...paginationButtonSx,
                  '& .MuiButton-endIcon': { ml: { xs: 0, sm: 0.75 }, mr: { xs: 0, sm: -0.25 } },
                }}
                variant='text'
              >
                <Box component='span' sx={{ display: { xs: 'none', sm: 'inline' } }}>
                  Next
                </Box>
              </Button>
            </Stack>
          </Box>
        ) : null}
      </Stack>
    </DashboardPageShell>
  );
}
