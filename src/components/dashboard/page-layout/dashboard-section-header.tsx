'use client';

import type { FC, ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';

import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import { dashboardSectionTitleSx, dashboardSidebarSectionTitleSx, EXECUTIVE_DASHBOARD_TYPOGRAPHY } from './tokens';

const sectionMetaSx = {
  color: 'text.secondary',
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
  fontWeight: 400,
  lineHeight: 1.5,
} as const;

export interface DashboardSectionHeaderProps {
  title: ReactNode;
  meta?: ReactNode;
  description?: ReactNode;
  /** `accent` = orange (default); `petrol` = dark blue section labels above cards */
  titleTone?: 'accent' | 'petrol';
}

export const DashboardSectionHeader: FC<DashboardSectionHeaderProps> = ({
  title,
  meta,
  description,
  titleTone = 'accent',
}) => (
  <Stack
    alignItems={{ xs: 'flex-start', sm: 'center' }}
    direction='row'
    flexWrap={{ xs: 'wrap', sm: 'nowrap' }}
    gap={{ xs: 0.5, sm: 1.25 }}
    useFlexGap
  >
    <Typography
      component='h2'
      sx={{
        ...(titleTone === 'petrol' ? dashboardSidebarSectionTitleSx : dashboardSectionTitleSx),
        flexShrink: 0,
      }}
    >
      {title}
    </Typography>
    {meta ? <Typography sx={sectionMetaSx}>{meta}</Typography> : null}
    {description ? <Typography sx={sectionMetaSx}>{description}</Typography> : null}
  </Stack>
);

/** Inline highlight for counts inside section meta (e.g. orange "12 items"). */
export const DashboardSectionMetaHighlight: FC<{ children: ReactNode }> = ({ children }) => (
  <Box component='span' sx={{ color: 'warning.dark', fontWeight: 700 }}>
    {children}
  </Box>
);
