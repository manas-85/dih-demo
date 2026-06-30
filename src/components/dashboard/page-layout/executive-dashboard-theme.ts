import { alpha, type Theme } from '@mui/material/styles';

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
    tableHeader: isDark ? alpha(theme.palette.common.white, 0.06) : alpha(theme.palette.common.black, 0.02),
    tableZebra: isDark ? alpha(theme.palette.common.white, 0.03) : alpha(theme.palette.common.black, 0.015),
    textPrimary: theme.palette.text.primary,
    textSecondary: theme.palette.text.secondary,
  } as const;
}

export function getElevatedCardShadow(theme: Theme): string {
  return theme.palette.mode === 'dark'
    ? `0 0 0 1px ${theme.palette.divider}`
    : '0 1px 3px rgba(15, 23, 42, 0.06)';
}
