'use client';

import { ReactNode, useMemo } from 'react';
import { ThemeProvider as MUIThemeProvider, CssBaseline } from '@mui/material';
import { createAppTheme } from '@/lib/theme/mui-theme';
import { useTheme } from '@/lib/stores/app-store';

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const themeMode = useTheme();
  
  const theme = useMemo(() => createAppTheme(themeMode), [themeMode]);

  return (
    <MUIThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </MUIThemeProvider>
  );
}