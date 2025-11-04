import React, { ChangeEvent, FC, ReactNode, useCallback, useEffect, useState } from 'react';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';

import { useRouter } from 'src/lib/hooks/use-router';
import { paths } from 'src/paths';
import { usePathname } from 'src/lib/hooks/use-pathname';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import { Avatar, Box } from '@mui/material';
import { alpha } from '@mui/system/colorManipulator';
import { useParams } from 'next/navigation';

type UsersTabsValueType =
  | 'summary'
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

export const TabLayout: FC<TabLayoutProps> = (props) => {
  const { children } = props;
  const params = useParams<{ ticketId?: string; ticketCode?: string }>();
  const ticketId = encodeURIComponent(params?.ticketId ?? '');
  const ticketCode = encodeURIComponent(params?.ticketCode ?? '');

  const tabs = [
    { label: 'Summary', value: 'summary', href: ticketCode ? `/dashboard/tickets/ticket-details/${ticketId}/${ticketCode}/summary` : paths.dashboard.tickets.summary.byId(ticketId) },
    { label: 'Details', value: 'details', href: ticketCode ? `/dashboard/tickets/ticket-details/${ticketId}/${ticketCode}/details` : paths.dashboard.tickets.details.byId(ticketId) },
    { label: 'Media', value: 'media', href: ticketCode ? `/dashboard/tickets/ticket-details/${ticketId}/${ticketCode}/media` : paths.dashboard.tickets.media.byId(ticketId) },
    { label: 'Comments', value: 'comments', href: ticketCode ? `/dashboard/tickets/ticket-details/${ticketId}/${ticketCode}/comments` : paths.dashboard.tickets.comments.byId(ticketId) },
    { label: 'Activity Logs', value: 'activity', href: ticketCode ? `/dashboard/tickets/ticket-details/${ticketId}/${ticketCode}/activity` : paths.dashboard.tickets.activity.byId(ticketId) },
  ];

  const pathname = usePathname();
  let selectedTab = tabs.find((tab) => tab.href === pathname);
  const [currentTab, setCurrentTab] = useState<UsersTabsValueType>(
    (selectedTab?.value as UsersTabsValueType) ?? 'media'
  );
  const router = useRouter();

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
              onClick={() => {
                router.push(tab.href);
              }}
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
