import React, { FC } from 'react';
import Stack from '@mui/material/Stack';
import { Typography } from '@mui/material';

interface NavInfoProps {
  title?: React.ReactNode;
  subTitle?: string;
}

const NavInfo: FC<NavInfoProps> = ({ title = 'AI Wizard', subTitle }) => (
  <Stack direction="column" alignItems="center">
    <Typography variant="h5" color="text.primary" textTransform="capitalize">
      {title}
    </Typography>
    {subTitle && (
      <Typography variant="body2" color="text.secondary">
        {subTitle}
      </Typography>
    )}
  </Stack>
);

export default NavInfo;
