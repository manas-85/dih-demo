import type { TypographyOptions } from '@mui/material/styles/createTypography';

import { DIH_COLORS, DIH_FONT_FAMILY } from './tokens';

export const createDihTypography = (fontSize = 'Medium'): TypographyOptions => {
  let fontSizeAdjustment = 0;
  if (fontSize === 'Small') fontSizeAdjustment = -0.125;
  else if (fontSize === 'Large') fontSizeAdjustment = 0.125;

  return {
    fontFamily: DIH_FONT_FAMILY,
    body1: {
      fontSize: `${0.875 + fontSizeAdjustment}rem`,
      fontWeight: 400,
      lineHeight: 1.6,
      color: DIH_COLORS.bodyText,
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
      color: DIH_COLORS.mutedSlate,
    },
    subtitle1: {
      fontSize: `${0.8125 + fontSizeAdjustment}rem`,
      fontWeight: 400,
      fontStyle: 'italic',
      lineHeight: 1.4,
      color: DIH_COLORS.mutedSlate,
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
      color: DIH_COLORS.petrol,
    },
    h1: {
      fontFamily: DIH_FONT_FAMILY,
      fontWeight: 700,
      fontSize: '1.75rem',
      lineHeight: 1.2,
      color: DIH_COLORS.petrol,
      letterSpacing: '-0.01em',
    },
    h2: {
      fontFamily: DIH_FONT_FAMILY,
      fontWeight: 700,
      fontSize: '1.375rem',
      lineHeight: 1.3,
      color: DIH_COLORS.petrol,
    },
    h3: {
      fontFamily: DIH_FONT_FAMILY,
      fontWeight: 700,
      fontSize: '1.25rem',
      lineHeight: 1.3,
      color: DIH_COLORS.petrol,
    },
    h4: {
      fontFamily: DIH_FONT_FAMILY,
      fontWeight: 700,
      fontSize: '1.125rem',
      lineHeight: 1.3,
      color: DIH_COLORS.petrol,
    },
    h5: {
      fontFamily: DIH_FONT_FAMILY,
      fontWeight: 700,
      fontSize: '1rem',
      lineHeight: 1.3,
      color: DIH_COLORS.petrol,
    },
    h6: {
      fontFamily: DIH_FONT_FAMILY,
      fontWeight: 700,
      fontSize: '0.875rem',
      lineHeight: 1.3,
      color: DIH_COLORS.petrol,
    },
  };
};
