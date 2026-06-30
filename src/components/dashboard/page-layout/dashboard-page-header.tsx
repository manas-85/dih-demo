'use client';

import type { FC, ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';

import {
  dashboardPageSubtitleSx,
  dashboardPageTitleSx,
} from './tokens';

export interface DashboardPageHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  tagline?: ReactNode;
  actions?: ReactNode;
}

export const DashboardPageHeader: FC<DashboardPageHeaderProps> = ({
  title,
  subtitle,
  tagline,
  actions,
}) => (
  <Stack spacing={0}>
    <Stack
      direction={{ xs: 'column', md: 'row' }}
      alignItems={{ xs: 'flex-start', md: 'flex-start' }}
      justifyContent='space-between'
      spacing={{ xs: 1, md: 2 }}
    >
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography component='h1' sx={dashboardPageTitleSx}>
          {title}
        </Typography>
        {subtitle ? (
          <Typography component='p' sx={dashboardPageSubtitleSx}>
            {subtitle}
          </Typography>
        ) : null}
      </Box>
      {tagline ? (
        <Box sx={{ flexShrink: 0, pt: { md: 0.35 }, width: { xs: '100%', md: 'auto' } }}>{tagline}</Box>
      ) : null}
      {actions ? <Box sx={{ flexShrink: 0 }}>{actions}</Box> : null}
    </Stack>
  </Stack>
);
