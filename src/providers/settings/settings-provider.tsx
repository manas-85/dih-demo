import type { FC, ReactNode } from 'react';
import { useCallback, useMemo, useState } from 'react';
// Simple deep equality check for settings objects
const isDeepEqual = (obj1: any, obj2: any): boolean => {
  if (obj1 === obj2) return true;
  
  if (obj1 == null || obj2 == null) return false;
  
  if (typeof obj1 !== 'object' || typeof obj2 !== 'object') return false;
  
  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);
  
  if (keys1.length !== keys2.length) return false;
  
  for (let key of keys1) {
    if (!keys2.includes(key)) return false;
    if (!isDeepEqual(obj1[key], obj2[key])) return false;
  }
  
  return true;
};

import type { Settings } from 'src/types/settings';
import { DIH_COLOR_PRESETS } from 'src/theme/utils';

import type { State } from './settings-context';
import { defaultSettings, initialState, SettingsContext } from './settings-context';

interface SettingsProviderProps {
  children?: ReactNode;
  onReset?: () => void;
  onUpdate?: (settings: Settings) => void;
  settings?: Settings;
}

const normalizeSettings = (settings: Settings): Settings => {
  const preset = settings.colorPreset;
  const isDihPreset =
    preset && DIH_COLOR_PRESETS.includes(preset as (typeof DIH_COLOR_PRESETS)[number]);

  if (isDihPreset) {
    return {
      ...settings,
      navColor:
        !settings.navColor || settings.navColor === 'blend-in' || settings.navColor === 'evident'
          ? 'dih'
          : settings.navColor,
    };
  }

  if (preset) {
    return settings;
  }

  return {
    ...settings,
    colorPreset: 'petrol',
    navColor:
      !settings.navColor || settings.navColor === 'blend-in' || settings.navColor === 'evident'
        ? 'dih'
        : settings.navColor,
  };
};

export const SettingsProvider: FC<SettingsProviderProps> = (props) => {
  const { children, onReset = () => {}, onUpdate = () => {}, settings: initialSettings } = props;
  const [state, setState] = useState<State>(initialState);
  
  // Make settings reactive by using state instead of useMemo
  const [settings, setSettings] = useState<Settings>(() =>
    normalizeSettings({
      ...defaultSettings,
      ...initialSettings,
    })
  );

  const handleUpdate = useCallback(
    (newSettings: Settings): void => {
      // Use functional update to avoid stale closure issues
      setSettings((prevSettings) => {
        const updatedSettings = normalizeSettings({
          ...prevSettings,
          ...newSettings,
        });
        
        // Call the parent onUpdate (which saves to cookies) with the updated settings
        onUpdate(updatedSettings);
        
        return updatedSettings;
      });
    },
    [onUpdate] // Remove settings from dependency array to avoid stale closures
  );

  const handleDrawerOpen = useCallback(() => {
    setState((prevState) => ({
      ...prevState,
      openDrawer: true,
    }));
  }, []);

  const handleDrawerClose = useCallback(() => {
    setState((prevState) => ({
      ...prevState,
      openDrawer: false,
    }));
  }, []);

  const isCustom = useMemo(() => {
    return !isDeepEqual(defaultSettings, {
      colorPreset: settings.colorPreset,
      contrast: settings.contrast,
      direction: settings.direction,
      layout: settings.layout,
      navColor: settings.navColor,
      paletteMode: settings.paletteMode,
      responsiveFontSizes: settings.responsiveFontSizes,
      stretch: settings.stretch,
    });
  }, [settings]);

  return (
    <SettingsContext.Provider
      value={{
        ...settings,
        ...state,
        handleDrawerClose,
        handleDrawerOpen,
        handleReset: onReset,
        handleUpdate,
        isCustom,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};
