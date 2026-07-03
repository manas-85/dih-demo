import type { Theme } from '@mui/material/styles';

export function getElevatedCardShadow(theme: Theme): string {
  return theme.palette.mode === 'dark'
    ? `0 0 0 1px ${theme.palette.divider}`
    : '0 1px 3px rgba(15, 23, 42, 0.06)';
}
