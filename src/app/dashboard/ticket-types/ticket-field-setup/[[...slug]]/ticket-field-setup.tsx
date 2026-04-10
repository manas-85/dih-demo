'use client';

import React, { useCallback, useEffect, useState } from 'react';
import NavInfo from 'src/sections/dashboard/users/create-user/nav-info';
import { UiContextType } from '@/providers/ui';
import { useMounted } from '@/hooks/use-mounted';
import { useUI } from '@/hooks/use-ui';
import { Box, Stack, Tab, Tabs, Breadcrumbs, Link } from '@mui/material';
import { EntityAdditionalFields } from './tickets-tabs/additionalFields';
import { usePageView } from '@/hooks/use-page-view';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

import { RouterLink } from '@/components/router-link';
import { paths } from '@/paths';
import type { ChangeEvent } from 'react';
import { WorkFlowTabs } from './tickets-tabs/workflowTabs';
import { TemplateFieldsMulti } from './tickets-tabs/templateFieldsMulti';
import { useRouter, useSearchParams } from 'next/navigation';
import { formConfigurationsApi } from '@/app/api/ticket-types/forms';
import { FormConfiguration } from '@/types/ticket-type-form-configurations';
import { TicketFormJiraStyle } from './tickets-tabs/TicketFormJIRAStyle';
import { TicketRulesTabs } from './tickets-tabs/TicketRulesTabs';

const tabs = [
  { label: 'Field Bank', value: 'field-bank' },
  { label: 'Forms', value: 'forms' },
  { label: 'Workflow', value: 'workflow' },
  { label: 'Permissions', value: 'rules' },
  { label: 'Notifications', value: 'notifications' },
  { label: 'Review & Publish', value: 'review-publish' },
];

interface TicketFieldSetupProps {
  ticketTypeId: string;
  ticketTypeName: string;
}

const TicketFieldSetup = ({ ticketTypeId, ticketTypeName }: TicketFieldSetupProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [currentTab, setCurrentTab] = useState<string>('field-bank');
  const [formConfigurations, setFormConfigurations] = useState<FormConfiguration[]>([]);
  const [isLoadingFormConfigurations, setIsLoadingFormConfigurations] = useState<boolean>(false);
  const [formConfigurationsError, setFormConfigurationsError] = useState<string | null>(null);
  usePageView();

  // Initialize tab from URL query parameter on component mount
  useEffect(() => {
    const tabFromUrl = searchParams.get('tab');
    if (tabFromUrl && tabs.some(tab => tab.value === tabFromUrl)) {
      setCurrentTab(tabFromUrl);
    }
  }, [searchParams]);

  // Fetch form configurations function
  const fetchFormConfigurations = useCallback(async () => {
    if (ticketTypeId) {
      console.log('🔄 Fetching form configurations for ticket type:', ticketTypeId);
      setIsLoadingFormConfigurations(true);
      setFormConfigurationsError(null);

      try {
        const configurations = await formConfigurationsApi.getFormConfigurations(ticketTypeId);
        console.log('✅ Form configurations fetched:', configurations);
        setFormConfigurations(configurations);
      } catch (error) {
        console.error('❌ Error fetching form configurations:', error);
        setFormConfigurationsError(error instanceof Error ? error.message : 'Failed to fetch form configurations');
      } finally {
        setIsLoadingFormConfigurations(false);
      }
    }
  }, [ticketTypeId]);

  // Fetch form configurations when forms tab is active
  useEffect(() => {
    if (currentTab === 'forms') {
      fetchFormConfigurations();
    }
  }, [currentTab, fetchFormConfigurations]);

  const handleTabsChange = useCallback(
    (event: ChangeEvent<any>, value: string): void => {
      setCurrentTab(value);

      // Update URL with new tab parameter
      const url = new URL(window.location.href);
      url.searchParams.set('tab', value);
      router.replace(url.pathname + url.search, { scroll: false });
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
                  <Link color='text.primary' component={RouterLink} href={paths.dashboard.configuration.ticket.index} variant='h2'>
                    Ticket Types
                  </Link>
                  <Link
                    color='text.primary'
                    variant='h2'
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                      textTransform: 'none',
                    }}
                  >
                    {ticketTypeName}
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
        {(() => {
          switch (currentTab) {
            case 'field-bank': // Field Bank
              return <TicketFormJiraStyle key='field-bank' ticketTypeId={ticketTypeId} />;
            case 'forms':
              return (
                // Forms
                <TemplateFieldsMulti
                  key='forms'
                  formConfigurations={formConfigurations}
                  isLoading={isLoadingFormConfigurations}
                  error={formConfigurationsError}
                  ticketTypeId={ticketTypeId}
                  onSaveSuccess={fetchFormConfigurations}
                />
              );
            case 'workflow': // Workflow
              return <WorkFlowTabs key='workflow' ticketTypeId={ticketTypeId} />;
            case 'rules': // Rules
              return <TicketRulesTabs key='rules' ticketTypeId={ticketTypeId} />;
            default:
              return <TicketFormJiraStyle key='field-bank' ticketTypeId={ticketTypeId} />;
          }
        })()}
      </Stack>
    </Stack>
  );
};

export default TicketFieldSetup;
