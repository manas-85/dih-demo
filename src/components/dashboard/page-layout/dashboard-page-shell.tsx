'use client';

import type { FC, ReactNode } from 'react';
import { Stack } from '@mui/material';

import { DASHBOARD_PAGE, dashboardPageShellSx } from './tokens';
import { DashboardGlobalSearch, type DashboardGlobalSearchProps } from './dashboard-global-search';
import { DashboardPageHeader, type DashboardPageHeaderProps } from './dashboard-page-header';

export interface DashboardPageShellProps {
  children: ReactNode;
  header?: DashboardPageHeaderProps;
  search?: boolean | DashboardGlobalSearchProps;
}

export const DashboardPageShell: FC<DashboardPageShellProps> = ({ children, header, search = true }) => {
  const searchProps = typeof search === 'object' ? search : {};

  return (
    <Stack spacing={DASHBOARD_PAGE.sectionGap} sx={dashboardPageShellSx}>
      {search ? <DashboardGlobalSearch {...searchProps} /> : null}
      {header ? <DashboardPageHeader {...header} /> : null}
      {children}
    </Stack>
  );
};
