'use client';

import React, { useEffect, useState } from 'react';
import 'src/sections/dashboard/users/create-user/dialog.css';
import {
  Box,
  Button,
  Breadcrumbs,
  Link,
  Skeleton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
  TextField,
  Stack,
  Card,
  IconButton,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Divider,
} from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import { RouterLink } from 'src/components/router-link';
import Grid from '@mui/material/Unstable_Grid2';
import { UserCreateForm } from 'src/sections/dashboard/users/create-user/user-create-form';
import { paths } from 'src/paths';
import { useRouter } from 'src/lib/hooks/use-router';
import { useUI } from 'src/lib/hooks/use-ui';
import NavInfo from 'src/sections/dashboard/users/create-user/nav-info';
import { UiContextType } from 'src/providers/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { faMemoCircleCheck, faTriangleExclamation } from '@fortawesome/pro-light-svg-icons';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { Scrollbar } from 'src/components/scrollbar';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
// TODO: ai-agent context does not exist yet - create src/providers/ai-agent/ai-agent-context with AiAgentProvider and useAiAgent
// import { useAiAgent } from 'src/contexts/ai-agent/ai-agent-context';
import { Chart } from 'src/components/chart';
import { useTheme } from '@mui/material/styles';
import type { ApexOptions } from 'apexcharts';
import { useChartColors } from '@/lib/hooks/use-chart-colors';

type PersonaSection = 'purpose' | 'character' | 'tone' | 'examples' | 'end-goals';
type TimeRange = '24 hours' | '7 days' | '30 days' | '12 months';

const Page = () => {
  const personaSections = [
    { id: 'purpose' as PersonaSection, label: 'Purpose' },
    { id: 'character' as PersonaSection, label: 'Character' },
    { id: 'tone' as PersonaSection, label: 'Tone' },
    { id: 'examples' as PersonaSection, label: 'Examples' },
    { id: 'end-goals' as PersonaSection, label: 'End goals' },
  ];

  const theme = useTheme();
  const chartColors = useChartColors(2);
  const loading = useLoadingDelay(1000);
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  // TODO: useAiAgent context not yet available
  // const { agentName, setAgentName } = useAiAgent();
  const agentName = 'Insight';
  const setAgentName = (_name: string) => {};
  const [activeSection, setActiveSection] = useState<PersonaSection>('purpose');
  const [timeRange, setTimeRange] = useState<TimeRange>('7 days');

  // Sparkline chart options helper
  const getSparklineOptions = (color: string): ApexOptions => {
    return {
      chart: {
        type: 'area',
        sparkline: { enabled: true },
        toolbar: { show: false },
      },
      colors: [color],
      fill: {
        type: 'gradient',
        gradient: {
          opacityFrom: 0.5,
          opacityTo: 0,
        },
      },
      stroke: {
        curve: 'smooth',
        width: 2,
      },
      tooltip: { enabled: false },
      xaxis: { labels: { show: false } },
      yaxis: { labels: { show: false } },
      grid: { show: false },
    };
  };

  // Main performance chart options
  const performanceChartOptions: ApexOptions = {
    chart: {
      type: 'line',
      toolbar: { show: false },
      fontFamily:
        'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif',
    },
    colors: chartColors.slice(0, 2),
    stroke: {
      curve: 'smooth',
      width: 3,
    },
    markers: {
      size: 4,
      shape: 'circle',
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories: Array.from({ length: 29 }, (_, i) => (i + 2).toString()),
      labels: {
        style: {
          colors:
            theme.palette.mode === 'dark'
              ? theme.palette.text.secondary
              : theme.palette.common.black,
        },
      },
    },
    yaxis: {
      labels: {
        show: false,
      },
    },
    grid: {
      show: true,
      strokeDashArray: 4,
    },
    legend: {
      show: false,
    },
    tooltip: {
      theme: theme.palette.mode,
    },
  };

  // Sparkline data
  const conversationsSparkline = [
    { data: [20, 25, 30, 28, 35, 40, 38, 42, 45, 48, 50, 52, 55, 58, 60] },
  ];
  const uptimeSparkline = [{ data: [18, 16, 17, 15, 16, 15, 14, 15, 14, 15, 14, 14, 14, 14, 14] }];
  const overallSparkline = [
    {
      data: [
        30000, 31000, 32000, 33000, 34000, 35000, 35100, 35200, 35300, 35400, 35500, 35550, 35580,
        35590, 35951,
      ],
    },
  ];

  // Performance chart data
  const performanceChartData = [
    {
      name: 'Current',
      data: [
        7200, 7300, 7500, 7400, 7600, 7800, 7700, 8000, 8100, 8200, 8300, 8400, 8350, 8500, 8600,
        8700, 8800, 8900, 9000, 9100, 9200, 9300, 9400, 9500, 9600, 9700, 9800, 9900, 8422,
      ],
    },
    {
      name: 'Previous',
      data: [
        6000, 6100, 6200, 6300, 6400, 6500, 6600, 6700, 6800, 6900, 7000, 7100, 7200, 7300, 7400,
        7500, 7600, 7700, 7800, 7900, 8000, 8100, 8200, 8300, 8400, 8500, 8600, 8700, 8800,
      ],
    },
  ];

  // Recent activities data
  type RecentActivity = {
    id: string;
    description: string;
    name: string;
    date: string;
    status?: string;
    statusColor?: 'success' | 'primary';
  };

  const recentActivities: RecentActivity[] = [
    {
      id: '1',
      description: 'Changed to 4.1 in order to test TrojAI',
      status: 'Published',
      statusColor: 'success',
      name: 'Olivia Rhye',
      date: 'Aug 15, 2025',
    },
    {
      id: '2',
      description: 'Test 18 Jul 001',
      status: 'auto',
      statusColor: 'primary',
      name: 'Phoenix Baker',
      date: 'Aug 15, 2025',
    },
    {
      id: '3',
      description: 'Purpose updated',
      name: 'Lana Steiner',
      date: 'Aug 15, 2025',
    },
    {
      id: '4',
      description: 'Purpose updated',
      name: 'Demi Wilkinson',
      date: 'Aug 15, 2025',
    },
    {
      id: '5',
      description: 'q',
      name: 'Candice Wu',
      date: 'Aug 15, 2025',
    },
  ];

  const renderSectionContent = () => {
    const sparklineOptionsGreen = getSparklineOptions('#3CCB7F');
    const sparklineOptionsRed = getSparklineOptions('#F04438');

    return (
      <Stack gap={2}>
        {/* Time Range Selector */}
        {/* <Stack
          direction="row"
          spacing={1}
        >
          {(['24 hours', '7 days', '30 days', '12 months'] as TimeRange[]).map((range) => (
            <Button
              key={range}
              variant={timeRange === range ? 'contained' : 'outlined'}
              onClick={() => setTimeRange(range)}
              sx={{
                textTransform: 'none',
                minWidth: 'auto',
                px: 2,
              }}
            >
              {range}
            </Button>
          ))}
        </Stack> */}

        {/* Metric Cards */}
        <Grid
          container
          spacing={3}
        >
          <Grid
            xs={12}
            lg={4}
          >
            <Card>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="flex-start"
                sx={{ p: 3 }}
              >
                <Stack spacing={1}>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Conversations
                  </Typography>
                  <Typography
                    variant="h4"
                    sx={{ fontWeight: 600 }}
                  >
                    1,280
                  </Typography>
                  <Stack
                    direction="row"
                    spacing={0.5}
                    alignItems="center"
                  >
                    <ArrowUpwardIcon sx={{ fontSize: 16, color: 'success.main' }} />
                    <Typography
                      variant="body2"
                      sx={{ color: 'success.main' }}
                    >
                      15% vs last 30 days
                    </Typography>
                  </Stack>
                </Stack>
                <Box sx={{ width: 120, height: 60 }}>
                  <Chart
                    options={sparklineOptionsGreen}
                    series={conversationsSparkline}
                    type="area"
                    height={60}
                  />
                </Box>
              </Stack>
            </Card>
          </Grid>

          <Grid
            xs={12}
            lg={4}
          >
            <Card>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="flex-start"
                sx={{ p: 3 }}
              >
                <Stack spacing={1}>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Uptime
                  </Typography>
                  <Typography
                    variant="h4"
                    sx={{ fontWeight: 600 }}
                  >
                    14
                  </Typography>
                  <Stack
                    direction="row"
                    spacing={0.5}
                    alignItems="center"
                  >
                    <ArrowDownwardIcon sx={{ fontSize: 16, color: 'error.main' }} />
                    <Typography
                      variant="body2"
                      sx={{ color: 'error.main' }}
                    >
                      10% vs last 30 days
                    </Typography>
                  </Stack>
                </Stack>
                <Box sx={{ width: 120, height: 60 }}>
                  <Chart
                    options={sparklineOptionsRed}
                    series={uptimeSparkline}
                    type="area"
                    height={60}
                  />
                </Box>
              </Stack>
            </Card>
          </Grid>

          <Grid
            xs={12}
            lg={4}
          >
            <Card>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="flex-start"
                sx={{ p: 3 }}
              >
                <Stack spacing={1}>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Overall performance
                  </Typography>
                  <Typography
                    variant="h4"
                    sx={{ fontWeight: 600 }}
                  >
                    35,951
                  </Typography>
                  <Stack
                    direction="row"
                    spacing={0.5}
                    alignItems="center"
                  >
                    <ArrowUpwardIcon sx={{ fontSize: 16, color: 'success.main' }} />
                    <Typography
                      variant="body2"
                      sx={{ color: 'success.main' }}
                    >
                      20% vs last 30 days
                    </Typography>
                  </Stack>
                </Stack>
                <Box sx={{ width: 120, height: 60 }}>
                  <Chart
                    options={sparklineOptionsGreen}
                    series={overallSparkline}
                    type="area"
                    height={60}
                  />
                </Box>
              </Stack>
            </Card>
          </Grid>
        </Grid>

        {/* Main Content Area - Graph and Recent Activities */}
        <Grid
          container
          spacing={3}
        >
          {/* Performance Graph */}
          <Grid
            xs={12}
            lg={7}
          >
            <Card>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ p: 3, pb: 2 }}
              >
                <Stack spacing={0.5}>
                  <Typography
                    variant="h6"
                    sx={{ fontWeight: 600 }}
                  >
                    Overall performance
                  </Typography>
                  <Typography
                    variant="h4"
                    sx={{ fontWeight: 600 }}
                  >
                    8,422
                  </Typography>
                  <Stack
                    direction="row"
                    spacing={0.5}
                    alignItems="center"
                  >
                    <ArrowUpwardIcon sx={{ fontSize: 16, color: 'success.main' }} />
                    <Typography
                      variant="body2"
                      sx={{ color: 'success.main' }}
                    >
                      3.2% vs last 30 days
                    </Typography>
                  </Stack>
                </Stack>
              </Stack>
              <Box sx={{ p: 3, pt: 0 }}>
                <Chart
                  options={performanceChartOptions}
                  series={performanceChartData}
                  type="line"
                  height={350}
                />
              </Box>
            </Card>
          </Grid>

          {/* Recent Activities */}
          <Grid
            xs={12}
            lg={5}
          >
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ p: 2 }}
              >
                <Typography
                  variant="h6"
                  sx={{ fontWeight: 600 }}
                >
                  Recent activities
                </Typography>
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                >
                  <Link
                    component="button"
                    variant="body2"
                    sx={{ textDecoration: 'none', cursor: 'pointer' }}
                  >
                    View all
                  </Link>
                  <IconButton size="small">
                    <MoreVertIcon fontSize="small" />
                  </IconButton>
                </Stack>
              </Stack>
              <Box
                sx={{
                  flex: 1,
                  overflow: 'auto',
                }}
              >
                <Stack sx={{ px: 2 }}>
                  <Table>
                    <TableHead sx={{ borderBottom: '1px solid #E0E0E0' }}>
                      <TableRow>
                        <TableCell
                          sx={{
                            textTransform: 'none',
                            fontWeight: 500,
                            color: 'text.secondary',
                          }}
                        >
                          Description
                        </TableCell>
                        <TableCell
                          align="right"
                          sx={{
                            textTransform: 'none',
                            fontWeight: 500,
                            color: 'text.secondary',
                          }}
                        >
                          Timestamp
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {recentActivities.map((activity, index) => (
                        <>
                          <TableRow key={index}>
                            <TableCell>
                              <Stack
                                direction="row"
                                spacing={1}
                                alignItems="center"
                                flexWrap="wrap"
                              >
                                <Typography
                                  variant="body2"
                                  sx={{ fontSize: '14px' }}
                                >
                                  <strong>{activity.id}</strong> - {activity.description}
                                </Typography>
                                {activity.status && (
                                  <Chip
                                    label={activity.status}
                                    color={activity.statusColor as 'success' | 'primary'}
                                    size="small"
                                    sx={{
                                      width: 'fit-content',
                                      height: 20,
                                      fontSize: '0.75rem',
                                      fontWeight: 500,
                                      backgroundColor:
                                        activity.statusColor === 'success'
                                          ? 'rgba(60, 203, 127, 0.1)'
                                          : 'rgba(99, 102, 241, 0.1)',
                                      color:
                                        activity.statusColor === 'success'
                                          ? 'rgb(60, 203, 127)'
                                          : 'rgb(99, 102, 241)',
                                      '& .MuiChip-label': {
                                        px: 1,
                                      },
                                    }}
                                  />
                                )}
                              </Stack>
                            </TableCell>
                            <TableCell align="right">
                              <Stack
                                spacing={0}
                                alignItems="flex-end"
                              >
                                <Typography
                                  variant="body2"
                                  sx={{ fontWeight: 500 }}
                                >
                                  {activity.name}
                                </Typography>
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                >
                                  {activity.date}
                                </Typography>
                              </Stack>
                            </TableCell>
                          </TableRow>
                          <Divider />
                        </>
                      ))}
                    </TableBody>
                  </Table>
                </Stack>
              </Box>
            </Card>
          </Grid>
        </Grid>
      </Stack>
    );
  };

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
                    href={paths.dashboard.aiAugment}
                    variant="h2"
                  >
                    AI Agents
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    Create Agent
                  </Link>
                </Breadcrumbs>
              </Stack>
            </>
          }
          subTitle="Initiate the user creation process by providing the required details below"
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent]);

  return (
    <>
      <Grid
        container
      >
        <Grid
          xs={12}
          lg={12}
        >
          <Box>
            {renderSectionContent()}
          </Box>
        </Grid>
      </Grid>
    </>
  );
};

export default Page;
