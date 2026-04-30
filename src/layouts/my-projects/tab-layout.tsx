import React, { ChangeEvent, FC, ReactNode, useCallback, useEffect, useState } from 'react';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';

import { useRouter } from 'src/lib/hooks/use-router';
import { paths } from 'src/paths';
import { usePathname } from 'src/lib/hooks/use-pathname';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import { Avatar, Box, Card, Grid, Stack, SvgIcon, Typography } from '@mui/material';
import { alpha } from '@mui/system/colorManipulator';

type UsersTabsValueType =
  // | 'summary' // Route not implemented
  | 'projects'
  | 'tasks'
  | 'workorder'
  | 'dependency'
  | 'locations'
  | 'media'
  | 'comments'
  | 'calender'
  | 'activity';

interface TabLayoutProps {
  children: ReactNode;
}

const tabs: any[] = [
  // { label: 'Summary', value: 'summary', href: paths.dashboard.myprojects.summary.index }, // Route not implemented
  // { label: 'Tasks', value: 'tasks', href: paths.dashboard.myprojects.tasks.index }, // Route not implemented
  // { label: 'Tracker', value: 'projects', href: paths.dashboard.myprojects.projectplan.index }, // Route not implemented
  // { label: 'Tickets', value: 'workorder', href: paths.dashboard.myprojects.workorder.index }, // Route not implemented
  /* { label: 'Dependency', value: 'dependency', href: paths.dashboard.myprojects.dependencies.index }, */
  // { label: 'Locations', value: 'locations', href: paths.dashboard.myprojects.location.index }, // Route not implemented
  // { label: 'Media', value: 'media', href: paths.dashboard.myprojects.media.index }, // Route not implemented
  /* { label: 'Comments', value: 'comments', href: paths.dashboard.myprojects.comments.index },
  { label: 'Calender', value: 'calender', href: paths.dashboard.myprojects.calendar.index }, */
  // { label: 'Activity Logs', value: 'activity', href: paths.dashboard.myprojects.activity.index }, // Route not implemented
  // { label: 'Project Builder', value: 'builder', href: paths.dashboard.myprojects.builder.index }, // Route not implemented
];

export const TabLayout: FC<TabLayoutProps> = (props) => {
  const { children } = props;
  const pathname = usePathname();
  let selectedTab = tabs.find((tab) => tab.href === pathname);
  const [currentTab, setCurrentTab] = useState<UsersTabsValueType>(
    (selectedTab?.value as UsersTabsValueType) ?? 'media'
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
  return (
    <>
      <Box
        sx={(theme) => ({
          borderBottom: 1,
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          backdropFilter: 'blur(6px)',
          backgroundColor: (theme) => alpha(theme.palette.background.default, 0.8),
          position: 'sticky',
          top: '58px',
          zIndex: (theme) => theme.zIndex.appBar,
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
      <Box sx={{ pt: 2 }}>{children}</Box>
    </>
  );
};
