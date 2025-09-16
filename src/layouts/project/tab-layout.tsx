import React, { ChangeEvent, FC, ReactNode, useCallback, useEffect, useState } from 'react';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';

import { useRouter } from 'src/lib/hooks/use-router';
import { paths } from 'src/paths';
import { usePathname } from 'src/lib/hooks/use-pathname';
import NavInfo from 'src/sections/dashboard/project/nav-info';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import { Divider } from '@mui/material';

type ProjectTabsValueType = 'projects' | 'tasks' | 'projectPlan' | 'workOrders';

interface TabLayoutProps {
  children: ReactNode;
}

const tabs = [
  { label: 'Projects', value: 'projects', href: paths.dashboard.projects.projects.index },
  { label: 'Tasks', value: 'tasks', href: paths.dashboard.projects.tasks.index },
  { label: 'Project Plan', value: 'projectPlan', href: paths.dashboard.projects.projectPlan.index },
  { label: 'Work Orders', value: 'workOrders', href: paths.dashboard.projects.workOrders.index },
];

export const TabLayout: FC<TabLayoutProps> = (props) => {
  const { children } = props;
  const pathname = usePathname();
  const selectedTab = tabs.find((tab) => tab.href === pathname);
  const [currentTab, setCurrentTab] = useState<ProjectTabsValueType>(
    (selectedTab?.value as ProjectTabsValueType) ?? 'projects'
  );
  const router = useRouter();
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();

  const handleTabsChange = useCallback(
    (event: ChangeEvent<any>, value: ProjectTabsValueType): void => {
      setCurrentTab(value);
    },
    []
  );

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title="Site Development Project"
          editable
        />
      );
    }
  }, [isMounted, setComponent]);
  return (
    <>
      <Tabs
        indicatorColor="primary"
        onChange={handleTabsChange}
        scrollButtons="auto"
        textColor="primary"
        value={currentTab}
        variant="scrollable"
      >
        {tabs.map((tab) => (
          <Tab
            onClick={() => router.push(tab.href)}
            key={tab.value}
            label={tab.label}
            value={tab.value}
          />
        ))}
      </Tabs>
      <Divider />
      {children}
    </>
  );
};
