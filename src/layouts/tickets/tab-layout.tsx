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

type UsersTabsValueType = 'summary' | 'projects' | 'tasks' | 'workorder' | 'dependency' | 'locations' | 'media' | 'comments' | 'calender' | 'activity';

interface TabLayoutProps {
  children: ReactNode;
}

const tabs = [
  { label: 'Summary', value: 'summary', href: paths.dashboard.tickets.summary.index, urlSlug: 'summary' },
  { label: 'Details', value: 'details', href: paths.dashboard.tickets.details.index, urlSlug: 'details' },
  { label: 'Media', value: 'media', href: paths.dashboard.tickets.media.index, urlSlug: 'media' },
  { label: 'Comments', value: 'comments', href: paths.dashboard.tickets.comments.index, urlSlug: 'comments' },
  { label: 'Activity Logs', value: 'activity', href: paths.dashboard.tickets.activity.index, urlSlug: 'activity' },
];

export const TabLayout: FC<TabLayoutProps> = props => {
  const { children } = props;
  // const params = useParams<{ ticketId?: string; ticketCode?: string }>();
  // const ticketId = encodeURIComponent(params?.ticketId ?? '');
  // const ticketCode = encodeURIComponent(params?.ticketCode ?? '');

  const params = useParams();
  const ticketId = params.ticketId as string;
  const ticketCode = params.ticketCode as string;

  const tabs = [
    {
      label: 'Summary',
      value: 'summary',
      href: ticketCode ? `/dashboard/tickets/ticket-details/${ticketId}/${ticketCode}/summary` : paths.dashboard.tickets.summary.byId(ticketId),
      urlSlug: 'summary',
    },
    {
      label: 'Details',
      value: 'details',
      href: ticketCode ? `/dashboard/tickets/ticket-details/${ticketId}/${ticketCode}/details` : paths.dashboard.tickets.details.byId(ticketId),
      urlSlug: 'details',
    },
    {
      label: 'Media',
      value: 'media',
      href: ticketCode ? `/dashboard/tickets/ticket-details/${ticketId}/${ticketCode}/media` : paths.dashboard.tickets.media.byId(ticketId),
      urlSlug: 'media',
    },
    {
      label: 'Comments',
      value: 'comments',
      href: ticketCode ? `/dashboard/tickets/ticket-details/${ticketId}/${ticketCode}/comments` : paths.dashboard.tickets.comments.byId(ticketId),
      urlSlug: 'comments',
    },
    {
      label: 'Activity Logs',
      value: 'activity',
      href: ticketCode ? `/dashboard/tickets/ticket-details/${ticketId}/${ticketCode}/activity` : paths.dashboard.tickets.activity.byId(ticketId),
      urlSlug: 'activity',
    },
  ];

  const pathname = usePathname();
  const pathNames = pathname.split('/').filter(path => path);

  // Extract the [ticketId] and [ticketCode] parameters from the URL

  // Get the last segment of the pathname to determine the current tab
  const currentPathSegment = pathNames[pathNames.length - 1];
  let selectedTab = tabs.find(tab => tab.urlSlug === currentPathSegment);
  const [currentTab, setCurrentTab] = useState<UsersTabsValueType>((selectedTab?.value as UsersTabsValueType) ?? 'summary');
  const router = useRouter();

  // Update current tab when pathname changes
  useEffect(() => {
    const currentPathSegment = pathNames[pathNames.length - 1];
    const selectedTab = tabs.find(tab => tab.urlSlug === currentPathSegment);
    if (selectedTab) {
      setCurrentTab(selectedTab.value as UsersTabsValueType);
    }
  }, [pathname, pathNames]);

  const handleTabsChange = useCallback((event: ChangeEvent<any>, value: UsersTabsValueType): void => {
    setCurrentTab(value);
  }, []);
  return (
    <>
      <Box
        sx={theme => ({
          borderBottom: 1,
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          backdropFilter: 'blur(6px)',
          backgroundColor: theme => alpha(theme.palette.background.default, 0.8),
          position: 'sticky',
          top: '58px',
          zIndex: theme => theme.zIndex.appBar,
        })}
      >
        <Tabs
          indicatorColor='primary'
          onChange={handleTabsChange}
          scrollButtons='auto'
          textColor='primary'
          value={currentTab}
          variant='scrollable'
          sx={{
            minHeight: '36px',
            '& .MuiTab-root': {
              '&:hover': {
                color: 'primary.main',
              },
            },
          }}
        >
          {tabs.map(tab => (
            <Tab
              onClick={() => {
                // Construct the URL with the ticket ID and ticketCode
                const hrefWithParams = tab.href.replace('/ticket-details/', `/ticket-details/${ticketId}/${ticketCode}/`);
                router.push(hrefWithParams);
                if (tab.href !== paths.dashboard.tickets.details.index) localStorage.setItem('mandatoryErrorRedirected', JSON.stringify(false));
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
