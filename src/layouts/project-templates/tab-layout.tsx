import React, { ChangeEvent, FC, ReactNode, useCallback, useState } from 'react';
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
  { label: 'Summary', value: 'summary', href: paths.dashboard.templates.project.summary.index },
  // { label: 'Template', value: 'Template', href: paths.dashboard.templates.project.templates.index },
  { label: 'Templates', value: 'TemplateDetails', href: paths.dashboard.templates.project.templateDetails.index },
];

export const TabLayout: FC<TabLayoutProps> = (props) => {
  const { children } = props;
  const pathname = usePathname();
  const pathNames = pathname.split('/').filter((path) => path);

  let selectedTab = tabs.find((tab) => tab.href === pathname);
  //let selectedTab = tabs.find((tab) => tab.href.includes(pathname));
  const [currentTab, setCurrentTab] = useState<UsersTabsValueType>(
    (selectedTab?.value as UsersTabsValueType) ?? 'documents'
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
              onClick={() => {
                router.push(tab.href);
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
