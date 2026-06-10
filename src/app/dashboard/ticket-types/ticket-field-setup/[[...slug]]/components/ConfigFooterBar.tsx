import Stack from '@mui/material/Stack';
import type { ReactNode } from 'react';

interface ConfigFooterBarProps {
  children: ReactNode;
}

export const ConfigFooterBar = ({ children }: ConfigFooterBarProps) => (
  <Stack
    direction='row'
    justifyContent='flex-end'
    gap={2}
    sx={{
      position: { xs: 'fixed', sm: 'sticky' },
      bottom: 0,
      left: { xs: 0, sm: 'auto' },
      right: { xs: 0, sm: 'auto' },
      zIndex: { xs: 1200, sm: 10 },
      bgcolor: { xs: 'background.paper', sm: 'transparent' },
      boxShadow: { xs: '0 -2px 8px rgba(0,0,0,0.15)', sm: 'none' },
      borderRadius: { xs: 0, sm: '12px' },
      px: 2,
      py: 1,
      mt: 0,
    }}
  >
    {children}
  </Stack>
);
