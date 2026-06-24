import { alpha, type Theme } from '@mui/material/styles';

import { getChartColors } from '@/lib/chart/chart-colors';
import type { ColorPreset } from '@/theme';

export type SemanticTone = 'primary' | 'info' | 'warning' | 'success' | 'error' | 'neutral';

export interface SemanticBadgeStyle {
  color: string;
  bg: string;
  border: string;
}

export const pageTopDividerSx = {
  borderBottom: '1px solid',
  borderBottomColor: 'divider',
} as const;

export const pageTopDividerInsetSx = {
  ...pageTopDividerSx,
  mt: -2,
  mx: { xs: -1.5, md: -2.5 },
} as const;

export function getSubtlePanelBg(theme: Theme): string {
  return theme.palette.mode === 'dark'
    ? alpha(theme.palette.common.white, 0.04)
    : theme.palette.action.hover;
}

export const subtlePanelBgSx = {
  bgcolor: (theme: Theme) => getSubtlePanelBg(theme),
} as const;

export function getSemanticToneColor(theme: Theme, tone: SemanticTone): string {
  switch (tone) {
    case 'primary':
      return theme.palette.primary.main;
    case 'info':
      return theme.palette.info.main;
    case 'warning':
      return theme.palette.warning.dark;
    case 'success':
      return theme.palette.success.dark;
    case 'error':
      return theme.palette.error.main;
    case 'neutral':
    default:
      return theme.palette.text.secondary;
  }
}

export function getSemanticBadgeStyle(theme: Theme, tone: SemanticTone): SemanticBadgeStyle {
  const color = getSemanticToneColor(theme, tone);
  const isDark = theme.palette.mode === 'dark';

  return {
    color,
    bg: isDark ? alpha(color, 0.16) : alpha(color, 0.1),
    border: color,
  };
}

export function getNeutralBadgeStyle(theme: Theme): SemanticBadgeStyle {
  const isDark = theme.palette.mode === 'dark';
  const color = theme.palette.text.secondary;

  return {
    color,
    bg: isDark ? alpha(theme.palette.common.white, 0.06) : theme.palette.action.hover,
    border: theme.palette.divider,
  };
}

function normalizeStatusKey(label: string): string {
  return label.toUpperCase().replace(/\s+/g, '_').replace(/\./g, '');
}

export function getStatusBadgeStyle(theme: Theme, label: string): SemanticBadgeStyle {
  const key = normalizeStatusKey(label);

  if (['PAID', 'SIGNED', 'COMPLETE', 'COMPLETED', 'ACTIVE', 'HIGH'].includes(key)) {
    return getSemanticBadgeStyle(theme, 'success');
  }
  if (['PENDING', 'OPEN', 'MID', 'TBC'].includes(key)) {
    return getSemanticBadgeStyle(theme, 'warning');
  }
  if (['FAILED', 'KILLED', 'BLOCKED', 'LOW'].includes(key)) {
    return getSemanticBadgeStyle(theme, 'error');
  }
  if (['CONTACTED', 'TERMSHEET', 'MANDATED', 'CONFIRMED', 'EXECUTING', 'PENDING_LEGAL'].includes(key)) {
    return getSemanticBadgeStyle(theme, 'info');
  }
  if (['NOTINCORPORATED', 'NOT_INC', 'SKIPPED'].includes(key)) {
    return getNeutralBadgeStyle(theme);
  }
  if (key === 'WINDDOWN' || key === 'WIND_DOWN') {
    return getSemanticBadgeStyle(theme, 'warning');
  }

  return getSemanticBadgeStyle(theme, 'info');
}

export function getEntityBucketTone(bucket: string): SemanticTone {
  switch (bucket) {
    case 'SPVS':
      return 'success';
    case 'GROUP':
      return 'info';
    case 'WINDDOWN':
      return 'warning';
    case 'OPCOS':
    default:
      return 'neutral';
  }
}

export function getEntityStatusTone(status: string): SemanticTone {
  switch (status) {
    case 'ACTIVE':
      return 'success';
    case 'WINDDOWN':
      return 'warning';
    case 'NOTINCORPORATED':
    default:
      return 'neutral';
  }
}

export function getKycStatusTone(status: string): SemanticTone {
  return status === 'BLOCKED' ? 'error' : 'info';
}

export function getConfidenceTone(level: string): SemanticTone {
  const key = level.toLowerCase();
  if (key === 'high') return 'success';
  if (key === 'mid' || key === 'medium') return 'warning';
  return 'error';
}

export function getPrimaryObjectTone(object: string): SemanticTone {
  switch (object) {
    case 'DEAL':
      return 'primary';
    case 'SUPPLIER':
      return 'warning';
    case 'ENTITY':
      return 'success';
    default:
      return 'info';
  }
}

export function buildIndexedColorMap(
  theme: Theme,
  colorPreset: ColorPreset | undefined,
  keys: string[]
): Record<string, string> {
  const colors = getChartColors(theme, colorPreset, keys.length);
  return Object.fromEntries(keys.map((key, index) => [key, colors[index] ?? theme.palette.primary.main]));
}

export function getMilestoneNodeColor(theme: Theme, status: string): string {
  const key = normalizeStatusKey(status);
  if (key === 'COMPLETE' || key === 'PENDING') {
    return getStatusBadgeStyle(theme, status).color;
  }
  return theme.palette.text.disabled;
}

export function getRiskBlockColor(theme: Theme, score: number): string {
  return score >= 3 ? getSemanticToneColor(theme, 'warning') : getSemanticToneColor(theme, 'success');
}
