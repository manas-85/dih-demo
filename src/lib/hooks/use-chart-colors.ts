import { useMemo } from 'react';
import { useTheme } from '@mui/material/styles';

import { getChartColors } from '@/lib/chart/chart-colors';
import { useSettings } from '@/lib/hooks/use-settings';

/**
 * Returns chart series colours for the active colour preset.
 * DIH (petrol) uses the fixed accent sequence; other presets use palette tokens.
 */
export function useChartColors(count: number = 4): string[] {
  const theme = useTheme();
  const { colorPreset } = useSettings();

  return useMemo(
    () => getChartColors(theme, colorPreset, count),
    [
      theme,
      colorPreset,
      count,
      theme.palette.primary.main,
      theme.palette.info.main,
      theme.palette.warning.main,
      theme.palette.success.main,
    ]
  );
}

/** @deprecated Use useChartColors */
export { useChartColors as useDihChartColors };
