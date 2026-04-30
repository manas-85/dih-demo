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

type UsersTabsValueType = 'configure' | 'users';

interface TabLayoutProps {
  children: ReactNode;
}

const tabs: any[] = [
  // All role-permission routes are commented out as they don't exist
  // { label: 'General', value: 'general', href: paths.dashboard.rolePermission.createRole.index }, // Route not implemented
  // {
  //   label: 'Configure',
  //   value: 'configure',
  //   href: paths.dashboard.rolePermission.createRole.permissions, // Route not implemented
  // },
  // { label: 'Users', value: 'users', href: paths.dashboard.rolePermission.createRole.users }, // Route not implemented
];

export const TabLayout: FC<TabLayoutProps> = (props) => {
  const { children } = props;
  const pathname = usePathname();
  let selectedTab = tabs.find((tab) => tab.href === pathname);
  const [currentTab, setCurrentTab] = useState<UsersTabsValueType>(
    (selectedTab?.value as UsersTabsValueType) ?? 'configure'
  );
  const router = useRouter();
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const [editMode] = React.useState<boolean>(localStorage.getItem('Edit') === 'true');

  const handleTabsChange = useCallback(
    (event: ChangeEvent<any>, value: UsersTabsValueType): void => {
      setCurrentTab(value);
    },
    []
  );

  useEffect(() => {
    if (isMounted()) {
      if (editMode) {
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
                      href={paths.dashboard.preferences.index}
                      variant="h2"
                    >
                      Preferences
                    </Link>
                    <Link
                      color="text.primary"
                      variant="h2"
                      sx={{
                        textDecoration: 'none !important',
                        fontWeight: 'bold',
                      }}
                    >
                      SAQ Vendor
                    </Link>
                  </Breadcrumbs>
                </Stack>
              </>
            }
            showProjectInfo={false}
          />
        );
      } else {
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
                      href={paths.dashboard.preferences.index}
                      variant="h2"
                    >
                      Preferences
                    </Link>
                    <Link
                      color="text.primary"
                      variant="h2"
                      sx={{
                        textDecoration: 'none !important',
                        fontWeight: 'bold',
                      }}
                    >
                      User Settings
                    </Link>
                  </Breadcrumbs>
                </Stack>
              </>
            }
            showProjectInfo={false}
          />
        );
      }
    }
  }, [isMounted, setComponent, editMode]);

  return (
    <>
      <Box
        sx={(theme) => ({
          borderBottom: 1,
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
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
