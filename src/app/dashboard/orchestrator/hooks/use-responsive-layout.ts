import { useMediaQuery, useTheme } from '@mui/material';

/**
 * Responsive layout hook for the orchestrator module.
 * Provides breakpoint flags and computed layout values for all screen sizes.
 *
 * Breakpoints (MUI defaults):
 * - xs: 0-599px   (mobile phones)
 * - sm: 600-899px  (large phones / small tablets)
 * - md: 900-1199px (tablets / small laptops)
 * - lg: 1200-1535px (laptops / desktops)
 * - xl: 1536px+    (large desktops / ultrawide)
 */
export function useResponsiveLayout() {
  const theme = useTheme();

  const isXs = useMediaQuery(theme.breakpoints.down('sm'));
  const isSm = useMediaQuery(theme.breakpoints.between('sm', 'md'));
  const isMd = useMediaQuery(theme.breakpoints.between('md', 'lg'));
  const isLg = useMediaQuery(theme.breakpoints.between('lg', 'xl'));
  const isXl = useMediaQuery(theme.breakpoints.up('xl'));

  const isMobile = isXs;
  const isTablet = isSm || isMd;
  const isDesktop = isLg || isXl;

  const isMobileOrTablet = isMobile || isTablet;
  const isCompact = isXs || isSm;
  const isBelowLg = isXs || isSm || isMd;

  return {
    isXs,
    isSm,
    isMd,
    isLg,
    isXl,

    isMobile,
    isTablet,
    isDesktop,
    isMobileOrTablet,
    isCompact,
    isBelowLg,

    chatPadding: isXs ? 1 : isSm ? 1.5 : isMd ? 2 : 3,
    messageMaxWidth: isXs ? '95%' : isSm ? '90%' : isMd ? '85%' : '80%',
    bubbleMaxWidth: isXs ? '90%' : isSm ? '80%' : '70%',
    landingInputMaxWidth: isXs ? '100%' : isSm ? '90%' : 680,
    suggestionsMaxWidth: isXs ? '100%' : isSm ? '95%' : 720,
    headlineVariant: (isXs ? 'h5' : isSm ? 'h4' : 'h3') as 'h3' | 'h4' | 'h5',
    sidePanelWidth: isXs ? '100%' : isSm ? 280 : isMd ? 300 : 340,
    sidePanelBehavior: (isBelowLg ? 'drawer' : 'inline') as 'drawer' | 'inline',
    toolbarTitleMaxWidth: isXs ? 140 : isSm ? 180 : 280,
    planActionBarMaxWidth: isXs ? '100%' : isSm ? '90%' : '85%',
  };
}

export type ResponsiveLayout = ReturnType<typeof useResponsiveLayout>;
