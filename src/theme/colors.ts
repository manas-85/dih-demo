import { alpha } from '@mui/system/colorManipulator';
import type { ColorRange, PaletteColor } from '@mui/material/styles/createPalette';

const withAlphas = (color: PaletteColor): PaletteColor => {
  return {
    ...color,
    alpha4: alpha(color.main, 0.04),
    alpha8: alpha(color.main, 0.08),
    alpha12: alpha(color.main, 0.12),
    alpha30: alpha(color.main, 0.3),
    alpha50: alpha(color.main, 0.5),
  };
};

export const neutral: ColorRange = {
  50: '#F8F9FA',
  100: '#F3F4F6',
  200: '#E5E7EB',
  300: '#D2D6DB',
  400: '#9DA4AE',
  500: '#6C737F',
  600: '#4D5761',
  700: '#2F3746',
  800: '#1C2536',
  900: '#111927',
};

export const blue = withAlphas({
  lightest: '#F5F8FF',
  light: '#EBEFFF',
  main: '#2970FF',
  dark: '#004EEB',
  darkest: '#00359E',
  contrastText: '#FFFFFF',
});

// export const green = withAlphas({
//   lightest: '#F6FEF9',
//   light: '#EDFCF2',
//   main: '#16B364',
//   dark: '#087443',
//   darkest: '#084C2E',
//   contrastText: '#FFFFFF',
// });

export const indigo = withAlphas({
  lightest: '#F5F7FF',
  light: '#EBEEFE',
  main: '#6366F1',
  dark: '#4338CA',
  darkest: '#312E81',
  contrastText: '#FFFFFF',
});

export const purple = withAlphas({
  lightest: '#F9F5FF',
  light: '#F4EBFF',
  main: '#9E77ED',
  dark: '#6941C6',
  darkest: '#42307D',
  contrastText: '#FFFFFF',
});

// export const pink = withAlphas({
//   lightest: '#FFE5E8',
//   light: '#FC8EAC',
//   main: '#A94064',
//   dark: '#D60E7A',
//   darkest: '#A50B5E',
//   contrastText: '#FFFFFF',
// });

// Augment Brand Colors
export const claret = withAlphas({
  lightest: '#F5E8EB',
  light: '#E6B3C0',
  main: '#6E0028',
  dark: '#4A001B',
  darkest: '#2D0010',
  contrastText: '#FFFFFF',
});

export const byzantium = withAlphas({
  lightest: '#F5E8F0',
  light: '#E6B3D1',
  main: '#820064',
  dark: '#5A0045',
  darkest: '#330028',
  contrastText: '#FFFFFF',
});

export const dogwoodRose = withAlphas({
  lightest: '#FCE8F0',
  light: '#F8B3D1',
  main: '#DC0069',
  dark: '#9A0048',
  darkest: '#5A002A',
  contrastText: '#FFFFFF',
});

// DIH brand palette (Digital Infrastructure Holdings)
export const petrol = withAlphas({
  lightest: '#E6F0F4',
  light: '#4D8FA3',
  main: '#005677',
  dark: '#003D52',
  darkest: '#002A38',
  contrastText: '#FFFFFF',
});

export const dihTeal = withAlphas({
  lightest: '#EBF9FA',
  light: '#7DD4DC',
  main: '#3AC1CD',
  dark: '#2FB0BC',
  darkest: '#1A8A94',
  contrastText: '#FFFFFF',
});

export const dihNavy = withAlphas({
  lightest: '#F1F5F9',
  light: '#64748B',
  main: '#1E293B',
  dark: '#0F172A',
  darkest: '#020617',
  contrastText: '#FFFFFF',
});

export const dihDarkestTeal = withAlphas({
  lightest: '#E6F0F4',
  light: '#4D8FA3',
  main: '#003D52',
  dark: '#002A38',
  darkest: '#001A24',
  contrastText: '#FFFFFF',
});

export const dihForestGreen = withAlphas({
  lightest: '#E8F5EF',
  light: '#5CB88A',
  main: '#1A8A5C',
  dark: '#146B47',
  darkest: '#0D4A31',
  contrastText: '#FFFFFF',
});

export const dihOrange = withAlphas({
  lightest: '#FEF6E8',
  light: '#FBC56E',
  main: '#F99C24',
  dark: '#C47A1A',
  darkest: '#8F5812',
  contrastText: '#FFFFFF',
});

/** DIH neutral scale mapped to MUI ColorRange */
export const dihNeutral: ColorRange = {
  50: '#F7F9FC',
  100: '#E8ECF1',
  200: '#E2E8F0',
  300: '#CBD5E1',
  400: '#8896A6',
  500: '#64748B',
  600: '#475569',
  700: '#334155',
  800: '#1E293B',
  900: '#0F172A',
};

// export const timberwolf = withAlphas({
//   lightest: '#FDFCFC',
//   light: '#F5F0F0',
//   main: '#EBDCDC',
//   dark: '#A39999',
//   darkest: '#5C5555',
//   contrastText: '#2D2850',
// });

// export const spaceCadet = withAlphas({
//   lightest: '#F0F0F3',
//   light: '#C7C5D1',
//   main: '#2D2850',
//   dark: '#1F1B37',
//   darkest: '#120F1F',
//   contrastText: '#FFFFFF',
// });

// export const gold = withAlphas({
//   lightest: '#FFFDF0',
//   light: '#FFF4B3',
//   main: '#FFD200',
//   dark: '#B39300',
//   darkest: '#665500',
//   contrastText: '#2D2850',
// });

export const success = withAlphas({
  lightest: '#F0FDF9',
  light: '#3FC79A',
  main: '#10B981',
  dark: '#0B815A',
  darkest: '#134E48',
  contrastText: '#FFFFFF',
});

// Export green as an alias for success
export const green = success;

export const info = withAlphas({
  lightest: '#ECFDFF',
  light: '#CFF9FE',
  main: '#06AED4',
  dark: '#0E7090',
  darkest: '#164C63',
  contrastText: '#FFFFFF',
});

export const warning = withAlphas({
  lightest: '#FFFAEB',
  light: '#FEF0C7',
  main: '#F79009',
  dark: '#B54708',
  darkest: '#7A2E0E',
  contrastText: '#FFFFFF',
});

export const error = withAlphas({
  lightest: '#FEF3F2',
  light: '#FEE4E2',
  main: '#F04438',
  dark: '#B42318',
  darkest: '#7A271A',
  contrastText: '#FFFFFF',
});
