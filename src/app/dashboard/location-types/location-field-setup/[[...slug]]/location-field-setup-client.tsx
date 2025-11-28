'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import NavInfo from 'src/sections/dashboard/users/create-user/nav-info';
import { UiContextType } from 'src/providers/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { Box, Stack, Tab, Tabs, Breadcrumbs, Link } from '@mui/material';
import { EntityAdditionalFields } from './location-tabs/additionalFields';
import { usePageView } from 'src/lib/hooks/use-page-view';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { RouterLink } from 'src/components/router-link';
import { paths } from 'src/paths';
import type { ChangeEvent } from 'react';
import { FormJiraStyle } from '@/app/dashboard/location-types-beta/location-field-setup/[[...slug]]/location-tabs/FormJiraStyle';

const tabs = [
  { label: 'Permission', value: 'permissions' }, //TODO: Add permissions tab
  { label: 'Categories', value: 'system' },
];

interface LocationFieldSetupClientProps {
  currentTab: string;
  routeParams: string[];
}

export const LocationFieldSetupClient = ({ currentTab, routeParams }: LocationFieldSetupClientProps) => {
  const [locationTypeName, setLocationTypeName] = useState<string>(routeParams[1]);

  const router = useRouter();
  usePageView();

  const handleTabsChange = useCallback(
    (event: ChangeEvent<any>, value: string): void => {
      router.push(`?tab=${value}`);
    },
    [router]
  );

  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack direction='row' gap={1}>
                <Breadcrumbs maxItems={2} separator={<NavigateNextIcon fontSize='small' />}>
                  <Link color='text.primary' component={RouterLink} href={paths.dashboard.configuration.location.index} variant='h2'>
                    Location Types
                  </Link>
                  <Link
                    color='text.primary'
                    variant='h2'
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    {decodeURI(locationTypeName)}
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
    <>
      <Box
        sx={theme => ({
          borderBottom: '1px solid',
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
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
          }}
        >
          {tabs.map(tab => (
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

      <>
        {routeParams ? (
          <>
            <Stack sx={{ marginTop: '0 !important' }}>
              {currentTab === 'permissions' && 'Permissions'}
              {currentTab === 'system' && <FormJiraStyle routeParams={routeParams} />}
              {currentTab === 'notifications' && 'Notifications'}
            </Stack>
          </>
        ) : (
          <></>
        )}
      </>
    </>
  );
};
