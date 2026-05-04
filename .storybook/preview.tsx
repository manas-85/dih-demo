import type { Preview } from '@storybook/react';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { LicenseInfo } from '@mui/x-data-grid-premium';

import { createTheme } from '../src/theme';
import '../src/global.css';

LicenseInfo.setLicenseKey(
  '40152e4bab9720808dcad0a84ff3a116Tz0xMTkzMjEsRT0xNzg5OTQ4Nzk5MDAwLFM9cHJlbWl1bSxMTT1zdWJzY3JpcHRpb24sUFY9aW5pdGlhbCxLVj0y'
);

const storyTheme = createTheme({
  paletteMode: 'light',
  colorPreset: 'blue',
  contrast: 'normal',
  direction: 'ltr',
  responsiveFontSizes: true,
});

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
    nextjs: {
      appDirectory: true,
    },
  },
  decorators: [
    Story => (
      <ThemeProvider theme={storyTheme}>
        <CssBaseline />
        <Story />
      </ThemeProvider>
    ),
  ],
};

export default preview;
