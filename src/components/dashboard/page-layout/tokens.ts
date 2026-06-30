import type { SxProps, Theme } from '@mui/material/styles';

import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import { getElevatedCardShadow } from './executive-dashboard-theme';

/** Executive dashboard type ramp — compact sizes from Home mockup (px at 16px root). */
export const EXECUTIVE_DASHBOARD_TYPOGRAPHY = {
  pageTitle: '1.5rem',
  pageSubtitle: '0.875rem',
  pageTagline: '0.625rem',
  sectionLabel: '0.6875rem',
  search: '0.8125rem',
  cardTitle: '1rem',
  body: '0.75rem',
  caption: '0.6875rem',
  button: '0.8125rem',
  stat: '1.75rem',
  kpiValue: '1.75rem',
  stageCount: '1.125rem',
  tableCell: '0.8125rem',
  tableHeader: '0.6875rem',
  widgetBody: '0.8125rem',
  widgetLabel: '0.75rem',
  widgetMeta: '0.625rem',
  bannerBody: '0.8125rem',
  riskScore: '1.25rem',
  riskLabel: '0.625rem',
} as const;

export const DASHBOARD_HOME_TAGLINE = 'AI ASSISTS • A HUMAN DECIDES';

/** Shared executive dashboard page rhythm — reusable across Home and similar pages. */
export const DASHBOARD_PAGE = {
  maxContentWidth: 1440,
  paddingX: { xs: 2, sm: 3 },
  paddingY: { xs: 2, sm: 2.5 },
  sectionGap: 3,
  columnGap: 2.5,
  cardRadius: 12,
} as const;

export const dashboardPageShellSx: SxProps<Theme> = {
  bgcolor: 'background.default',
  boxSizing: 'border-box',
  fontFamily: DIH_FONT_FAMILY,
  maxWidth: '100%',
  minHeight: '100%',
  minWidth: 0,
  mx: 'auto',
  overflowX: 'hidden',
  pb: { xs: 2, md: 2 },
  pt: { xs: 1.5, sm: 2 },
  px: DASHBOARD_PAGE.paddingX,
  width: '100%',
};

export const dashboardCardSx: SxProps<Theme> = {
  bgcolor: 'background.paper',
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: `${DASHBOARD_PAGE.cardRadius}px`,
  boxShadow: 'none',
};

export const dashboardSidebarCardSx: SxProps<Theme> = {
  ...dashboardCardSx,
  boxShadow: (theme) => getElevatedCardShadow(theme),
};

/** Pipeline / data cards — subtle lift per executive dashboard mockup. */
export const dashboardElevatedCardSx: SxProps<Theme> = {
  ...dashboardCardSx,
  boxShadow: (theme) => getElevatedCardShadow(theme),
};

export const dashboardPageTitleSx: SxProps<Theme> = {
  color: 'primary.main',
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.pageTitle,
  fontWeight: 700,
  letterSpacing: '-0.01em',
  lineHeight: 1.2,
};

export const dashboardPageSubtitleSx: SxProps<Theme> = {
  color: 'text.secondary',
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.pageSubtitle,
  fontStyle: 'italic',
  fontWeight: 400,
  lineHeight: 1.5,
  mt: 0.5,
};

export const dashboardPageTaglineSx: SxProps<Theme> = {
  color: 'text.secondary',
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.pageTagline,
  fontWeight: 700,
  letterSpacing: '0.18em',
  lineHeight: 1.4,
  textAlign: 'right',
  textTransform: 'uppercase',
  whiteSpace: 'nowrap',
};

export const dashboardSectionTitleSx: SxProps<Theme> = {
  color: 'warning.dark',
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.sectionLabel,
  fontWeight: 700,
  letterSpacing: '0.08em',
  lineHeight: 1.3,
  textTransform: 'uppercase',
};

export const dashboardSidebarSectionTitleSx: SxProps<Theme> = {
  ...dashboardSectionTitleSx,
  color: 'primary.main',
};

export const dashboardTwoColumnGridSx: SxProps<Theme> = {
  alignItems: 'start',
  display: 'grid',
  gap: DASHBOARD_PAGE.columnGap,
  gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 2fr) minmax(0, 1fr)' },
  minWidth: 0,
  width: '100%',
};
