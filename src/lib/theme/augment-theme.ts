import { createTheme, ThemeOptions } from '@mui/material/styles';

// Exact typography from FFApp-mono with dynamic font size support
const createTypography = (fontSize = 'Medium') => {
  const baseFontSizeBody1 = 1;
  const baseFontSizeBody2 = 0.875;
  const baseFontSizeSubtitle1 = 1;
  const baseFontSizeSubtitle2 = 0.875;
  let fontSizeAdjustment = 0;

  if (fontSize === 'Small') {
    fontSizeAdjustment = -0.125;
  } else if (fontSize === 'Medium') {
    fontSizeAdjustment = 0;
  } else if (fontSize === 'Large') {
    fontSizeAdjustment = 0.125;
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
      fontSize: `${baseFontSizeBody2 + fontSizeAdjustment}rem`,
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
      fontSize: `${baseFontSizeSubtitle2 + fontSizeAdjustment}rem`,
      fontWeight: 500,
      lineHeight: 1.57,
    },
    overline: {
      fontSize: '0.75rem',
      fontWeight: 600,
      letterSpacing: '0.5px',
      lineHeight: 2.5,
      textTransform: 'uppercase' as const,
    },
    h1: {
      fontFamily:
        '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"',
      fontWeight: 700,
      fontSize: '3.5rem',
      lineHeight: 1.2,
    },
    h2: {
      fontFamily:
        '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"',
      fontWeight: 500,
      fontSize: '3rem', // Base size from FFApp-mono
      lineHeight: 1.2,
    },
    h3: {
      fontFamily:
        '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"',
      fontWeight: 700,
      fontSize: '2.25rem',
      lineHeight: 1.2,
    },
    h4: {
      fontFamily:
        '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"',
      fontWeight: 700,
      fontSize: '2rem',
      lineHeight: 1.2,
    },
    h5: {
      fontFamily:
        '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"',
      fontWeight: 700,
      fontSize: '1.5rem',
      lineHeight: 1.2,
    },
    h6: {
      fontFamily:
        '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"',
      fontWeight: 500,
      fontSize: '1rem',
      lineHeight: 1.2,
    },
  };
};

export const createAugmentTheme = () => {
  const fontSize =
    typeof localStorage !== 'undefined' ? localStorage.getItem('fontSize') || 'Medium' : 'Medium';

  const baseOptions: ThemeOptions = {
    breakpoints: {
      values: {
        xs: 0,
        sm: 600,
        md: 900,
        lg: 1200,
        xl: 1440,
      },
    },
    shape: {
      borderRadius: 8,
    },
    typography: createTypography(fontSize),
    palette: {
      mode: 'light',
      primary: {
        main: '#6E0028', // Claret main color
        light: '#E6B3C0', // Claret light color
        dark: '#4A001B', // Claret dark color
        contrastText: '#FFFFFF',
      },
      secondary: {
        main: '#820064', // Byzantium color as secondary
        light: '#E6B3D1',
        dark: '#5A0045',
        contrastText: '#FFFFFF',
      },
      background: {
        default: '#ffffff',
        paper: '#ffffff',
      },
      text: {
        primary: 'rgba(0, 0, 0, 0.87)',
        secondary: 'rgba(0, 0, 0, 0.6)',
        disabled: 'rgba(0, 0, 0, 0.38)',
      },
    },
  };

  const theme = createTheme(baseOptions);

  // Override h2 exactly like in FFApp-mono
  theme.typography.h2 = {
    fontSize: 20,
  };

  return theme;
};
