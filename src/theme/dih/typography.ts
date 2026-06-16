import type { TypographyOptions } from '@mui/material/styles/createTypography';

import type { PaletteMode } from '..';
import { DIH_COLORS, DIH_DARK, DIH_FONT_FAMILY } from './tokens';

export const createDihTypography = (
  fontSize = 'Medium',
  paletteMode: PaletteMode = 'light'
): TypographyOptions => {
  let fontSizeAdjustment = 0;
  if (fontSize === 'Small') fontSizeAdjustment = -0.125;
  else if (fontSize === 'Large') fontSizeAdjustment = 0.125;

  const isDark = paletteMode === 'dark';
  const bodyColor = isDark ? DIH_DARK.bodyText : DIH_COLORS.bodyText;
  const mutedColor = isDark ? DIH_DARK.mutedSlate : DIH_COLORS.mutedSlate;
  const headingColor = isDark ? DIH_COLORS.teal : DIH_COLORS.petrol;
  const labelColor = isDark ? DIH_COLORS.teal : DIH_COLORS.petrol;

  return {
    fontFamily: DIH_FONT_FAMILY,
    body1: {
      fontSize: `${0.875 + fontSizeAdjustment}rem`,
      fontWeight: 400,
      lineHeight: 1.6,
      color: bodyColor,
    },
    body2: {
      fontSize: `${0.8125 + fontSizeAdjustment}rem`,
      fontWeight: 400,
      lineHeight: 1.5,
    },
    button: {
      fontWeight: 700,
      fontFamily: DIH_FONT_FAMILY,
      textTransform: 'none',
    },
    caption: {
      fontSize: '0.75rem',
      fontWeight: 400,
      lineHeight: 1.4,
      color: mutedColor,
    },
    subtitle1: {
      fontSize: `${0.8125 + fontSizeAdjustment}rem`,
      fontWeight: 400,
      fontStyle: 'italic',
      lineHeight: 1.4,
      color: mutedColor,
    },
    subtitle2: {
      fontSize: `${0.75 + fontSizeAdjustment}rem`,
      fontWeight: 500,
      lineHeight: 1.57,
    },
    overline: {
      fontSize: '0.6875rem',
      fontWeight: 700,
      letterSpacing: '0.15em',
      lineHeight: 1,
      textTransform: 'uppercase',
      color: labelColor,
    },
    h1: {
      fontFamily: DIH_FONT_FAMILY,
      fontWeight: 700,
      fontSize: '1.75rem',
      lineHeight: 1.2,
      color: headingColor,
      letterSpacing: '-0.01em',
    },
    h2: {
      fontFamily: DIH_FONT_FAMILY,
      fontWeight: 700,
      fontSize: '1.375rem',
      lineHeight: 1.3,
      color: headingColor,
    },
    h3: {
      fontFamily: DIH_FONT_FAMILY,
      fontWeight: 700,
      fontSize: '1.25rem',
      lineHeight: 1.3,
      color: headingColor,
    },
    h4: {
      fontFamily: DIH_FONT_FAMILY,
      fontWeight: 700,
      fontSize: '1.125rem',
      lineHeight: 1.3,
      color: headingColor,
    },
    h5: {
      fontFamily: DIH_FONT_FAMILY,
      fontWeight: 700,
      fontSize: '1rem',
      lineHeight: 1.3,
      color: headingColor,
    },
    h6: {
      fontFamily: DIH_FONT_FAMILY,
      fontWeight: 700,
      fontSize: '0.875rem',
      lineHeight: 1.3,
      color: headingColor,
    },
  };
};
