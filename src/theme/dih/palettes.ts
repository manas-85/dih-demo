import { alpha } from '@mui/system/colorManipulator';
import type { PaletteOptions } from '@mui/material/styles/createPalette';

import type { Contrast } from '..';
import { petrol, dihTeal, dihForestGreen, dihOrange, dihNeutral } from '../colors';
import { DIH_COLORS, DIH_DARK } from './tokens';

interface Config {
  contrast?: Contrast;
}

/** DIH light palette — Section 14.1 + 2.3 */
export const createDihLightPalette = (config: Config): PaletteOptions => {
  const pageBg = config.contrast === 'high' ? DIH_COLORS.pageTint : DIH_COLORS.white;

  return {
    action: {
      active: DIH_COLORS.mutedSlate,
      disabled: alpha(DIH_COLORS.bodyText, 0.38),
      disabledBackground: alpha(DIH_COLORS.bodyText, 0.12),
      focus: alpha(DIH_COLORS.petrol, 0.16),
      hover: alpha(DIH_COLORS.petrol, 0.04),
      selected: alpha(DIH_COLORS.petrol, 0.12),
    },
    background: {
      default: pageBg,
      paper: DIH_COLORS.white,
    },
    divider: DIH_COLORS.divider,
    error: dihOrange,
    info: dihTeal,
    mode: 'light',
    neutral: dihNeutral,
    primary: petrol,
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
export const createDihDarkPalette = (_config: Config): PaletteOptions => {
  return {
    action: {
      active: DIH_DARK.mutedSlate,
      disabled: alpha(DIH_DARK.bodyText, 0.38),
      disabledBackground: alpha(DIH_DARK.bodyText, 0.12),
      focus: alpha(DIH_COLORS.teal, 0.16),
      hover: alpha(DIH_COLORS.teal, 0.08),
      selected: alpha(DIH_COLORS.teal, 0.16),
    },
    background: {
      default: DIH_DARK.pageBackground,
      paper: DIH_DARK.cardFill,
    },
    divider: DIH_DARK.divider,
    error: dihOrange,
    info: dihTeal,
    mode: 'dark',
    neutral: dihNeutral,
    primary: petrol,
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
