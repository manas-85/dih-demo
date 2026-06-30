import { alpha } from '@mui/system/colorManipulator';
import type { PaletteColor, PaletteOptions } from '@mui/material/styles/createPalette';

import type { Contrast } from '..';
import { petrol, dihTeal, dihForestGreen, dihOrange, dihNeutral } from '../colors';
import { DIH_COLORS, DIH_DARK } from './tokens';

interface Config {
  contrast?: Contrast;
  primary?: PaletteColor;
}

function buildActionColors(primaryMain: string, mode: 'light' | 'dark') {
  const textBase = mode === 'light' ? DIH_COLORS.bodyText : DIH_DARK.bodyText;

  return {
    active: mode === 'light' ? DIH_COLORS.mutedSlate : DIH_DARK.mutedSlate,
    disabled: alpha(textBase, mode === 'light' ? 0.38 : 0.38),
    disabledBackground: alpha(textBase, 0.12),
    focus: alpha(primaryMain, 0.16),
    hover: alpha(primaryMain, mode === 'light' ? 0.04 : 0.08),
    selected: alpha(primaryMain, mode === 'light' ? 0.12 : 0.16),
  };
}

/** DIH light palette — Section 14.1 + 2.3 */
export const createDihLightPalette = (config: Config): PaletteOptions => {
  const primary = config.primary ?? petrol;
  const pageBg = config.contrast === 'high' ? DIH_COLORS.pageTint : DIH_COLORS.white;

  return {
    action: buildActionColors(primary.main, 'light'),
    background: {
      default: pageBg,
      paper: DIH_COLORS.white,
    },
    divider: DIH_COLORS.divider,
    error: dihOrange,
    info: dihTeal,
    mode: 'light',
    neutral: dihNeutral,
    primary,
    secondary: dihTeal,
    success: dihForestGreen,
    warning: dihOrange,
    text: {
      primary: DIH_COLORS.bodyText,
      secondary: DIH_COLORS.mutedSlate,
      disabled: alpha(DIH_COLORS.bodyText, 0.38),
    },
  };
};

/** DIH dark palette — Section 14.9 */
export const createDihDarkPalette = (config: Config): PaletteOptions => {
  const primary = config.primary ?? petrol;

  return {
    action: buildActionColors(primary.main, 'dark'),
    background: {
      default: DIH_DARK.pageBackground,
      paper: DIH_DARK.cardFill,
    },
    divider: DIH_DARK.divider,
    error: dihOrange,
    info: dihTeal,
    mode: 'dark',
    neutral: dihNeutral,
    primary,
    secondary: dihTeal,
    success: dihForestGreen,
    warning: dihOrange,
    text: {
      primary: DIH_DARK.bodyText,
      secondary: DIH_DARK.mutedSlate,
      disabled: alpha(DIH_DARK.bodyText, 0.48),
    },
  };
};
