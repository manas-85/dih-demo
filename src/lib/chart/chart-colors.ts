import type { Theme } from '@mui/material/styles';

import type { ColorPreset } from '@/theme';
import { DIH_CHART_COLORS } from '@/theme';

const DEFAULT_SERIES_COUNT = 4;

/**
 * Theme-aware chart series colours.
 * - petrol (DIH): fixed Petrol → Teal → Orange → Green order
 * - other presets: primary + info + warning + success from the active MUI palette
 */
export function getChartColors(
  theme: Theme,
  colorPreset?: ColorPreset,
  count: number = DEFAULT_SERIES_COUNT
): string[] {
  const base =
    colorPreset === 'petrol'
      ? [...DIH_CHART_COLORS]
      : [
          theme.palette.primary.main,
          theme.palette.info.main,
          theme.palette.warning.main,
          theme.palette.success.main,
        ];

  return Array.from({ length: Math.max(count, 1) }, (_, index) => base[index % base.length]);
}
