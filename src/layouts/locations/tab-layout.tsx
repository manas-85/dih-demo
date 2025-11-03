import React, { ChangeEvent, FC, ReactNode, useCallback, useState, useEffect } from 'react';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';

import { useRouter } from 'src/lib/hooks/use-router';
import { paths } from 'src/paths';
import { usePathname } from 'src/lib/hooks/use-pathname';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import { Box } from '@mui/material';
import { alpha } from '@mui/system/colorManipulator';
import { useParams } from 'next/navigation';

type UsersTabsValueType =
  | 'summary'
  | 'details'
  | 'projects'
  | 'tasks'
  | 'workorder'
  | 'dependency'
  | 'documents'
  | 'analytics'
  | 'assets'
  | 'comments'
  | 'activity';

interface TabLayoutProps {
  children: ReactNode;
}

const tabs = [
  { label: 'Summary', value: 'summary', href: paths.dashboard.locations.summary.index, urlSlug: 'summary' },
  { label: 'Analytics', value: 'analytics', href: paths.dashboard.locations.analytics.index, urlSlug: 'analytics' }, //TODO: Add analytics tab
  { label: 'Details', value: 'details', href: paths.dashboard.locations.details.index, urlSlug: 'details' },
  { label: 'Projects', value: 'projects', href: paths.dashboard.locations.projects.index, urlSlug: 'projects' }, //TODO: Add projects tab
  { label: 'Tickets', value: 'tasks', href: paths.dashboard.locations.tasks.index, urlSlug: 'tasks' }, //TODO: Add tasks tab
  {
    label: 'Assets',
    value: 'assets',
    href: paths.dashboard.locations.locationAssets.index,
    urlSlug: 'assets',
  }, //TODO: Add assets tab
  { label: 'Media', value: 'documents', href: paths.dashboard.locations.documents.index, urlSlug: 'documents' },
  { label: 'Activity Logs', value: 'activity', href: paths.dashboard.locations.activity.index, urlSlug: 'activity' },
];

export const TabLayout: FC<TabLayoutProps> = props => {
  const { children } = props;
  const pathname = usePathname();
  const pathNames = pathname.split('/').filter(path => path);

  // Extract the [id] and [locationCode] parameters from the URL
  const params = useParams();
  const locationId = params.id as string;
  const locationCode = params.locationCode as string;
  // Get the last segment of the pathname to determine the current tab
  const currentPathSegment = pathNames[pathNames.length - 1];
  let selectedTab = tabs.find(tab => tab.urlSlug === currentPathSegment);
  const [currentTab, setCurrentTab] = useState<UsersTabsValueType>((selectedTab?.value as UsersTabsValueType) ?? 'summary');
  const router = useRouter();
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();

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
                // Construct the URL with the location ID and locationCode
                const hrefWithParams = tab.href.replace('/location-details/', `/location-details/${locationId}/${locationCode}/`);
                router.push(hrefWithParams);
                localStorage.setItem('isEdit', JSON.stringify(false));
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
      <Box sx={{ mt: 0 }}>{children}</Box>
    </>
  );
};
