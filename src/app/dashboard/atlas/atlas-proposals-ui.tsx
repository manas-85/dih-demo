'use client';

import { Box, Button, Card, CardContent, IconButton, Stack, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight, faXmark } from '@fortawesome/pro-light-svg-icons';

import {
  DashboardPageShell,
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  dashboardElevatedCardSx,
  dashboardSectionTitleSx,
} from 'src/components/dashboard/page-layout';
import { getExecutiveDashboardColors } from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { SeverityPill } from 'src/components/severity-pill';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import { atlasContactsCaptionSx, atlasContactsTableCellSx, getAtlasContactsOutlinePillSx } from './contacts/atlas-contacts-theme';

export { atlasContactsCaptionSx, atlasContactsTableCellSx };

export { DashboardPageShell, EXECUTIVE_DASHBOARD_TYPOGRAPHY, dashboardElevatedCardSx, dashboardSectionTitleSx };

export const atlasProposalCaptionSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
  lineHeight: 1.4,
} as const;

export const atlasProposalActionButtonSx = {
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

export const atlasProposalPaginationButtonSx = {
  ...atlasProposalCaptionSx,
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

export const atlasExecutiveTabsSx = {
  borderBottom: '1px solid',
  borderColor: 'divider',
  minHeight: 40,
  '& .MuiTab-root': {
    ...atlasProposalCaptionSx,
    fontWeight: 600,
    letterSpacing: '0.02em',
    minHeight: 40,
    px: 1.5,
    textTransform: 'none',
  },
} as const;

export const atlasExecutiveChipTabSx = (selected: boolean) =>
  ({
    backgroundColor: selected ? 'primary.main' : 'transparent',
    borderColor: selected ? 'primary.main' : 'divider',
    borderRadius: '999px',
    color: selected ? 'common.white' : 'text.secondary',
    fontFamily: DIH_FONT_FAMILY,
    fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
    fontWeight: selected ? 700 : 600,
    height: 32,
    letterSpacing: '0.04em',
    px: 1.5,
    py: 0.5,
    textTransform: 'uppercase',
    '&:hover': {
      backgroundColor: selected ? 'primary.dark' : 'action.hover',
    },
  }) as const;

type ReviewStatus = 'pending' | 'confirmed' | 'rejected' | 'merged' | 'dismissed';

export function AtlasLlmBadge() {
  const theme = useTheme();

  return (
    <SeverityPill sx={getAtlasContactsOutlinePillSx(theme, theme.palette.text.secondary)}>
      LLM
    </SeverityPill>
  );
}

export function AtlasReviewStatusBadge({ status }: { status: ReviewStatus }) {
  const theme = useTheme();

  const accent =
    status === 'pending'
      ? theme.palette.warning.dark
      : status === 'confirmed' || status === 'merged'
        ? theme.palette.success.dark
        : theme.palette.text.secondary;

  const label =
    status === 'merged'
      ? 'Merged'
      : status === 'dismissed'
        ? 'Dismissed'
        : status.charAt(0).toUpperCase() + status.slice(1);

  return <SeverityPill sx={getAtlasContactsOutlinePillSx(theme, accent)}>{label}</SeverityPill>;
}

export function AtlasInfoBanner({
  accentColor = 'info.main',
  label,
  onClose,
  text,
}: {
  accentColor?: string;
  label: string;
  onClose: () => void;
  text: string;
}) {
  return (
    <Card sx={{ ...dashboardElevatedCardSx, borderLeft: '4px solid', borderLeftColor: accentColor, flexShrink: 0 }}>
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
          <Box component='span' sx={{ color: accentColor === 'warning.main' ? 'warning.dark' : 'primary.main', fontWeight: 700 }}>
            {label}
          </Box>{' '}
          {text}
        </Typography>
        <IconButton aria-label='Dismiss banner' onClick={onClose} size='small' sx={{ color: 'text.secondary', flexShrink: 0 }}>
          <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
        </IconButton>
      </CardContent>
    </Card>
  );
}

export function AtlasProposalPagination({
  page,
  rangeEnd,
  rangeStart,
  totalItems,
  totalPages,
  onPageChange,
}: {
  page: number;
  rangeEnd: number;
  rangeStart: number;
  totalItems: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
}) {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);

  if (totalItems === 0) {
    return null;
  }

  return (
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
        {rangeStart}–{rangeEnd} of {totalItems.toLocaleString()}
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
          onClick={() => onPageChange(page - 1)}
          size='small'
          startIcon={<FontAwesomeIcon icon={faChevronLeft} style={{ fontSize: 11 }} />}
          sx={{
            ...atlasProposalPaginationButtonSx,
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
            ...atlasProposalCaptionSx,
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
          onClick={() => onPageChange(page + 1)}
          size='small'
          sx={{
            ...atlasProposalPaginationButtonSx,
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
  );
}
