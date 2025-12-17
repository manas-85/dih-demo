'use client';

import React, { useState, useCallback, useEffect, ChangeEvent } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Unstable_Grid2';
import { WorkflowStatus } from './workflowStatus';
import { WorkflowTransition } from './workflowTransition';
import NavInfo from 'src/sections/dashboard/templates/nav-info';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import { useRouter } from 'next/navigation';
import { paths } from 'src/paths';

const initialChipViews = [
  { id: 1, label: 'Statuses', value: 'status' },
  { id: 2, label: 'Transitions', value: 'workflow' },
];
const tabs = [
  {
    label: 'Type',
    value: 'type',
    href: paths.dashboard.assetTypes.index,
  },
  {
    label: 'Workflow',
    value: 'workflow',
    href: paths.dashboard.assetTypes.workflow.index,
  },
  {
    label: 'BOM',
    value: 'BOM',
    href: paths.dashboard.assetTypes.bom.index,
  },
];

const Page = () => {
  const [chipViews] = useState(initialChipViews);
  const [selectedChipView, setSelectedChipView] = useState<string>('status');
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const router = useRouter();
  const handleChipViewChange = useCallback((value: string): void => {
    setSelectedChipView(value);
  }, []);

  const [currentTab, setCurrentTab] = useState<string>('workflow');

  const handleTabsChange = useCallback((event: ChangeEvent<any>, value: string): void => {
    setCurrentTab(value);
  }, []);

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title="Asset Type"
          showProjectInfo={true} subTitle='Categories of assets that define their characteristics and management within the platform.'
        />
      );
    }
  }, [isMounted, setComponent]);

  return (
    <>
      <Box
        sx={(theme) => ({
          borderBottom: '1px solid',
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          mb: 2,
          marginLeft: 2,
        })}
      >
        <Tabs
          indicatorColor="primary"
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
              onClick={() => {
                router.push(tab.href);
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
      <Grid
        container
        spacing={0}
        mt={'0 !important'}
        marginLeft={2}
        marginRight={2}
      >
        <Grid
          xl={12}
          lg={12}
          md={12}
          sx={{
            margin: '0 auto',
          }}
        >
          <Stack
            direction="row"
            spacing={2}
            alignItems="center"
          >
            <Box
              sx={{
                mt: '0 !important',
                pb: 2,
                '&:hover': { '.menu-button': { opacity: 1 } },
              }}
            >
              <Stack
                direction="row"
                spacing={2}
                alignItems="center"
              >
                {chipViews.map((view) => (
                  <Box
                    key={view.value}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    <Chip
                      label={view.label}
                      size="small"
                      onClick={() => handleChipViewChange(view.value)}
                      variant={selectedChipView === view.value ? 'filled' : 'outlined'}
                      sx={{
                        backgroundColor:
                          selectedChipView === view.value ? 'primary.main' : 'transparent',
                        color: selectedChipView === view.value ? 'white' : 'text.secondary',
                        borderColor: selectedChipView === view.value ? 'primary.main' : 'grey.300',
                        '&:hover': {
                          backgroundColor:
                            selectedChipView === view.value ? 'primary.dark' : 'grey.100',
                        },
                        fontWeight: selectedChipView === view.value ? 600 : 400,
                        borderRadius: '20px',
                        px: 2,
                        py: 1,
                        height: '36px',
                        textTransform: 'uppercase',
                      }}
                    />
                  </Box>
                ))}
              </Stack>
            </Box>
          </Stack>
        </Grid>
      </Grid>
      {selectedChipView === 'status' && <WorkflowStatus />}
      {selectedChipView === 'workflow' && <WorkflowTransition />}
    </>
  );
};

export default Page;
