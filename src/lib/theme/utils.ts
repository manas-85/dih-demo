import type { PaletteColor } from '@mui/material/styles/createPalette';

import type { ColorPreset } from '.';
import { 
  // blue, 
  // green, 
  // indigo, 
  // purple, 
  // pink, 
  byzantium, 
  dogwoodRose, 
  claret, 
  // spaceCadet, 
  // gold, 
  // timberwolf 
} from './colors';

export const getPrimary = (preset?: ColorPreset): PaletteColor => {
  switch (preset) {
    // case 'blue':
    //   return blue;
    // case 'green':
    //   return green;
    // case 'indigo':
    //   return indigo;
    // case 'pink':
    //   return pink;
    // case 'purple':
    //   return purple;
    case 'byzantium':
      return byzantium;
    case 'dogwoodRose':
      return dogwoodRose;
    case 'claret':
      return claret;
    // case 'spaceCadet':
    //   return spaceCadet;
    // case 'gold':
    //   return gold;
    // case 'timberwolf':
    //   return timberwolf;
    default:
      console.error(
        'Invalid color preset, accepted values: "blue", "green", "indigo", "pink", "purple", "byzantium", "dogwoodRose", "claret", "spaceCadet", "gold", or "timberwolf".'
      );
      return byzantium;
  }
};
