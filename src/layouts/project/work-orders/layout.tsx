import React, { FC, ReactNode } from 'react';
import Box from '@mui/material/Box';
import { Card, Stack } from '@mui/material';

interface WorkOrderLayoutProps {
  children: ReactNode;
}

export const WorkOrdersLayout: FC<WorkOrderLayoutProps> = (props) => {
  const { children } = props;
  return (
    <Stack direction="row">
      <Box sx={{ py: 3, flex: 1 }}>
        <Card>{children}</Card>
      </Box>
    </Stack>
  );
};
