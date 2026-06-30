import type { Theme } from '@mui/material/styles';

import type { ColorPreset } from '@/theme';
import { DIH_CHART_COLORS, DIH_COLORS } from '@/theme';
import { isDihColorPreset } from '@/theme/utils';

const DEFAULT_SERIES_COUNT = 4;

/** Additional DIH chart accents after the four primary series colours. */
const DIH_EXTENDED_CHART_COLORS = [
  DIH_COLORS.darkestTeal,
  DIH_COLORS.mutedSlate,
  DIH_COLORS.faintSlate,
  '#2B8C9E',
  '#6BC4CE',
  '#F7B04D',
  '#3DAE7A',
  DIH_COLORS.navy,
] as const;

function normalizeColor(color: string): string {
  return color.trim().toLowerCase();
}

function pickUniqueColors(pool: string[], count: number): string[] {
  const result: string[] = [];
  const seen = new Set<string>();

  for (const color of pool) {
    if (result.length >= count) break;

    const key = normalizeColor(color);
    if (seen.has(key)) continue;

    seen.add(key);
    result.push(color);
  }

  return result;
}

function getThemeExtendedChartColors(theme: Theme): string[] {
  const palette = theme.palette;

  return [
    palette.secondary.main,
    palette.error.main,
    palette.primary.dark,
    palette.primary.light,
    palette.info.dark,
    palette.info.light,
    palette.warning.dark,
    palette.warning.light,
    palette.success.dark,
    palette.success.light,
    palette.neutral?.[700],
    palette.neutral?.[500],
    palette.neutral?.[400],
  ].filter((color): color is string => Boolean(color));
}

/**
 * Theme-aware chart series colours.
 * - petrol (DIH): primary four brand accents, then extended DIH palette
 * - other presets: palette semantic colours, then light/dark/neutral variants
 * - never repeats a colour until the pool is exhausted
 */
export function getChartColors(
  theme: Theme,
  colorPreset?: ColorPreset,
  count: number = DEFAULT_SERIES_COUNT
): string[] {
  const safeCount = Math.max(count, 1);

  const base =
    isDihColorPreset(colorPreset)
      ? [...DIH_CHART_COLORS]
      : [
          theme.palette.primary.main,
          theme.palette.info.main,
          theme.palette.warning.main,
          theme.palette.success.main,
        ];

  const extended = isDihColorPreset(colorPreset) ? [...DIH_EXTENDED_CHART_COLORS] : getThemeExtendedChartColors(theme);

  const unique = pickUniqueColors([...base, ...extended], safeCount);

  if (unique.length >= safeCount) {
    return unique;
  }

  // Rare fallback when more series than curated pool — space hues without repeating.
  const fallback: string[] = [...unique];
  const seen = new Set(unique.map(normalizeColor));
  let hue = 205;

  while (fallback.length < safeCount) {
    const color = `hsl(${hue % 360}, 52%, 42%)`;
    const key = normalizeColor(color);

    if (!seen.has(key)) {
      seen.add(key);
      fallback.push(color);
    }

    hue += 37;
  }

  return fallback;
}
