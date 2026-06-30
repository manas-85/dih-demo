import type { Theme } from '@mui/material/styles/createTheme';
import {
  createTheme as createMuiTheme,
  responsiveFontSizes,
  ComponentsOverrides,
} from '@mui/material/styles';

import { createOptions as createBaseOptions } from './base/create-options';
import { createOptions as createDarkOptions } from './dark/create-options';
import { createOptions as createLightOptions } from './light/create-options';
import { createDihTypography, createDihComponents, DIH_SHAPE } from './dih';
import { getPrimary, isDihColorPreset } from './utils';
import type { Shadows } from '@mui/material/styles/shadows';

declare module '@mui/material/styles/createPalette' {
  interface ColorRange {
    50: string;
    100: string;
    200: string;
    300: string;
    400: string;
    500: string;
    600: string;
    700: string;
    800: string;
    900: string;
  }

  interface Palette {
    neutral: ColorRange;
  }

  interface PaletteColor {
    lightest?: string;
    darkest?: string;
    alpha4?: string;
    alpha8?: string;
    alpha12?: string;
    alpha30?: string;
    alpha50?: string;
  }

  interface PaletteOptions {
    neutral?: ColorRange;
  }

  interface TypeBackground {
    paper: string;
    default: string;
  }
}

export type ColorPreset =
  | 'blue'
  | 'green'
  | 'indigo'
  | 'pink'
  | 'purple'
  | 'byzantium'
  | 'dogwoodRose'
  | 'claret'
  | 'petrol'
  | 'dihTeal'
  | 'dihNavy'
  | 'dihDarkestTeal'
  | 'spaceCadet'
  | 'gold'
  | 'timberwolf';

export type Contrast = 'normal' | 'high';

export type Direction = 'ltr' | 'rtl';

export type PaletteMode = 'dark' | 'light';

interface ThemeConfig {
  colorPreset?: ColorPreset;
  contrast?: Contrast;
  direction?: Direction;
  paletteMode?: PaletteMode;
  responsiveFontSizes?: boolean;
}

export const createTheme = (config: ThemeConfig): Theme => {
  let theme = createMuiTheme(
    // Base options available for both dark and light palette modes
    createBaseOptions({
      direction: config.direction,
    }),
    // Options based on selected palette mode, color preset and contrast
    config.paletteMode === 'dark'
      ? createDarkOptions({
          colorPreset: config.colorPreset,
          contrast: config.contrast,
        })
      : createLightOptions({
          colorPreset: config.colorPreset,
          contrast: config.contrast,
        })
  );

  if (config.responsiveFontSizes) {
    theme = responsiveFontSizes(theme);
  }

  if (isDihColorPreset(config.colorPreset)) {
    const fontSize =
      typeof window !== 'undefined' ? localStorage.getItem('fontSize') || 'Medium' : 'Medium';
    const noShadows = Array(25).fill('none') as Shadows;
    const primary = getPrimary(config.colorPreset);
    theme = createMuiTheme(theme, {
      typography: createDihTypography(fontSize, config.paletteMode ?? 'light', primary.main),
      shape: { borderRadius: DIH_SHAPE.borderRadius },
      shadows: noShadows,
      components: createDihComponents(),
    });
  }

  if (!isDihColorPreset(config.colorPreset)) {
    theme.typography.h2 = {
      fontSize: 20,
    };
  }

  return theme;
};

export { DIH_CHART_COLORS, DIH_COLORS } from './dih';
