import type { FC, ReactNode } from 'react';
import Box from '@mui/material/Box';

import { DIH_NAV_COLORS } from './dih-nav-theme';

type NavBadgeVariant = 'count' | 'muted' | 'status' | 'accent';

interface NavBadgeProps {
  variant?: NavBadgeVariant;
  children: ReactNode;
}

const variantStyles: Record<NavBadgeVariant, Record<string, string | number>> = {
  count: {
    bgcolor: DIH_NAV_COLORS.badgeAmber,
    color: DIH_NAV_COLORS.badgeAmberText,
    borderRadius: '999px',
    minWidth: 20,
    height: 20,
    fontSize: 11,
    fontWeight: 700,
    px: 0.75,
  },
  muted: {
    bgcolor: 'rgba(148, 163, 184, 0.18)',
    color: '#94A3B8',
    borderRadius: '999px',
    minWidth: 20,
    height: 20,
    fontSize: 11,
    fontWeight: 600,
    px: 0.75,
  },
  status: {
    bgcolor: 'rgba(148, 163, 184, 0.15)',
    color: '#94A3B8',
    borderRadius: '4px',
    fontSize: 10,
    fontWeight: 700,
    px: 0.75,
    py: 0.25,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  accent: {
    bgcolor: 'rgba(58, 193, 205, 0.18)',
    color: DIH_NAV_COLORS.accentBar,
    borderRadius: '4px',
    fontSize: 10,
    fontWeight: 700,
    px: 0.75,
    py: 0.25,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
};

export const NavBadge: FC<NavBadgeProps> = ({ variant = 'count', children }) => (
  <Box
    component="span"
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      lineHeight: 1,
      flexShrink: 0,
      fontFamily: 'Arial, Helvetica, sans-serif',
      ...variantStyles[variant],
    }}
  >
    {children}
  </Box>
);
