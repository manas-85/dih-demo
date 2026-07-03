import { alpha, type Theme } from '@mui/material/styles';
import type { SxProps } from '@mui/system';

import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import { EXECUTIVE_DASHBOARD_TYPOGRAPHY } from './tokens';

/** Semantic executive-dashboard colors derived from the active MUI theme. */
export function getExecutiveDashboardColors(theme: Theme) {
  const isDark = theme.palette.mode === 'dark';

  return {
    accent: theme.palette.warning.dark,
    card: theme.palette.background.paper,
    divider: theme.palette.divider,
    faintText: alpha(theme.palette.text.secondary, isDark ? 0.85 : 0.92),
    highlight: theme.palette.secondary.main,
    page: theme.palette.background.default,
    primary: theme.palette.primary.main,
    primaryContrast: theme.palette.primary.contrastText,
    primaryDark: theme.palette.primary.dark,
    progressTrack: isDark ? alpha(theme.palette.common.white, 0.1) : theme.palette.action.hover,
    subtlePanel: isDark ? alpha(theme.palette.common.white, 0.04) : alpha(theme.palette.common.black, 0.02),
    tableFooter: isDark ? alpha(theme.palette.common.white, 0.03) : alpha(theme.palette.common.black, 0.02),
    tableHeader: theme.palette.primary.main,
    tableHeaderText: theme.palette.primary.contrastText,
    tableZebra: isDark ? alpha(theme.palette.common.white, 0.03) : alpha(theme.palette.common.black, 0.015),
    textPrimary: theme.palette.text.primary,
    textSecondary: theme.palette.text.secondary,
  } as const;
}

/** Petrol DataGrid header row — overrides MUI per-cell backgrounds that mask the container. */
export function getExecutiveDataGridHeaderSx(theme: Theme): SxProps<Theme> {
  const colors = getExecutiveDashboardColors(theme);
  const headerBg = colors.tableHeader;
  const headerText = colors.tableHeaderText;

  return {
    '& .MuiDataGrid-columnHeaders': {
      backgroundColor: `${headerBg} !important`,
      borderBottom: 'none',
      color: headerText,
      minHeight: '36px !important',
      maxHeight: '36px !important',
    },
    '& .MuiDataGrid-columnHeadersInner': {
      backgroundColor: `${headerBg} !important`,
    },
    '& .MuiDataGrid-pinnedColumnHeaders': {
      backgroundColor: `${headerBg} !important`,
    },
    '& .MuiDataGrid-columnHeader': {
      backgroundColor: `${headerBg} !important`,
      color: `${headerText} !important`,
      display: 'flex',
      alignItems: 'center',
    },
    '& .MuiDataGrid-columnHeaderTitle': {
      color: `${headerText} !important`,
      fontFamily: DIH_FONT_FAMILY,
      fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.tableHeader,
      fontWeight: 700,
      letterSpacing: '0.06em',
      lineHeight: 1.4,
      overflow: 'visible',
      textOverflow: 'clip',
      textTransform: 'uppercase',
    },
    '& .MuiDataGrid-columnSeparator': {
      color: `${alpha(headerText, 0.35)} !important`,
    },
    '& .MuiDataGrid-iconButtonContainer .MuiIconButton-root, & .MuiDataGrid-sortIcon': {
      color: `${headerText} !important`,
    },
    '& .MuiDataGrid-columnHeaders .MuiDataGrid-filler, & .MuiDataGrid-scrollbarFiller--header': {
      backgroundColor: `${headerBg} !important`,
    },
  };
}

/** Body/overlay surfaces for fixed-height grids — keeps empty space white like autoHeight grids. */
export function getExecutiveDataGridBodySx(theme: Theme): SxProps<Theme> {
  const colors = getExecutiveDashboardColors(theme);

  return {
    bgcolor: colors.card,
    '& .MuiDataGrid-main': {
      bgcolor: colors.card,
    },
    '& .MuiDataGrid-virtualScroller': {
      bgcolor: colors.card,
    },
    '& .MuiDataGrid-virtualScrollerContent .MuiDataGrid-filler': {
      backgroundColor: `${colors.card} !important`,
    },
    '& .MuiDataGrid-overlayWrapper, & .MuiDataGrid-overlayWrapperInner, & .MuiDataGrid-overlay': {
      bgcolor: colors.card,
    },
  };
}

export function getElevatedCardShadow(theme: Theme): string {
  return theme.palette.mode === 'dark'
    ? `0 0 0 1px ${theme.palette.divider}`
    : '0 1px 3px rgba(15, 23, 42, 0.06)';
}
