import { useMediaQuery, useTheme } from '@mui/material';

/**
 * Minimal responsive hook — only the two layout decisions that genuinely
 * require JS viewport awareness. Everything else (padding, font sizes,
 * widths, gaps) is handled by fluid CSS via cqi units + clamp().
 *
 * isBelowLg:    page.tsx uses this to clear/set the NavInfo slot (imperative
 *               React context call that can't be expressed in CSS).
 * isDrawerMode: event handlers use this to close the side panel after
 *               selecting a conversation in drawer (mobile) mode.
 */
export function useResponsiveLayout() {
  const theme = useTheme();
  const isBelowSm = useMediaQuery(theme.breakpoints.down('sm'));
  const isBelowLg = useMediaQuery(theme.breakpoints.down('lg'));

  return {
    isBelowSm,
    isBelowLg,
    isDrawerMode: isBelowLg,
  };
}

export type ResponsiveLayout = ReturnType<typeof useResponsiveLayout>;
