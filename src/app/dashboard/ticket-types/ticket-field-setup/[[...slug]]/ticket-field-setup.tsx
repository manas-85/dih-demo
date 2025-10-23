'use client';

import React, { useCallback, useEffect, useState } from 'react';
import NavInfo from 'src/sections/dashboard/users/create-user/nav-info';
import { UiContextType } from '@/providers/ui';
import { useMounted } from '@/hooks/use-mounted';
import { useUI } from '@/hooks/use-ui';
import { Box, Stack, Tab, Tabs, Breadcrumbs, Link, Button, CircularProgress, Typography } from '@mui/material';
import { EntityAdditionalFields } from './tickets-tabs/additionalFields';
import { usePageView } from '@/hooks/use-page-view';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

import { RouterLink } from '@/components/router-link';
import { paths } from '@/paths';
import type { ChangeEvent } from 'react';
import { WorkFlowTabs } from './tickets-tabs/workflowTabs';
import { TemplateFieldsMulti } from './tickets-tabs/templateFieldsMulti';
import { TicketTypeFieldBankResponse } from '@/types/ticket-types';
import { ticketTypesApi } from '@/app/api/ticket-types';

const tabs = [
  { label: 'Field Bank', value: 'form' },
  { label: 'Forms', value: 'templates' },
  { label: 'Workflow', value: 'workflow' },
];

interface TicketFieldSetupProps {
  ticketTypeId: string;
  ticketTypeName: string;
}


const TicketFieldSetup = ({ ticketTypeId, ticketTypeName }: TicketFieldSetupProps) => {
  const [currentTab, setCurrentTab] = useState<string>('form');
  const [fieldBankData, setFieldBankData] = useState<TicketTypeFieldBankResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  usePageView();

  const handleTabsChange = useCallback((event: ChangeEvent<any>, value: string): void => {
    setCurrentTab(value);
  }, []);

  // Fetch field bank data function
  const fetchFieldBankData = async () => {
    try {
      setLoading(true);
      const data = await ticketTypesApi.getTicketTypeFieldBank(ticketTypeId);
      setFieldBankData(data);
    } catch (error) {
      console.error('Failed to fetch ticket type field bank:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch field bank data on component mount
  useEffect(() => {
    if (ticketTypeId) {
      fetchFieldBankData();
    }
  }, [ticketTypeId]);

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
        {currentTab === 'form' && (
          loading ? (
            <Box 
              sx={{ 
                display: 'flex', 
                flexDirection: 'column',
                alignItems: 'center', 
                justifyContent: 'center', 
                height: '400px',
                gap: 2
              }}
            >
              <CircularProgress size={40} />
              <Typography variant="body1" color="text.secondary">
                Loading field bank data...
              </Typography>
            </Box>
          ) : (
            <EntityAdditionalFields fieldBankData={fieldBankData} ticketTypeId={ticketTypeId} onDataUpdate={fetchFieldBankData} />
          )
        )}
        {currentTab === 'templates' && <TemplateFieldsMulti />}
        {currentTab === 'workflow' && <WorkFlowTabs ticketTypeId={ticketTypeId} />}
      </Stack>
    </Stack>
  );
};

export default TicketFieldSetup;
