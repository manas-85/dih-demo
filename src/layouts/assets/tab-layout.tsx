import React, { ChangeEvent, FC, ReactNode, useCallback, useEffect, useState, useMemo } from 'react';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';

import { useRouter } from 'src/lib/hooks/use-router';
import { paths } from 'src/paths';
import { usePathname } from 'src/lib/hooks/use-pathname';
import { Box } from '@mui/material';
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
  const pathname = usePathname();
  const params = useParams();
  const assetId = params.assetId as string;
  const assetName = params.assetName;
  
  // Build dynamic tabs with assetId and assetName
  const tabs = useMemo(() => {
    if (!assetId || !assetName) return [];
    
    const basePath = `/dashboard/assets/asset-listing/${assetId}/${assetName}/asset-details`;
    return [
      { label: 'Summary', value: 'summary', href: `${basePath}/summary` },
      { label: 'Media', value: 'media', href: `${basePath}/media` },
      { label: 'Comments', value: 'comments', href: `${basePath}/comments` },
      { label: 'Activity Logs', value: 'activity', href: `${basePath}/activity` },
    ];
  }, [assetId, assetName]);

  // Determine current tab from pathname
  const getCurrentTab = useCallback(() => {
    if (!pathname || !assetId) return 'summary';
    
    if (pathname.includes('/summary')) return 'summary';
    if (pathname.includes('/media')) return 'media';
    if (pathname.includes('/comments')) return 'comments';
    if (pathname.includes('/activity')) return 'activity';
    
    return 'summary';
  }, [pathname, assetId]);

  const [currentTab, setCurrentTab] = useState<UsersTabsValueType>(
    getCurrentTab() as UsersTabsValueType
  );
  const router = useRouter();

  // Update current tab when pathname changes
  useEffect(() => {
    const newTab = getCurrentTab();
    setCurrentTab(newTab as UsersTabsValueType);
  }, [pathname, getCurrentTab]);

  const handleTabsChange = useCallback(
    (event: ChangeEvent<any>, value: UsersTabsValueType): void => {
      setCurrentTab(value);
      const selectedTab = tabs.find((tab) => tab.value === value);
      if (selectedTab) {
        router.push(selectedTab.href);
        if (selectedTab.href !== paths.dashboard.tickets.details.index)
          localStorage.setItem('mandatoryErrorRedirected', JSON.stringify(false));
      }
    },
    [tabs, router]
  );

  if (!assetId || !assetName || tabs.length === 0) {
    return <Box sx={{ pt: 2 }}>{children}</Box>;
  }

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
                if (tab.href !== paths.dashboard.tickets.details.index)
                  localStorage.setItem('mandatoryErrorRedirected', JSON.stringify(false));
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
