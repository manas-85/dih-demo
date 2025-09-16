import React, { ChangeEvent, FC, ReactNode, useCallback, useEffect, useState } from 'react';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';

import { useRouter } from 'src/lib/hooks/use-router';
import { paths } from 'src/paths';
import { usePathname } from 'src/lib/hooks/use-pathname';

import { Avatar, Box, Card, Grid, Stack, SvgIcon, Typography } from '@mui/material';
import NavInfo from 'src/sections/dashboard/role-permission/nav-info';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import Link from '@mui/material/Link';
import { RouterLink } from 'src/components/router-link';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

type UsersTabsValueType = 'summary' | 'logs' | 'availability';

interface TabLayoutProps {
  children: ReactNode;
}

const tabs = [
  {
    label: 'Summary',
    value: 'summary',
    href: paths.dashboard.eventLogs.summary.index,
  },
  { label: 'Logs', value: 'logs', href: paths.dashboard.eventLogs.logs.index },
  {
    label: 'Availability',
    value: 'availability',
    href: paths.dashboard.eventLogs.availability.index,
  },
];

export const TabLayout: FC<TabLayoutProps> = (props) => {
  const { children } = props;
  const pathname = usePathname();
  let selectedTab = tabs.find((tab) => tab.href === pathname);
  const [currentTab, setCurrentTab] = useState<UsersTabsValueType>(
    (selectedTab?.value as UsersTabsValueType) ?? 'summary'
  );
  const router = useRouter();
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();

  const handleTabsChange = useCallback(
    (event: ChangeEvent<any>, value: UsersTabsValueType): void => {
      setCurrentTab(value);
    },
    []
  );

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title="Events"
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent]);

  return (
    <>
      <Box
        sx={(theme) => ({
          borderBottom: 1,
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          mx: 3,
        })}
      >
        <Tabs
          indicatorColor="primary"
          onChange={handleTabsChange}
          scrollButtons="auto"
          textColor="primary"
          value={currentTab}
          variant="scrollable"
          sx={{
            minHeight: '36px',
          }}
        >
          {tabs.map((tab) => (
            <Tab
              onClick={() => router.push(tab.href)}
              key={tab.value}
              label={tab.label}
              value={tab.value}
              sx={{
                minHeight: '36px',
                paddingTop: 0,
                paddingBottom: 1,
              }}
            />
          ))}
        </Tabs>
      </Box>
      <Box sx={{ pt: 2, px: 3, pb: 3 }}>{children}</Box>
    </>
  );
};
