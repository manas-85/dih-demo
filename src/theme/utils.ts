import type { PaletteColor } from '@mui/material/styles/createPalette';

import type { ColorPreset } from '.';
import {
  byzantium,
  claret,
  dihDarkestTeal,
  dihNavy,
  dihTeal,
  dogwoodRose,
  petrol,
} from './colors';

/** DIH brand primary presets from the colour palette guidelines. */
export const DIH_COLOR_PRESETS = ['petrol', 'dihTeal', 'dihNavy', 'dihDarkestTeal'] as const;

export type DihColorPreset = (typeof DIH_COLOR_PRESETS)[number];

export const isDihColorPreset = (preset?: ColorPreset): preset is DihColorPreset =>
  DIH_COLOR_PRESETS.includes(preset as DihColorPreset);

export const getPrimary = (preset?: ColorPreset): PaletteColor => {
  switch (preset) {
    case 'byzantium':
      return byzantium;
    case 'dogwoodRose':
      return dogwoodRose;
    case 'claret':
      return claret;
    case 'petrol':
      return petrol;
    case 'dihTeal':
      return dihTeal;
    case 'dihNavy':
      return dihNavy;
    case 'dihDarkestTeal':
      return dihDarkestTeal;
    default:
      console.error(
        'Invalid color preset, accepted DIH values: "petrol", "dihTeal", "dihNavy", "dihDarkestTeal".'
      );
      return petrol;
  }
};
