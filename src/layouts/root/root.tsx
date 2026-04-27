'use client';

import type { FC, ReactNode } from 'react';
import { useMemo, useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import { NextAppDirEmotionCacheProvider } from 'tss-react/next/appDir';
import Cookies from 'js-cookie';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
// MUI X Premium - Commented out due to expired license
// import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
// import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { UiProvider } from 'src/providers//ui';
import { UnsavedChangesProvider } from 'src/providers/unsaved-changes';
import { QueryProvider } from 'src/providers/query-provider';

// Initialize i18n
import 'src/locales/i18n';

import { RTL } from 'src/components/rtl';
import { SplashScreen } from 'src/components/splash-screen';
import { SettingsButton } from 'src/components/settings/settings-button';
import { SettingsDrawer } from 'src/components/settings/settings-drawer';
import { Toaster } from 'src/components/toaster';
import { gtmConfig } from 'src/config';
import { AuthConsumer, AuthProvider } from 'src/providers/auth/jwt';
import { NotificationProvider } from 'src/providers/notifications';
import { SettingsConsumer, SettingsProvider } from 'src/providers/settings';
import { useAnalytics } from 'src/lib/hooks/use-analytics';
import { createTheme } from 'src/theme';
import type { Settings } from 'src/types/settings';
import { CustomSnackbar } from 'src/sections/components/custom-snackbar/custom-snackbar';
import { AuthInitializer } from 'src/components/auth-initializer';
import { CookieInitializer } from 'src/components/cookie-initializer';
import { PasswordExpiryManager } from 'src/components/password-expiry-manager';
import { PasswordExpiryGuard } from 'src/components/guards/password-expiry-guard';

const SETTINGS_STORAGE_KEY = 'app.settings';

const resetSettings = (): void => {
  try {
    Cookies.remove(SETTINGS_STORAGE_KEY, { path: '/' });
    window.location.reload();
  } catch (err) {
    console.error(err);
  }
};

const updateSettings = (settings: Settings): void => {
  try {
    Cookies.set(SETTINGS_STORAGE_KEY, JSON.stringify(settings), { path: '/' });
    // Removed window.location.reload() - theme updates automatically now
  } catch (err) {
    console.error(err);
  }
};

interface LayoutProps {
  children: ReactNode;
  settings?: Settings;
}

interface ThemeWrapperProps {
  settings: Settings & {
    isCustom: boolean;
    handleDrawerClose: () => void;
    handleReset: () => void;
    handleUpdate: (settings: Settings) => void;
    openDrawer: boolean;
  };
  auth: { isInitialized: boolean };
  children: ReactNode;
}

const ThemeWrapper: FC<ThemeWrapperProps> = ({ settings, auth, children }) => {
  // Track the OS-level color scheme so paletteMode === 'system' can follow it.
  const [systemPaletteMode, setSystemPaletteMode] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setSystemPaletteMode(mediaQuery.matches ? 'dark' : 'light');
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemPaletteMode(event.matches ? 'dark' : 'light');
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const resolvedPaletteMode: 'light' | 'dark' =
    settings.paletteMode === 'system'
      ? systemPaletteMode
      : settings.paletteMode === 'dark'
        ? 'dark'
        : 'light';

  const themeRef = useRef(
    createTheme({
      colorPreset: settings.colorPreset,
      contrast: settings.contrast,
      direction: settings.direction,
      paletteMode: resolvedPaletteMode,
      responsiveFontSizes: settings.responsiveFontSizes,
    })
  );

  const theme = useMemo(() => {
    const newTheme = createTheme({
      colorPreset: settings.colorPreset,
      contrast: settings.contrast,
      direction: settings.direction,
      paletteMode: resolvedPaletteMode,
      responsiveFontSizes: settings.responsiveFontSizes,
    });
    themeRef.current = newTheme;
    return newTheme;
  }, [settings.colorPreset, settings.contrast, settings.direction, resolvedPaletteMode, settings.responsiveFontSizes]);

  // Update CSS custom properties for immediate theme changes
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;

    // Update CSS custom properties for smooth theme transitions
    root.style.setProperty('--nav-scrollbar-color', theme.palette.divider);
    root.style.setProperty('--background-color', theme.palette.background.default);
    root.style.setProperty('--text-color', theme.palette.text.primary);
    root.style.setProperty('--paper-color', theme.palette.background.paper);
    root.style.setProperty('--primary-color', theme.palette.primary.main);
    root.style.setProperty('--secondary-color', theme.palette.text.secondary);
    root.style.setProperty('--contrast-mode', settings.contrast || 'high');
    // Add primary color variants CSS variables if available
    if (theme.palette.primary.lightest) {
      root.style.setProperty('--mui-palette-primary-lightest', theme.palette.primary.lightest);
    }
    if (theme.palette.primary.light) {
      root.style.setProperty('--mui-palette-primary-light', theme.palette.primary.light);
    }
    if (theme.palette.primary.dark) {
      root.style.setProperty('--mui-palette-primary-dark', theme.palette.primary.dark);
    }
    if (theme.palette.primary.darkest) {
      root.style.setProperty('--mui-palette-primary-darkest', theme.palette.primary.darkest);
    }
    // Add light mode hover color with opacity (using primary.light with 31.5% opacity)
    if (theme.palette.primary.light) {
      // Convert hex to rgb for rgba usage
      const hex = theme.palette.primary.light.replace('#', '');
      const r = parseInt(hex.substring(0, 2), 16);
      const g = parseInt(hex.substring(2, 4), 16);
      const b = parseInt(hex.substring(4, 6), 16);
      root.style.setProperty('--mui-palette-primary-light-hover', `rgba(${r}, ${g}, ${b}, 0.315)`);
    }
    // Add dark mode hover color with opacity (using primary.dark with 12% opacity)
    if (theme.palette.primary.dark) {
      // Convert hex to rgb for rgba usage
      const hex = theme.palette.primary.dark.replace('#', '');
      const r = parseInt(hex.substring(0, 2), 16);
      const g = parseInt(hex.substring(2, 4), 16);
      const b = parseInt(hex.substring(4, 6), 16);
      root.style.setProperty('--mui-palette-primary-dark-hover', `rgba(${r}, ${g}, ${b}, 0.12)`);
    }
    // Add primary.alpha12 if available (for light mode hover)
    if ((theme.palette.primary as any).alpha12) {
      root.style.setProperty('--mui-palette-primary-alpha12', (theme.palette.primary as any).alpha12);
    }
    // Add theme mode CSS variable
    root.style.setProperty('--theme-mode', theme.palette.mode);
    // Add background and text colors for tables
    root.style.setProperty('--table-background', theme.palette.background.paper);
    root.style.setProperty('--table-header-background', theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#fafafa');
    root.style.setProperty('--table-text-color', theme.palette.text.primary);
    root.style.setProperty('--table-border-color', theme.palette.divider);

    // Add smooth transitions for theme changes
    root.style.setProperty('--theme-transition', 'all 0.2s ease-in-out');

    // Force body background update
    body.style.backgroundColor = theme.palette.background.default;
    body.style.color = theme.palette.text.primary;

    // Update data attribute for theme tracking
    root.setAttribute('data-theme', `${resolvedPaletteMode}-${settings.colorPreset}-${settings.contrast}`);

    // Update specific elements that might not be using theme context
    const elementsToUpdate = document.querySelectorAll('[data-theme-aware]');
    elementsToUpdate.forEach(element => {
      if (element instanceof HTMLElement) {
        element.style.setProperty('--primary-color', theme.palette.primary.main);
        element.style.setProperty('--background-color', theme.palette.background.default);
        element.style.setProperty('--text-color', theme.palette.text.primary);
      }
    });

    // Dispatch a custom event to notify components of theme change
    const themeChangeEvent = new CustomEvent('themeChanged', {
      detail: {
        paletteMode: resolvedPaletteMode,
        colorPreset: settings.colorPreset,
        contrast: settings.contrast,
        theme,
      },
    });
    window.dispatchEvent(themeChangeEvent);
  }, [theme, resolvedPaletteMode, settings.colorPreset, settings.contrast]);

  // Prevent guards from redirecting
  const showSlashScreen = !auth.isInitialized;

  return (
    <ThemeProvider theme={theme}>
      <RTL direction={settings.direction}>
        <CssBaseline />
        {showSlashScreen ? (
          <SplashScreen />
        ) : (
          <PasswordExpiryGuard>
            {children}
            {/* <SettingsButton onClick={settings.handleDrawerOpen} /> */}
            <SettingsDrawer
              canReset={settings.isCustom}
              onClose={settings.handleDrawerClose}
              onReset={settings.handleReset}
              onUpdate={settings.handleUpdate}
              open={settings.openDrawer}
              values={{
                colorPreset: settings.colorPreset,
                contrast: settings.contrast,
                direction: settings.direction,
                paletteMode: settings.paletteMode,
                responsiveFontSizes: settings.responsiveFontSizes,
                stretch: settings.stretch,
                layout: settings.layout,
                navColor: settings.navColor,
              }}
            />
          </PasswordExpiryGuard>
        )}
        <Toaster />
        <CustomSnackbar />
        <PasswordExpiryManager />
      </RTL>
    </ThemeProvider>
  );
};

export const Layout: FC<LayoutProps> = (props: LayoutProps) => {
  const { children, settings } = props;

  //useAnalytics(gtmConfig);

  return (
    <NextAppDirEmotionCacheProvider options={{ key: 'css' }}>
      <QueryProvider>
        <UiProvider>
          <UnsavedChangesProvider>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <AuthProvider>
            <AuthInitializer />
            <CookieInitializer />
            <AuthConsumer>
              {auth => {
                return (
                  <NotificationProvider>
                    <SettingsProvider onReset={resetSettings} onUpdate={updateSettings} settings={settings}>
                      <SettingsConsumer>{settings => <ThemeWrapper settings={settings} auth={auth} children={children} />}</SettingsConsumer>
                    </SettingsProvider>
                  </NotificationProvider>
                );
              }}
            </AuthConsumer>
          </AuthProvider>
            </LocalizationProvider>
          </UnsavedChangesProvider>
        </UiProvider>
      </QueryProvider>
    </NextAppDirEmotionCacheProvider>
  );
};
