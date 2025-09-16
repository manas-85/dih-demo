import type { TypographyOptions } from '@mui/material/styles/createTypography';
import { boolean } from 'yup';

export const createTypography = (fontSize: string): TypographyOptions => {
  // Initialize base font sizes
  const baseFontSizeBody1 = 1; // Standard font size for body1
  const baseFontSizeBody2 = 0.875; // Standard font size for body2
  const baseFontSizeSubtitle1 = 1; // Standard font size for subtitle1
  const baseFontSizeSubtitle2 = 0.875; // Standard font size for subtitle2
  let fontSizeAdjustment = 0;

  // Adjust base font size based on selected option
  if (fontSize === 'Small') {
    fontSizeAdjustment = -0.125; // Decrease font size for Small
  } else if (fontSize === 'Medium') {
    fontSizeAdjustment = 0; // Increase font size for Medium
  } else if (fontSize === 'Large') {
    fontSizeAdjustment = 0.125; // Increase font size for Large
  }
  return {
    fontFamily:
      '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"',
    body1: {
      fontSize: `${baseFontSizeBody1 + fontSizeAdjustment}rem`,
      fontWeight: 400,
      lineHeight: 1.5,
    },
    body2: {
      fontSize: `${baseFontSizeBody2 + fontSizeAdjustment}rem`, // Adjusted font size for body2
      fontWeight: 400,
      lineHeight: 1.57,
    },
    button: {
      fontWeight: 600,
    },
    caption: {
      fontSize: '0.75rem',
      fontWeight: 500,
      lineHeight: 1.66,
    },
    subtitle1: {
      fontSize: `${baseFontSizeSubtitle1 + fontSizeAdjustment}rem`,
      fontWeight: 500,
      lineHeight: 1.57,
    },
    subtitle2: {
      fontSize: `${baseFontSizeSubtitle2 + fontSizeAdjustment}rem`, // Adjusted font size for subtitle2
      fontWeight: 500,
      lineHeight: 1.57,
    },
    overline: {
      fontSize: '0.75rem',
      fontWeight: 600,
      letterSpacing: '0.5px',
      lineHeight: 2.5,
      textTransform: 'uppercase',
    },
    h1: {
      /* fontFamily: "'Plus Jakarta Sans', sans-serif", */
      fontFamily:
        '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"',
      fontWeight: 700,
      fontSize: '3.5rem',
      lineHeight: 1.2,
    },
    h2: {
      /* fontFamily: "'Plus Jakarta Sans', sans-serif", */
      fontFamily:
        '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"',
      fontWeight: 500,
      fontSize: '3rem',
      lineHeight: 1.2,
    },
    h3: {
      /* fontFamily: "'Plus Jakarta Sans', sans-serif", */
      fontFamily:
        '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"',
      fontWeight: 700,
      fontSize: '2.25rem',
      lineHeight: 1.2,
    },
    h4: {
      /* fontFamily: "'Plus Jakarta Sans', sans-serif", */
      fontFamily:
        '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"',
      fontWeight: 700,
      fontSize: '2rem',
      lineHeight: 1.2,
    },
    h5: {
      /* fontFamily: "'Plus Jakarta Sans', sans-serif", */
      fontFamily:
        '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"',
      fontWeight: 700,
      fontSize: '1.5rem',
      lineHeight: 1.2,
    },
    h6: {
      /* fontFamily: "'Plus Jakarta Sans', sans-serif", */
      fontFamily:
        '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"',
      fontWeight: 500,
      fontSize: '1rem',
      lineHeight: 1.2,
    },
  };
};
