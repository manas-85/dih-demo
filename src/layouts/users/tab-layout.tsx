import React, { ChangeEvent, FC, ReactNode, useCallback, useEffect, useState } from 'react';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';

import { useRouter } from 'src/lib/hooks/use-router';
import { paths } from 'src/paths';
import { usePathname } from 'src/lib/hooks/use-pathname';
import NavInfo from 'src/sections/dashboard/users/nav-info';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import { Avatar, Box, Card, Grid, Stack, SvgIcon, Typography } from '@mui/material';

type UsersTabsValueType = 'users' | 'groups' | 'roles';

interface TabLayoutProps {
  children: ReactNode;
}

const tabs = [
  { label: 'Users', value: 'users', href: paths.dashboard.users.index },
  { label: 'Groups', value: 'groups', href: paths.dashboard.users.groups.index },
  { label: 'Roles', value: 'roles', href: paths.dashboard.users.roles.index },
];

export const TabLayout: FC<TabLayoutProps> = (props) => {
  const { children } = props;
  const pathname = usePathname();
  let selectedTab = tabs.find((tab) => tab.href === pathname);
  const [currentTab, setCurrentTab] = useState<UsersTabsValueType>(
    (selectedTab?.value as UsersTabsValueType) ?? 'users'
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
          title="Users & Groups"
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
            '& .MuiTab-root': {
              '&:hover': {
                color: 'primary.main',
              },
            },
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
      <Box sx={{ px: 3, pt: 2, pb: 3 }}>{children}</Box>
    </>
  );
};
