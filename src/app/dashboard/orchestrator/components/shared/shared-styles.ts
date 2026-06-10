import { alpha, type Theme } from '@mui/material';
import type { SxProps } from '@mui/system';
import { fluid } from '@/lib/utils/fluid';

export const cardWrapperSx = (theme: Theme): SxProps<Theme> => ({
  mt: 1.5,
  borderRadius: { xs: 2, sm: 2.5 },
  border: `1px solid ${alpha(theme.palette.divider, 0.8)}`,
  overflow: 'hidden',
  background: theme.palette.background.paper,
  maxWidth: '100%',
});

export const tableHeaderCellSx = (theme: Theme): SxProps<Theme> => ({
  fontWeight: 700,
  fontSize: fluid.font(12, 14),
  color: theme.palette.text.secondary,
  textTransform: 'uppercase',
  letterSpacing: 0.5,
  borderBottom: `2px solid ${theme.palette.divider}`,
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  py: 1,
});

export const scrollbarSx = (theme: Theme): SxProps<Theme> => ({
  '&::-webkit-scrollbar': { width: 6 },
  '&::-webkit-scrollbar-thumb': {
    borderRadius: 3,
    background: alpha(theme.palette.text.primary, 0.18),
    '&:hover': { background: alpha(theme.palette.text.primary, 0.32) },
  },
  '&::-webkit-scrollbar-track': { background: 'transparent' },
  scrollbarWidth: 'thin',
  scrollbarColor: `${alpha(theme.palette.text.primary, 0.18)} transparent`,
});
