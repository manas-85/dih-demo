import type { TypographyOptions } from '@mui/material/styles/createTypography';

import type { PaletteMode } from '..';
import { DIH_COLORS, DIH_DARK, DIH_FONT_FAMILY, DIH_TYPOGRAPHY } from './tokens';

export const createDihTypography = (
  fontSize = 'Medium',
  paletteMode: PaletteMode = 'light',
  primaryMain?: string
): TypographyOptions => {
  let fontSizeAdjustment = 0;
  if (fontSize === 'Small') fontSizeAdjustment = -0.0625;
  else if (fontSize === 'Large') fontSizeAdjustment = 0.0625;

  const adjust = (rem: string) => {
    const value = parseFloat(rem);
    return `${value + fontSizeAdjustment}rem`;
  };

  const isDark = paletteMode === 'dark';
  const bodyColor = isDark ? DIH_DARK.bodyText : DIH_COLORS.bodyText;
  const mutedColor = isDark ? DIH_DARK.mutedSlate : DIH_COLORS.mutedSlate;
  const headingColor = primaryMain ?? (isDark ? DIH_COLORS.teal : DIH_COLORS.petrol);
  const labelColor = primaryMain ?? (isDark ? DIH_COLORS.teal : DIH_COLORS.petrol);

  return {
    fontFamily: DIH_FONT_FAMILY,
    fontSize: 16,
    body1: {
      fontSize: adjust(DIH_TYPOGRAPHY.bodyLarge),
      fontWeight: 400,
      lineHeight: 1.6,
      color: bodyColor,
    },
    body2: {
      fontSize: adjust(DIH_TYPOGRAPHY.body),
      fontWeight: 400,
      lineHeight: 1.5,
      color: bodyColor,
    },
    button: {
      fontFamily: DIH_FONT_FAMILY,
      fontSize: adjust(DIH_TYPOGRAPHY.bodyLarge),
      fontWeight: 700,
      lineHeight: 1.5,
      textTransform: 'none',
    },
    caption: {
      fontSize: adjust(DIH_TYPOGRAPHY.caption),
      fontWeight: 400,
      lineHeight: 1.4,
      color: mutedColor,
    },
    subtitle1: {
      fontSize: adjust(DIH_TYPOGRAPHY.subtitle),
      fontWeight: 400,
      fontStyle: 'italic',
      lineHeight: 1.4,
      color: mutedColor,
    },
    subtitle2: {
      fontSize: adjust(DIH_TYPOGRAPHY.body),
      fontWeight: 500,
      lineHeight: 1.57,
      color: bodyColor,
    },
    overline: {
      fontSize: adjust(DIH_TYPOGRAPHY.sectionLabel),
      fontWeight: 700,
      letterSpacing: '0.2em',
      lineHeight: 1.2,
      textTransform: 'uppercase',
      color: labelColor,
    },
    h1: {
      fontFamily: DIH_FONT_FAMILY,
      fontWeight: 700,
      fontSize: adjust(DIH_TYPOGRAPHY.title),
      lineHeight: 1.2,
      color: headingColor,
      letterSpacing: '-0.01em',
    },
    h2: {
      fontFamily: DIH_FONT_FAMILY,
      fontWeight: 700,
      fontSize: adjust('1.375rem'),
      lineHeight: 1.3,
      color: headingColor,
    },
    h3: {
      fontFamily: DIH_FONT_FAMILY,
      fontWeight: 700,
      fontSize: adjust('1.25rem'),
      lineHeight: 1.3,
      color: headingColor,
    },
    h4: {
      fontFamily: DIH_FONT_FAMILY,
      fontWeight: 700,
      fontSize: adjust(DIH_TYPOGRAPHY.stat),
      lineHeight: 1.2,
      color: headingColor,
    },
    h5: {
      fontFamily: DIH_FONT_FAMILY,
      fontWeight: 700,
      fontSize: adjust(DIH_TYPOGRAPHY.bodyLarge),
      lineHeight: 1.3,
      color: headingColor,
    },
    h6: {
      fontFamily: DIH_FONT_FAMILY,
      fontWeight: 700,
      fontSize: adjust(DIH_TYPOGRAPHY.sectionLabel),
      lineHeight: 1.3,
      letterSpacing: '0.15em',
      textTransform: 'uppercase',
      color: headingColor,
    },
  };
};
