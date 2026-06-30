'use client';

import type { FC } from 'react';
import { Box, useTheme } from '@mui/material';

import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import { EXECUTIVE_DASHBOARD_TYPOGRAPHY } from './tokens';

const taglineBaseSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.pageTagline,
  fontWeight: 700,
  letterSpacing: '0.14em',
  lineHeight: 1.4,
  textTransform: 'uppercase',
  whiteSpace: 'nowrap',
} as const;

/** Split-color tagline — placed above the executive sidebar widgets. */
export const DashboardHomeTagline: FC = () => {
  const theme = useTheme();

  return (
    <Box
      aria-label='AI assists, a human decides'
      component='p'
      sx={{
        ...taglineBaseSx,
        m: 0,
        mb: -0.5,
        textAlign: 'right',
      }}
    >
      <Box component='span' sx={{ color: 'secondary.main' }}>
        AI ASSISTS
      </Box>
      <Box component='span' sx={{ color: 'text.secondary', mx: 0.75 }}>
        ·
      </Box>
      <Box component='span' sx={{ color: theme.palette.mode === 'dark' ? 'text.primary' : 'text.secondary' }}>
        A HUMAN DECIDES
      </Box>
    </Box>
  );
};
