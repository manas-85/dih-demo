import { Box } from '@mui/material';
import React, { FC, PropsWithChildren } from 'react';

export const Layout: FC<PropsWithChildren> = ({ children }) => {
  return <Box sx={{ px: 2, pb: 2 }}>{children}</Box>;
};
