import type { FC, ReactNode } from 'react';
import type { SxProps } from '@mui/system/styleFunctionSx';
import type { Theme } from '@mui/material/styles/createTheme';
import Chip from '@mui/material/Chip';
import { blue, green, indigo, purple, success, info, warning, error } from 'src/theme/colors';
import type { ColorPreset } from 'src/theme';
import type { PaletteColor } from '@mui/material/styles/createPalette';

interface SeverityPillProps {
  color?: ColorPreset;
  label: 'string';
}

export const SeverityPillTheme: FC<SeverityPillProps> = (props) => {
  const { color = blue.main, label = 'chip text', ...other } = props;

  return (
    <Chip
      label={label}
      sx={{
        alignItems: 'center',
        backgroundColor: blue.light,
        borderRadius: 12,
        color,
        cursor: 'default',
        display: 'inline-flex',
        flexGrow: 0,
        flexShrink: 0,
        fontFamily: (theme) => theme.typography.fontFamily,
        fontSize: (theme) => theme.typography.pxToRem(12),
        lineHeight: 1.667,
        fontWeight: 500,
        justifyContent: 'center',
        letterSpacing: 0.5,
        minWidth: 20,
        paddingLeft: (theme) => theme.spacing(1),
        paddingRight: (theme) => theme.spacing(1),
        whiteSpace: 'nowrap',
      }}
    />
  );
};
