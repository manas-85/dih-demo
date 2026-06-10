'use client';

import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';

export function SectionLoading() {
  return (
    <Box
      sx={{
        display: 'flex',
        height: 'calc(100dvh - 146px)',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <CircularProgress />
    </Box>
  );
}
