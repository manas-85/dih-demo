'use client';

import React, { useCallback, useEffect, useState } from 'react';
import NavInfo from 'src/sections/dashboard/users/create-user/nav-info';
import { UiContextType } from '@/providers/ui';
import { useMounted } from '@/hooks/use-mounted';
import { useUI } from '@/hooks/use-ui';
import { Box, Stack, Tab, Tabs, Breadcrumbs, Link, Button } from '@mui/material';
import { EntityAdditionalFields } from './tickets-tabs/additionalFields';
import { usePageView } from '@/hooks/use-page-view';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

import { RouterLink } from '@/components/router-link';
import { paths } from '@/paths';
import type { ChangeEvent } from 'react';
import { WorkFlowTabs } from './tickets-tabs/workflowTabs';
import { TemplateFieldsMulti } from './tickets-tabs/templateFieldsMulti';

const tabs = [
  { label: 'Field Bank', value: 'form' },
  { label: 'Forms', value: 'templates' },
  { label: 'Workflow', value: 'workflow' },
];

const TicketFieldSetup = () => {
  const [currentTab, setCurrentTab] = useState<string>('form');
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
              <Stack direction='row' gap={1}>
                <Breadcrumbs maxItems={2} separator={<NavigateNextIcon fontSize='small' />}>
                  <Link color='text.primary' component={RouterLink} href={paths.dashboard.ticketTypes.index} variant='h2'>
                    Ticket Types
                  </Link>
                  <Link
                    color='text.primary'
                    variant='h2'
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    Maintenance Configuration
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
    <Stack spacing={3} marginLeft={2} marginRight={2}>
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

      <Stack sx={{ marginTop: '0 !important' }}>
        {currentTab === 'form' && <EntityAdditionalFields />}
        {currentTab === 'templates' && <TemplateFieldsMulti />}
        {currentTab === 'workflow' && <WorkFlowTabs />}
      </Stack>
    </Stack>
  );
};

export default TicketFieldSetup;
