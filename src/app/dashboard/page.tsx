'use client';

import {
  Stack,
  Box,
  Tabs,
  Tab,
  Chip,
} from '@mui/material';
import Typography from '@mui/material/Typography';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import React, { useEffect, useState } from 'react';
import { useTheme } from '@mui/material/styles';
import { alpha } from '@mui/system/colorManipulator';
import Dashboard from './Dashboard';
import TicketsApproval from './TicketsApproval';
import { useAuth } from 'src/lib/stores/auth-store';
import { useRouter } from 'src/lib/hooks/use-router';
import { paths } from 'src/paths';
import AiDashboard from './Ai-Dashboard';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box>
          <div>{children}</div>
        </Box>
      )}
    </div>
  );
}

const Page = () => {
  const isMounted = useMounted();
  const router = useRouter();
  const { setComponent } = useUI<UiContextType>();
  const { enableNotification } = useUI();
  const theme = useTheme();
  const [value, setValue] = React.useState(0);
  const [isSelectedApprovals, setSelectedApprovals] = useState(0);
  const { user } = useAuth();
  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  // Redirect to augment-ai if user has uiMode='AI'
  useEffect(() => {
    if (isMounted() && user?.uiMode && user.uiMode.toLowerCase() === 'ai') {
      router.replace(paths.dashboard.augmentAi.index);
      return;
    }
  }, [isMounted, user, router]);

  useEffect(() => {
    if (isMounted() && user) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack
                direction="row"
                gap={1}
              >
                <Typography sx={{ fontSize: '20px' }}>Welcome,</Typography>
                <Typography sx={{ fontSize: '20px', fontWeight: 'bold' }}>{user.name}</Typography>
              </Stack>
            </>
          }
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent, enableNotification, user]);

  return (
    <>
      <Box
        sx={{
          px: 2,
          borderBottom: 1,
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          backdropFilter: 'blur(6px)',
          backgroundColor: (theme) => alpha(theme.palette.background.default, 0.8),
          position: 'sticky',
          paddingTop: '0px',
          top: enableNotification ? '118px' : '56px',
          zIndex: (theme) => theme.zIndex.appBar,
        }}
      >
        <Tabs
          sx={{ marginTop: '-8px', marginLeft: '2px' }}
          value={value}
          onChange={handleChange}
          aria-label="basic tabs example"
        >
          {/* <Tab
            label="Ai Dashboard"
            {...a11yProps(1)}
          /> */}
          <Tab
            label="Dashboard"
            {...a11yProps(0)}
          />
          <Tab
            label="Approvals"
            {...a11yProps(1)}
          />
        </Tabs>
      </Box>
      {/* <CustomTabPanel
        value={value}
        index={0}
      >
        <AiDashboard dashboardIds={[
          '03d15cae-e8a9-4ef0-aa43-ddd8f0c04063',
          '15c37095-bbf8-47b8-ad84-346288e21545',
          '7484009e-ce82-4cea-8430-33b0b130cd3a',
        ]} />
      </CustomTabPanel> */}

      <CustomTabPanel
        value={value}
        index={0}
      >
        <Dashboard />
      </CustomTabPanel>

      <CustomTabPanel
        value={value}
        index={1}
      >
        <Stack
          direction="row"
          alignItems="center"
          gap={1}
          sx={{ my: 1, px: 2, height: '48px', width: '100%' }}
        >
          <Chip
            label="Tickets"
            color={isSelectedApprovals === 0 ? 'primary' : 'default'}
            onClick={() => {
              setSelectedApprovals(0);
            }}
          />
          <Chip
            label="Projects"
            color={isSelectedApprovals === 1 ? 'primary' : 'default'}
            onClick={() => {
              setSelectedApprovals(1);
            }}
          />
          <Chip
            label="Assets"
            color={isSelectedApprovals === 2 ? 'primary' : 'default'}
            onClick={() => {
              setSelectedApprovals(2);
            }}
          />
        </Stack>

        {isSelectedApprovals === 0 && <TicketsApproval />}
      </CustomTabPanel>
    </>
  );
};

export default Page;
