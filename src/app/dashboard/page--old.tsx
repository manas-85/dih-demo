'use client';

import { subHours, subMinutes } from 'date-fns';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { Seo } from 'src/components/seo';
import { usePageView } from 'src/lib/hooks/use-page-view';
import { useSettings } from 'src/lib/hooks/use-settings';
import { OverviewBanner } from 'src/sections/dashboard/overview/overview-banner';
import { OverviewDoneTasks } from 'src/sections/dashboard/overview/overview-done-tasks';
import { OverviewEvents } from 'src/sections/dashboard/overview/overview-events';
import { OverviewInbox } from 'src/sections/dashboard/overview/overview-inbox';
import { OverviewPendingIssues } from 'src/sections/dashboard/overview/overview-pending-issues';
import { OverviewHelp } from 'src/sections/dashboard/overview/overview-help';
import { OverviewOpenTickets } from 'src/sections/dashboard/overview/overview-open-tickets';
import Settings01 from '@untitled-ui/icons-react/build/esm/Settings01';
import { Grid01, Monitor01, Settings03 } from '@untitled-ui/icons-react';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import { useEffect } from 'react';

const now = new Date();

const Page = () => {
  const settings = useSettings();
  const isMounted = useMounted();
  usePageView();
  const { clearComponent } = useUI<UiContextType>();

  useEffect(() => {
    if (isMounted()) {
      clearComponent();
    }
  }, [isMounted, clearComponent]);

  return (
    <>
      <Seo title="Dashboard: Overview" />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
        }}
      >
        <Container maxWidth={settings.stretch ? false : 'xl'}>
          <Grid
            container
            disableEqualOverflow
            spacing={{
              xs: 3,
              lg: 4,
            }}
          >
            <Grid xs={12}>
              <Stack
                direction="row"
                justifyContent="space-between"
                spacing={2}
              >
                <Typography sx={{ fontSize: '20px' }}>Welcome,</Typography>
                <Typography sx={{ fontSize: '20px', fontWeight: 'bold' }}>James Brooks</Typography>
              </Stack>
            </Grid>
            <Grid
              xs={12}
              md={4}
            >
              <OverviewDoneTasks amount={32} />
            </Grid>
            <Grid
              xs={12}
              md={4}
            >
              <OverviewPendingIssues amount={16} />
            </Grid>
            <Grid
              xs={12}
              md={4}
            >
              <OverviewOpenTickets amount={21} />
            </Grid>
            <Grid
              xs={12}
              md={5}
            >
              <OverviewInbox
                messages={[
                  {
                    id: 'b91cbe81ee3efefba6b915a7',
                    content: ' 9/20/2023 - 07:10 pm PKT',
                    createdAt: subMinutes(now, 2),
                    senderAvatar: '/assets/avatars/avatar-alcides-antonio.png',
                    senderName: 'mnm',
                    senderOnline: true,
                  },
                  {
                    id: 'de0eb1ac517aae1aa57c0b7e',
                    content: '9/20/2023 - 07:10 pm PKT',
                    createdAt: subMinutes(now, 56),
                    senderAvatar: '/assets/avatars/avatar-marcus-finn.png',
                    senderName: 'Alpha',
                    senderOnline: false,
                  },
                  {
                    id: '38e2b0942c90d0ad724e6f40',
                    content: '9/20/2023 - 07:10 pm PKT',
                    createdAt: subHours(subMinutes(now, 23), 3),
                    senderAvatar: '/assets/avatars/avatar-carson-darrin.png',
                    senderName: 'Clone New 22',
                    senderOnline: true,
                  },
                  {
                    id: '467505f3356f25a69f4c4890',
                    content: '9/20/2023 - 07:10 pm PKT',
                    createdAt: subHours(subMinutes(now, 6), 8),
                    senderAvatar: '/assets/avatars/avatar-fran-perez.png',
                    senderName: 'Clone 2',
                    senderOnline: true,
                  },
                  {
                    id: '7e6af808e801a8361ce4cf8b',
                    content: '9/20/2023 - 07:10 pm PKT',
                    createdAt: subHours(subMinutes(now, 18), 10),
                    senderAvatar: '/assets/avatars/avatar-jie-yan-song.png',
                    senderName: 'Clone 3',
                    senderOnline: false,
                  },
                ]}
              />
            </Grid>
            <Grid
              xs={12}
              md={7}
            >
              <OverviewEvents
                events={[
                  {
                    id: '3bfa0bc6cbc99bf747c94d51',
                    createdAt: new Date('11-01-2023'),
                    description: '07:10 pm PKT',
                    title: 'Project Details Dashboard',
                    icon: Settings01,
                  },
                  {
                    id: 'dd6c8ce8655ac222b01f24f9',
                    createdAt: new Date('10-28-2023'),
                    description: '07:10 pm PKT',
                    title: 'Test Dashboard',
                    icon: Monitor01,
                  },
                  {
                    id: 'f274902e2bf226865b3cf947',
                    createdAt: new Date('10-12-2023'),
                    description: '07:10 pm PKT',
                    title: 'Daily/Weekly/Monthly Regular Updates',
                    icon: Grid01,
                  },
                  {
                    id: 'd2a66e24110f52acb0cd0b9f',
                    createdAt: new Date('10-12-2023'),
                    description: '07:10 pm PKT',
                    title: 'Entry Test',
                    icon: Settings03,
                  },
                ]}
              />
            </Grid>
            <Grid
              xs={12}
              md={6}
            >
              <OverviewBanner />
            </Grid>
            <Grid xs={6}>
              <OverviewHelp />
            </Grid>
          </Grid>
        </Container>
      </Box>
    </>
  );
};

export default Page;
