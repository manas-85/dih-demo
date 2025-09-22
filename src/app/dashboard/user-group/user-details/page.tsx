'use client';

import React, { useCallback, useEffect, useState } from 'react';
import NavInfo from 'src/sections/dashboard/users/create-user/nav-info';
import { UiContextType } from 'src/providers/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { Box, Stack, Tab, Tabs, Breadcrumbs, Link } from '@mui/material';
import { UserGeneralSettings } from 'src/sections/dashboard/users/user-details/user-general-settings';
import { UserSecuritySettings } from 'src/sections/dashboard/users/user-details/user-security-settings';
import { UserActivitySettings } from 'src/sections/dashboard/users/user-details/user-activity-settings';
import { UserLicenseSettings } from 'src/sections/dashboard/users/user-details/user-license-settings';
import { useMockedUser } from 'src/lib/hooks/use-mocked-user';
import { usePageView } from 'src/lib/hooks/use-page-view';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { RouterLink } from 'src/components/router-link';
import { paths } from 'src/paths';
import type { ChangeEvent } from 'react';
import { UserGroupPermissionGuard } from 'src/components/guards/user-group-permission-guard';

const now = new Date();

const tabs = [
  { label: 'General', value: 'general' },
  { label: 'License', value: 'license' },
  { label: 'Security', value: 'security' },
  { label: 'Activity log', value: 'activity' },
];

const Page = () => {
  const user = useMockedUser();
  const [currentTab, setCurrentTab] = useState<string>('general');

  usePageView();

  const handleTabsChange = useCallback((event: ChangeEvent<any>, value: string): void => {
    setCurrentTab(value);
  }, []);
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack
                direction="row"
                gap={1}
              >
                <Breadcrumbs
                  maxItems={2}
                  separator={<NavigateNextIcon fontSize="small" />}
                >
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.users.index}
                    variant="h2"
                  >
                    Users & Groups
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    User Details
                  </Link>
                </Breadcrumbs>
              </Stack>
            </>
          }
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent]);
  return (
    <UserGroupPermissionGuard>
      <Stack
        spacing={3}
        mx={-3}
      >
      <Box
        sx={(theme) => ({
          borderBottom: '1px solid',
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
      <Stack
        px={3}
        pt={2}
        sx={{ marginTop: '0 !important' }}
      >
        {currentTab === 'general' && <UserGeneralSettings />}
        {currentTab === 'license' && <UserLicenseSettings />}
        {currentTab === 'security' && <UserSecuritySettings />}
        {currentTab === 'activity' && <UserActivitySettings />}
      </Stack>
    </Stack>
    </UserGroupPermissionGuard>
  );
};

export default Page;
