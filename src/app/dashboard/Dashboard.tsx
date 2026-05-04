'use client';

import Image from 'next/image';
import Grid from '@mui/material/Unstable_Grid2';
import {
  Stack,
  Box,
  Skeleton,
  CardContent,
  Card,
  Divider,
  Autocomplete,
  TextField,
  LinearProgress,
  Tabs,
  Tab,
  ToggleButtonGroup,
  ToggleButton,
  Avatar,
  SvgIcon,
  Chip,
} from '@mui/material';
import Typography from '@mui/material/Typography';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { useEffect, useState } from 'react';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFile, faCheck, faClock, faListCheck } from '@fortawesome/pro-regular-svg-icons';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { DashboardBarChart } from 'src/sections/dashboard/dashboard-charts/bar-chart';
import { DashboardLineChart } from 'src/sections/dashboard/dashboard-charts/line-chart';
import { DashboardLineChartDaily } from 'src/sections/dashboard/dashboard-charts/line-chart-daily';
import { DashboardPieChart } from 'src/sections/dashboard/dashboard-charts/pie-chart';
import { DashboardScatterChart } from 'src/sections/dashboard/dashboard-charts/scatter-chart';
import { DashboardBarChartManufacturer } from 'src/sections/dashboard/dashboard-charts/bar-chart-manufacturer';
import { DashboardBarChartTicketSmall } from 'src/sections/dashboard/dashboard-charts/bar-chart-tickets-small';
import { DashboardBarChartAssetSmall } from 'src/sections/dashboard/dashboard-charts/bar-chart-assets-small';
import { DashboardBarChartEventSmall } from 'src/sections/dashboard/dashboard-charts/bar-chart-events-small';
import { DashboardBarChartLeaseSmall } from 'src/sections/dashboard/dashboard-charts/bar-chart-lease-small';
import { DashboardBarChartDaily } from 'src/sections/dashboard/dashboard-charts/bar-chart-daily';
import BarCharts from 'src/custom-components/apex-charts/bar-chart';
import { alpha } from '@mui/system/colorManipulator';
import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import { CustomChartCard } from 'src/custom-components/custom-card/charts-cards-component/custom-chart-card';
import { margin } from '@mui/system';
import AiDashboard from './Ai-Dashboard';

const Plan = [
  {
    id: 0,
    name: '5G RAN Deployment',
  },
  {
    id: 1,
    name: 'Asset Audit',
  },
  {
    id: 2,
    name: 'Power System Upgrade',
  },
  {
    id: 3,
    name: 'Built to Suit Towers',
  },
  {
    id: 4,
    name: 'Nationwide IoT Rollout',
  },
  {
    id: 5,
    name: 'Antenna Installation',
  },
  {
    id: 6,
    name: 'Fiber Deployment',
  },
  {
    id: 7,
    name: 'Capacity Enhancement',
  },
  {
    id: 8,
    name: 'EV Charger Deployment',
  },
  {
    id: 9,
    name: 'Urban Wi-Fi Network Deployment',
  },
  {
    id: 10,
    name: 'Telecom Site Safety Upgrades',
  },
];

const Assessments = [
  {
    id: 0,
    name: 'Initial Assessment',
  },
  {
    id: 1,
    name: 'PAC',
  },
  {
    id: 2,
    name: 'Asset Audit',
  },
  {
    id: 3,
    name: 'Installation',
  },
  {
    id: 4,
    name: 'Backhaul Troubleshooting',
  },
  {
    id: 5,
    name: 'Site Acquisition Report - SAR',
  },
  {
    id: 6,
    name: 'Site Entry Control',
  },
  {
    id: 7,
    name: 'Preventive Maintenance',
  },
  {
    id: 8,
    name: 'C&I Acceptance',
  },
];

const Tickets = [
  { label: 'Created', year: 1994 },
  { label: 'Approved', year: 1972 },
  { label: 'Rejected', year: 1974 },
  { label: 'Completed', year: 1975 },
];
const Assets = [
  { label: 'Created', year: 1994 },
  { label: 'Faulty', year: 1972 },
  { label: 'Fire Burnt', year: 1974 },
  { label: 'In-Transit', year: 1975 },
];
const Events = [
  { label: 'Mid-Atlantic', year: 1994 },
  { label: 'Southeast', year: 1972 },
  { label: 'Great Lakes', year: 1974 },
  { label: 'Northeast', year: 1975 },
];

interface TicketTabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TicketTabPanel(props: TicketTabPanelProps) {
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
        <Box sx={{ pt: 2, pb: 1 }}>
          <div>{children}</div>
        </Box>
      )}
    </div>
  );
}

function TicketTabProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

function AssetTabProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

function AssetInnerTabProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

const Dashboard = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const loading = useLoadingDelay(1000);
  const [selectedProjectPlan, setSelectedProjectPlan] = useState<string[]>([]);
  const [selectedAssesment, setSelectedAssesment] = useState<string[]>([]);

  const [dashboardMode, setDashboardMode] = useState<'Default' | 'Custom'>('Default');

  const DASHBOARD_MODULES = [
    { module: 'Tickets', dashboardId: '03d15cae-e8a9-4ef0-aa43-ddd8f0c04063' },
    { module: 'Projects', dashboardId: '5a150d20-e888-4f85-9ca0-eee037722632' },
    { module: 'Assets', dashboardId: '7484009e-ce82-4cea-8430-33b0b130cd3a' },
  ];
  const [selectedModule, setSelectedModule] = useState<string>(DASHBOARD_MODULES[0].module);

  const [ticketValue, setticketValue] = useState(0);
  const [assetValue, setassetValue] = useState(0);
  const [assetInnerValue, setassetInnerValue] = useState(0);
  const theme = useTheme();
  const isFeatureEnabled: boolean = localStorage.getItem('openDrawer') === 'true';
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1367));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const SmallTabletSize = useMediaQuery(theme.breakpoints.down(900) && theme.breakpoints.up(500));
  const MobileSize = useMediaQuery(theme.breakpoints.down(500));
  const [toggleTicketButtonOption, setToggleTicketButtonOption] = useState<string | null>(
    'Monthly'
  );
  const [toggleAssetButtonOption, setToggleAssetButtonOption] = useState<string | null>('Monthly');

  const handleTicketChange = (event: React.MouseEvent<HTMLElement>, newOption: string) => {
    setToggleTicketButtonOption(newOption);
  };

  const handleAssetChange = (event: React.MouseEvent<HTMLElement>, newOption: string) => {
    setToggleAssetButtonOption(newOption);
  };

  const TicketTabChange = (event: React.SyntheticEvent, tabValue: number) => {
    setticketValue(tabValue);
  };

  const AssetTabChange = (event: React.SyntheticEvent, tabValue: number) => {
    setassetValue(tabValue);
  };

  const AssetInnerTabChange = (event: React.SyntheticEvent, tabValue: number) => {
    setassetInnerValue(tabValue);
  };

  // ---------------------------------------- Responsive Functions and Elements

  const getDrawerOpenWidth = (
    macSize: boolean,
    laptopSize: boolean,
    laptopSmallSize: boolean
  ): number => {
    if (macSize && !laptopSize) {
      return 620;
    } else if (laptopSize && !laptopSmallSize) {
      return 540;
    } else if (laptopSmallSize) {
      return 490;
    } else {
      return 750;
    }
  };

  const getDrawerCloseWidth = (
    macSize: boolean,
    laptopSize: boolean,
    laptopSmallSize: boolean
  ): number => {
    if (macSize && !laptopSize) {
      return 730;
    } else if (laptopSize && !laptopSmallSize) {
      return 640;
    } else if (laptopSmallSize) {
      return 610;
    } else {
      return 870;
    }
  };

  const getDrawerOpenFullWidth = (
    macSize: boolean,
    laptopSize: boolean,
    laptopSmallSize: boolean
  ): number => {
    if (macSize && !laptopSize) {
      return 1250;
    } else if (laptopSize && !laptopSmallSize) {
      return 1050;
    } else if (laptopSmallSize) {
      return 950;
    } else {
      return 1500;
    }
  };

  const getDrawerCloseFullWidth = (
    macSize: boolean,
    laptopSize: boolean,
    laptopSmallSize: boolean
  ): number => {
    if (macSize && !laptopSize) {
      return 1450;
    } else if (laptopSize && !laptopSmallSize) {
      return 1300;
    } else if (laptopSmallSize) {
      return 1240;
    } else {
      return 1800;
    }
  };

  const drawerOpenResponsiveHalfWidth = getDrawerOpenWidth(macSize, laptopSize, laptopSmallSize);
  const drawerCloseResponsiveHalfWidth = getDrawerCloseWidth(macSize, laptopSize, laptopSmallSize);
  const drawerOpenResponsiveFullWidth = getDrawerOpenFullWidth(
    macSize,
    laptopSize,
    laptopSmallSize
  );
  const drawerCloseResponsiveFullWidth = getDrawerCloseFullWidth(
    macSize,
    laptopSize,
    laptopSmallSize
  );

  return (
    <>
      <Stack p={2}>
        {/* <Divider sx={{ mb: 2, borderColor: 'neutral.200' }} /> */}
        <Grid
          container
          spacing={2}
          px={1}
        >
          <Grid
            xs={12}
            sm={6}
            md={6}
            lg={6}
            alignItems={'center'}
            display={'flex'}
          >
            {loading ? (
              <Skeleton
                width={200}
                height={40}
              />
            ) : (

              <Typography variant="h5">Dashboard</Typography>

            )}
          </Grid>
          <Grid
            xs={12}
            sm={6}
            md={6}
            lg={6}
            display={'flex'}
            justifyContent={'flex-end'}
            alignItems={'center'}
            gap={2}
          >
            {dashboardMode === 'Default' && (
              <>
                <Typography variant="subtitle1">
                  {loading ? (
                    <Skeleton
                      width={100}
                      height={30}
                    />
                  ) : (
                    'Projects'
                  )}
                </Typography>
                {loading ? (
                  <Skeleton
                    width={200}
                    height={40}
                  />
                ) : (
                  <Autocomplete
                    className="no-label-autocomplete"
                    size="small"
                    options={Plan.map((type) => type.name).concat(selectedProjectPlan)}
                    sx={{ width: 300 }}
                    value={Plan[0]?.name || ''}
                    filterSelectedOptions
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        fullWidth
                        placeholder="Select Project"
                      />
                    )}
                  />
                )}
              </>
            )}

            {loading ? (
              <Skeleton
                width={200}
                height={40}
              />
            ) : (
              <Stack direction="row" alignItems="center" gap={2}>
                <ToggleButtonGroup
                  value={dashboardMode}
                  exclusive
                  size="small"
                  onChange={(_e, val) => { if (val) setDashboardMode(val); }}
                  sx={{
                    border: '1px solid',
                    borderColor: theme.palette.mode === 'dark' ? 'grey.800' : 'grey.200',
                    backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white',
                    '& .MuiToggleButtonGroup-grouped': {
                      border: 0,
                      '&:not(:first-of-type)': {
                        borderLeft: '1px solid',
                        borderColor: theme.palette.mode === 'dark' ? 'grey.800' : 'grey.200',
                      },
                    },
                    '& .MuiToggleButton-root': {
                      textTransform: 'none',
                      px: 2,
                      '&.Mui-selected': {
                        backgroundColor: theme.palette.primary.main,
                        color: theme.palette.primary.contrastText,
                        '&:hover': {
                          backgroundColor: theme.palette.primary.dark,
                        },
                      },
                    },
                  }}
                >
                  <ToggleButton value="Default">Default</ToggleButton>
                  <ToggleButton value="Custom">Custom</ToggleButton>
                </ToggleButtonGroup>
              </Stack>
            )}
          </Grid>
        </Grid>
        <Divider sx={{ my: 2, borderColor: 'neutral.200' }} />

        {dashboardMode === 'Custom' ? (
          <>
            <Stack direction="row" alignItems="center" gap={1} sx={{ mb: 0 }}>
              {DASHBOARD_MODULES.map(({ module }) => (
                <Chip
                  key={module}
                  label={module}
                  color={selectedModule === module ? 'primary' : 'default'}
                  onClick={() => setSelectedModule(module)}
                  sx={{ fontSize: '14px', height: 32, px: 0 }}
                />
              ))}
            </Stack>
            <AiDashboard dashboardId={DASHBOARD_MODULES.find((d) => d.module === selectedModule)?.dashboardId} />
          </>
        ) : (
          <>
            <Grid
              container
              spacing={2}
            >
              <Grid
                xs={SmallTabletSize ? 6 : 12}
                md={tabletSize ? 3 : 2}
                lg={laptopSize ? 3 : 2}
              >
                <CustomWidgetCard
                  widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
                  showAvatarLeft={true}
                  avatarColor="#6366f1"
                  avatarIcon={faFile}
                  showTitleAndValue={true}
                  showCardContent={false}
                  title="Tasks"
                  showAmount={true}
                  amount="11"
                  cardHeight="88px"
                />
              </Grid>

              <Grid
                xs={SmallTabletSize ? 6 : 12}
                md={tabletSize ? 3 : 2}
                lg={laptopSize ? 3 : 2}
              >
                <CustomWidgetCard
                  widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
                  showAvatarLeft={true}
                  avatarColor="#10b981"
                  avatarIcon={faCheck}
                  showTitleAndValue={true}
                  showCardContent={false}
                  title="Completed"
                  showAmount={true}
                  amount="2"
                  cardHeight="88px"
                />
              </Grid>

              <Grid
                xs={SmallTabletSize ? 6 : 12}
                md={tabletSize ? 3 : 2}
                lg={laptopSize ? 3 : 2}
              >
                <CustomWidgetCard
                  widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
                  showAvatarLeft={true}
                  avatarColor="#f79009"
                  avatarIcon={faClock}
                  showTitleAndValue={true}
                  showCardContent={false}
                  title="In Progress"
                  showAmount={true}
                  amount="4"
                  cardHeight="88px"
                />
              </Grid>

              <Grid
                xs={SmallTabletSize ? 6 : 12}
                md={tabletSize ? 3 : 2}
                lg={laptopSize ? 3 : 2}
              >
                <CustomWidgetCard
                  widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
                  showAvatarLeft={true}
                  avatarColor="#a4a8ad"
                  avatarIcon={faListCheck}
                  showTitle={true}
                  showTitleAndValue={true}
                  showCardContent={false}
                  title="To Do"
                  showAmount={true}
                  amount="5"
                  cardHeight="88px"
                />
              </Grid>

              <Grid
                xs={12}
                md={tabletSize ? 12 : 4}
                lg={laptopSize ? 12 : 4}
              >
                <CustomWidgetCard
                  showOnlyContent={true}
                  content={
                    <>
                      <Stack
                        padding={2}
                        justifyContent={'center'}
                        sx={{ width: '100%' }}
                      >
                        <LinearProgress
                          variant="determinate"
                          color="success"
                          value={44}
                          sx={{ height: 32, borderRadius: 12 }}
                        />
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                          mt="4px !important"
                          px={1}
                        >
                          <Typography
                            variant="body2"
                            color="text.secondary"
                          >
                            Start Date: 5/22/2024
                          </Typography>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                          >
                            End Date: 12/31/2024
                          </Typography>
                        </Stack>
                      </Stack>
                    </>
                  }
                  cardHeight="88px"
                />
              </Grid>
            </Grid>

            <Grid container>
              <Grid
                xs={12}
                md={12}
                lg={12}
                pt={2}
              >
                <CustomChartCard
                  title="Task Progress - Location wise"
                  showStatus={false}
                  showContent={true}
                  content={
                    <>
                      {loading ? (
                        <Skeleton
                          width={'100%'}
                          height={600}
                        />
                      ) : (
                        <Image
                          src="/assets/charts/funnel-chart.svg"
                          alt="Task Progress"
                          width={800}
                          height={400}
                          style={{ width: '100%', height: 'auto' }}
                        />
                      )}
                    </>
                  }
                />
              </Grid>
            </Grid>

            <Grid container>
              <Grid
                xs={12}
                md={12}
                lg={12}
                pt={2}
              >
                <CustomChartCard
                  title="Project Timeline Overview"
                  showStatus={false}
                  showContent={true}
                  content={
                    <>
                      {loading ? (
                        <Skeleton
                          width={'100%'}
                          height={600}
                        />
                      ) : (
                        <Image
                          src="/assets/dashboard/chart-2.svg"
                          alt="Project Timeline"
                          width={800}
                          height={400}
                          style={{ width: '100%', height: 'auto' }}
                        />
                      )}
                    </>
                  }
                />
              </Grid>
            </Grid>

            <Grid
              container
              spacing={2}
              pt={1}
            >
              <Grid
                xs={12}
                md={12}
                lg={6}
                pt={2}
              >
                <CustomChartCard
                  title="Tickets"
                  showStatus={true}
                  showHeaderContent={true}
                  headerContent={
                    <>
                      <Stack
                        mt={-2.5}
                        sx={{ height: '19px' }}
                      >
                        <Autocomplete
                          options={Assessments.map((type) => type.name).concat(selectedAssesment)}
                          sx={{ width: 220 }}
                          className="no-label-autocomplete"
                          size="small"
                          filterSelectedOptions
                          value={Assessments[0]?.name || ''}
                          renderInput={(params) => (
                            <TextField
                              variant="outlined"
                              {...params}
                              fullWidth
                              label="Workflow"
                            />
                          )}
                        />
                      </Stack>
                    </>
                  }
                  statusContent={
                    <>
                      <Grid
                        container
                        spacing={2}
                      >
                        <Grid
                          lg={4}
                          md={4}
                          sm={4}
                          xs={12}
                        >
                          <Stack
                            flexDirection="row"
                            alignItems="center"
                          >
                            <Stack sx={{ height: '66px', marginTop: '-28px', marginLeft: '-15px' }}>
                              {/* <DashboardBarChartTicketSmall /> */}

                              <BarCharts
                                Categories={['Planned for today', 'Overdue', 'Rejected']}
                                BarWidth={10}
                                ShowLegend={false}
                                ShowLablesXaxis={false}
                                ShowLablesYaxis={false}
                                BarColors={['#6366F1']}
                                BarRadius={0}
                                FixesTooltip={true}
                                BarData={[
                                  {
                                    name: '',
                                    data: [6, 3, 2],
                                  },
                                ]}
                                Width={80}
                                Height={100}
                              />
                            </Stack>
                            <Stack mt={1}>
                              <Typography>
                                <strong>Status</strong>
                              </Typography>
                            </Stack>
                          </Stack>
                        </Grid>

                        <Grid
                          lg={4}
                          md={4}
                          sm={4}
                          xs={12}
                          mt={MobileSize ? 3.5 : 0}
                        >
                          <Stack gap={MobileSize ? 2 : 0}>
                            <Typography variant="subtitle1">
                              <strong>6</strong> Planned for today
                            </Typography>
                            <Typography variant="subtitle1">
                              <strong>3</strong> Overdue
                            </Typography>
                          </Stack>
                        </Grid>

                        <Grid
                          lg={4}
                          md={4}
                          sm={4}
                          xs={12}
                          mt={MobileSize ? 0.5 : 0}
                        >
                          <Stack gap={MobileSize ? 2 : 0}>
                            <Typography variant="subtitle1">
                              <strong>2</strong> Rejected
                            </Typography>
                          </Stack>
                        </Grid>
                      </Grid>
                    </>
                  }
                  toggleButtonContent={[
                    {
                      label: 'Monthly',
                      content: (
                        <Stack alignItems={'center'} width={'100%'}>
                          <DashboardLineChart />
                        </Stack>
                      ),
                    },
                    {
                      label: 'Daily',
                      content: (
                        <Stack alignItems={'center'} width={'100%'}>
                          <DashboardLineChartDaily />
                        </Stack>
                      ),
                    },
                  ]}
                />
              </Grid>
              <Grid
                xs={12}
                md={12}
                lg={6}
                pt={2}
              >
                <CustomChartCard
                  title="Assets"
                  showStatus={true}
                  statusContent={
                    <Grid
                      container
                      spacing={2}
                    >
                      <Grid
                        lg={4}
                        md={4}
                        sm={4}
                        xs={12}
                      >
                        <Stack
                          flexDirection="row"
                          alignItems="center"
                        >
                          <Stack sx={{ height: '66px', marginTop: '-28px', marginLeft: '-15px' }}>
                            {/* <DashboardBarChartAssetSmall /> */}

                            <BarCharts
                              Categories={['RMA', 'Faulty', 'Damaged', 'In-transit']}
                              BarWidth={10}
                              ShowLegend={false}
                              ShowLablesXaxis={false}
                              ShowLablesYaxis={false}
                              BarColors={['#6366F1']}
                              BarRadius={0}
                              FixesTooltip={true}
                              BarData={[
                                {
                                  name: '',
                                  data: [8, 3, 4, 12],
                                },
                              ]}
                              Width={80}
                              Height={100}
                            />
                          </Stack>
                          <Stack mt={1}>
                            <Typography>
                              <strong>Status</strong>
                            </Typography>
                          </Stack>
                        </Stack>
                      </Grid>

                      <Grid
                        lg={4}
                        md={4}
                        sm={4}
                        xs={12}
                        mt={MobileSize ? 3.5 : 0}
                      >
                        <Stack gap={MobileSize ? 2 : 0}>
                          <Typography variant="subtitle1">
                            <strong>8</strong> RMA
                          </Typography>
                          <Typography variant="subtitle1">
                            <strong>3</strong> Faulty
                          </Typography>
                        </Stack>
                      </Grid>

                      <Grid
                        lg={4}
                        md={4}
                        sm={4}
                        xs={12}
                        mt={MobileSize ? 0.5 : 0}
                      >
                        <Stack gap={MobileSize ? 2 : 0}>
                          <Typography variant="subtitle1">
                            <strong>4</strong> Damaged
                          </Typography>
                          <Typography variant="subtitle1">
                            <strong>12</strong> In-transit
                          </Typography>
                        </Stack>
                      </Grid>
                    </Grid>
                  }
                  tabsContent={[
                    {
                      label: 'Asset Timeline',
                      toggleOptions: [
                        {
                          label: 'Monthly',
                          content: (
                            <Stack alignItems={'center'} width={'100%'}>
                              <BarCharts
                                Categories={[
                                  'May 2024',
                                  'Jun 2024',
                                  'Jul 2024',
                                  'Aug 2024',
                                  'Sep 2024',
                                ]}
                                BarColors={['#6366F1', '#FFB800', '#F23333', '#3CCB7F']}
                                ShowBarNumber={true}
                                BarWidth={20}
                                BarRadius={8}
                                BarNumberOffsetY={-20}
                                Width={
                                  '100%'
                                }
                                Height={'450px'}
                                ResponsiveSize={[
                                  {
                                    breakpoint: 1930,
                                    options: {
                                      chart: {
                                        height: 450,
                                      },
                                      plotOptions: {
                                        bar: {
                                          borderRadius: 4,
                                          columnWidth: 22,
                                        },
                                      },
                                      legend: {
                                        itemMargin: {
                                          horizontal: 20,
                                        },
                                      },
                                    },
                                  },
                                  {
                                    breakpoint: 1610,
                                    options: {
                                      chart: {
                                        height: 450,
                                      },
                                      plotOptions: {
                                        bar: {
                                          borderRadius: 4,
                                          columnWidth: 22,
                                        },
                                      },
                                      legend: {
                                        itemMargin: {
                                          horizontal: 10,
                                        },
                                      },
                                    },
                                  },
                                  {
                                    breakpoint: 1450,
                                    options: {
                                      chart: {
                                        height: 400,
                                      },
                                      plotOptions: {
                                        bar: {
                                          borderRadius: 4,
                                          columnWidth: 22,
                                        },
                                      },
                                      legend: {
                                        width: '100%',
                                        itemMargin: {
                                          horizontal: 10,
                                        },
                                      },
                                    },
                                  },
                                  {
                                    breakpoint: 1370,
                                    options: {
                                      chart: {
                                        height: 350,
                                      },
                                      plotOptions: {
                                        bar: {
                                          borderRadius: 4,
                                          columnWidth: 22,
                                        },
                                      },
                                      legend: {
                                        width: '100%',
                                        itemMargin: {
                                          horizontal: 10,
                                        },
                                      },
                                    },
                                  },
                                  {
                                    breakpoint: 1030,
                                    options: {
                                      chart: {
                                        height: 350,
                                      },
                                      plotOptions: {
                                        bar: {
                                          borderRadius: 4,
                                          columnWidth: 22,
                                        },
                                      },
                                      legend: {
                                        width: '100%',
                                        itemMargin: {
                                          horizontal: 10,
                                        },
                                      },
                                    },
                                  },
                                  {
                                    breakpoint: 450,
                                    options: {
                                      chart: {
                                        height: 350,
                                      },
                                      plotOptions: {
                                        bar: {
                                          borderRadius: 4,
                                          columnWidth: 14,
                                        },
                                      },
                                      legend: {
                                        width: '100%',
                                        itemMargin: {
                                          horizontal: 10,
                                        },
                                      },
                                    },
                                  },
                                ]}
                                BarData={[
                                  {
                                    name: 'Created',
                                    data: [77, 82, 58, 78, 22],
                                  },
                                  {
                                    name: 'Faulty',
                                    data: [25, 20, 15, 17, 21],
                                  },
                                  {
                                    name: 'Fire Burnt',
                                    data: [10, 7, 6, 12, 8],
                                  },
                                  {
                                    name: 'In-Transit',
                                    data: [30, 36, 24, 20, 32],
                                  },
                                ]}
                              />
                            </Stack>
                          ),
                        },
                        {
                          label: 'Daily',
                          content: (
                            <Stack alignItems={'center'}>
                              <BarCharts
                                Categories={['1 Jul', '2 Jul', '3 Jul', '4 Jul', '5 Jul']}
                                BarColors={['#6366F1', '#FFB800', '#F23333', '#3CCB7F']}
                                ShowBarNumber={true}
                                BarWidth={20}
                                BarRadius={8}
                                BarNumberOffsetY={-20}
                                Width={
                                  '100%'
                                }
                                Height={'450px'}
                                ResponsiveSize={[
                                  {
                                    breakpoint: 1930,
                                    options: {
                                      chart: {
                                        height: 450,
                                      },
                                      plotOptions: {
                                        bar: {
                                          borderRadius: 4,
                                          columnWidth: 22,
                                        },
                                      },
                                      legend: {
                                        itemMargin: {
                                          horizontal: 20,
                                        },
                                      },
                                    },
                                  },
                                  {
                                    breakpoint: 1610,
                                    options: {
                                      chart: {
                                        height: 450,
                                      },
                                      plotOptions: {
                                        bar: {
                                          borderRadius: 4,
                                          columnWidth: 22,
                                        },
                                      },
                                      legend: {
                                        itemMargin: {
                                          horizontal: 10,
                                        },
                                      },
                                    },
                                  },
                                  {
                                    breakpoint: 1450,
                                    options: {
                                      chart: {
                                        height: 400,
                                      },
                                      plotOptions: {
                                        bar: {
                                          borderRadius: 4,
                                          columnWidth: 22,
                                        },
                                      },
                                      legend: {
                                        width: '100%',
                                        itemMargin: {
                                          horizontal: 10,
                                        },
                                      },
                                    },
                                  },
                                  {
                                    breakpoint: 1370,
                                    options: {
                                      chart: {
                                        height: 350,
                                      },
                                      plotOptions: {
                                        bar: {
                                          borderRadius: 4,
                                          columnWidth: 22,
                                        },
                                      },
                                      legend: {
                                        width: '100%',
                                        itemMargin: {
                                          horizontal: 10,
                                        },
                                      },
                                    },
                                  },
                                  {
                                    breakpoint: 1030,
                                    options: {
                                      chart: {
                                        height: 350,
                                      },
                                      plotOptions: {
                                        bar: {
                                          borderRadius: 4,
                                          columnWidth: 22,
                                        },
                                      },
                                      legend: {
                                        width: '100%',
                                        itemMargin: {
                                          horizontal: 10,
                                        },
                                      },
                                    },
                                  },
                                  {
                                    breakpoint: 450,
                                    options: {
                                      chart: {
                                        height: 350,
                                      },
                                      plotOptions: {
                                        bar: {
                                          borderRadius: 4,
                                          columnWidth: 14,
                                        },
                                      },
                                      legend: {
                                        width: '100%',
                                        itemMargin: {
                                          horizontal: 10,
                                        },
                                      },
                                    },
                                  },
                                ]}
                                BarData={[
                                  {
                                    name: 'Created',
                                    data: [77, 82, 58, 78, 22],
                                  },
                                  {
                                    name: 'Faulty',
                                    data: [25, 20, 15, 17, 21],
                                  },
                                  {
                                    name: 'Fire Burnt',
                                    data: [10, 7, 6, 12, 8],
                                  },
                                  {
                                    name: 'In-Transit',
                                    data: [30, 36, 24, 20, 32],
                                  },
                                ]}
                              />
                            </Stack>
                          ),
                        },
                      ],
                    },
                    {
                      label: 'Manufacturer',
                      content: (
                        <Stack alignItems={'center'}>
                          <BarCharts
                            Categories={['Ericsson', 'Perkins', 'Nokia', 'Eltek', 'EnerSys', 'Exide']}
                            BarColors={['#6366F1']}
                            Width={
                              '100%'
                            }
                            Height={'500px'}
                            ResponsiveSize={[
                              {
                                breakpoint: 1930,
                                options: {
                                  chart: {
                                    height: 500,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 22,
                                    },
                                  },
                                  legend: {
                                    itemMargin: {
                                      horizontal: 15,
                                    },
                                  },
                                },
                              },
                              {
                                breakpoint: 1610,
                                options: {
                                  chart: {
                                    height: 515,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 22,
                                    },
                                  },
                                  legend: {
                                    itemMargin: {
                                      horizontal: 10,
                                    },
                                  },
                                },
                              },
                              {
                                breakpoint: 1450,
                                options: {
                                  chart: {
                                    height: 466,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 22,
                                    },
                                  },
                                  legend: {
                                    width: '100%',
                                    itemMargin: {
                                      horizontal: 10,
                                    },
                                  },
                                },
                              },
                              {
                                breakpoint: 1370,
                                options: {
                                  chart: {
                                    height: 415,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 22,
                                    },
                                  },
                                  legend: {
                                    width: '100%',
                                    itemMargin: {
                                      horizontal: 10,
                                    },
                                  },
                                },
                              },
                              {
                                breakpoint: 1030,
                                options: {
                                  chart: {
                                    height: 400,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 22,
                                    },
                                  },
                                  legend: {
                                    width: '100%',
                                    itemMargin: {
                                      horizontal: 10,
                                    },
                                  },
                                },
                              },
                              {
                                breakpoint: 450,
                                options: {
                                  chart: {
                                    height: 400,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 22,
                                    },
                                  },
                                  legend: {
                                    width: '100%',
                                    itemMargin: {
                                      horizontal: 10,
                                    },
                                  },
                                },
                              },
                            ]}
                            BarData={[
                              {
                                name: '',
                                data: [230, 380, 170, 420, 390, 310],
                              },
                            ]}
                          />
                        </Stack>
                      ),
                    },
                  ]}
                />
              </Grid>
            </Grid>

            <Grid
              container
              spacing={2}
              pt={1}
            >
              <Grid
                xs={12}
                md={12}
                lg={6}
                pt={2}
              >
                <CustomChartCard
                  title="Events"
                  showStatus={true}
                  showContent={true}
                  statusContent={
                    <Grid
                      container
                      spacing={2}
                    >
                      <Grid
                        lg={4}
                        md={4}
                        sm={4}
                        xs={12}
                      >
                        <Stack
                          flexDirection="row"
                          alignItems="center"
                        >
                          <Stack sx={{ height: '66px', marginTop: '-28px', marginLeft: '-15px' }}>
                            <BarCharts
                              Categories={['Active', 'High', 'Critical', 'Low']}
                              BarWidth={10}
                              ShowLegend={false}
                              ShowLablesXaxis={false}
                              ShowLablesYaxis={false}
                              BarColors={['#6366F1']}
                              BarRadius={0}
                              FixesTooltip={true}
                              BarData={[
                                {
                                  name: '',
                                  data: [560, 185, 250, 125],
                                },
                              ]}
                              Width={80}
                              Height={100}
                            />
                          </Stack>
                          <Stack mt={1}>
                            <Typography>
                              <strong>Status</strong>
                            </Typography>
                          </Stack>
                        </Stack>
                      </Grid>

                      <Grid
                        lg={4}
                        md={4}
                        sm={4}
                        xs={12}
                        mt={MobileSize ? 3.5 : 0}
                      >
                        <Stack gap={MobileSize ? 2 : 0}>
                          <Typography variant="subtitle1">
                            <strong>560</strong> Active
                          </Typography>
                          <Typography variant="subtitle1">
                            <strong>185</strong> High
                          </Typography>
                        </Stack>
                      </Grid>

                      <Grid
                        lg={4}
                        md={4}
                        sm={4}
                        xs={12}
                        mt={MobileSize ? 0.5 : 0}
                      >
                        <Stack gap={MobileSize ? 2 : 0}>
                          <Typography variant="subtitle1">
                            <strong>250</strong> Critical
                          </Typography>
                          <Typography variant="subtitle1">
                            <strong>125</strong> Low
                          </Typography>
                        </Stack>
                      </Grid>
                    </Grid>
                  }
                  content={
                    <>
                      <Stack
                        display={'flex'}
                        flexDirection={'row'}
                        justifyContent="space-between"
                        alignItems={'center'}
                        pb={2}
                      >
                        <Stack>
                          <Typography variant="subtitle1">Geographical Spread</Typography>
                        </Stack>
                        <Stack>
                          {loading ? (
                            <Skeleton
                              width={200}
                              height={40}
                            />
                          ) : (
                            <Autocomplete
                              className="no-label-autocomplete"
                              size="small"
                              disablePortal
                              options={Events}
                              sx={{ width: 150 }}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  fullWidth
                                  placeholder="Regional"
                                />
                              )}
                            />
                          )}
                        </Stack>
                      </Stack>
                      {loading ? (
                        <Skeleton
                          width={'100%'}
                          height={600}
                        />
                      ) : (
                        <Stack alignItems={'center'}>
                          <DashboardPieChart />
                        </Stack>
                      )}
                    </>
                  }
                />
              </Grid>
              <Grid
                xs={12}
                md={12}
                lg={6}
                pt={2}
              >
                <CustomChartCard
                  title="Leases"
                  showStatus={true}
                  showContent={true}
                  statusContent={
                    <Grid
                      container
                      spacing={2}
                    >
                      <Grid
                        lg={4}
                        md={4}
                        sm={4}
                        xs={12}
                      >
                        <Stack
                          flexDirection="row"
                          alignItems="center"
                        >
                          <Stack sx={{ height: '66px', marginTop: '-28px', marginLeft: '-15px' }}>
                            <BarCharts
                              Categories={[
                                'Due Payments',
                                'Expired Leases',
                                'Awaiting Approval',
                                'Hold',
                              ]}
                              BarWidth={10}
                              ShowLegend={false}
                              ShowLablesXaxis={false}
                              ShowLablesYaxis={false}
                              BarColors={['#6366F1']}
                              BarRadius={0}
                              FixesTooltip={true}
                              BarData={[
                                {
                                  name: '',
                                  data: [15, 5, 6, 4],
                                },
                              ]}
                              Width={80}
                              Height={100}
                            />
                          </Stack>
                          <Stack mt={1}>
                            <Typography>
                              <strong>Status</strong>
                            </Typography>
                          </Stack>
                        </Stack>
                      </Grid>

                      <Grid
                        lg={4}
                        md={4}
                        sm={4}
                        xs={12}
                        mt={MobileSize ? 3.5 : 0}
                      >
                        <Stack gap={MobileSize ? 2 : 0}>
                          <Typography variant="subtitle1">
                            <strong>15</strong> Due Payments
                          </Typography>
                          <Typography variant="subtitle1">
                            <strong>5</strong> Expired Leases
                          </Typography>
                        </Stack>
                      </Grid>

                      <Grid
                        lg={4}
                        md={4}
                        sm={4}
                        xs={12}
                        mt={MobileSize ? 0.5 : 0}
                      >
                        <Stack gap={MobileSize ? 2 : 0}>
                          <Typography variant="subtitle1">
                            <strong>6</strong> Awaiting Approval
                          </Typography>
                          <Typography variant="subtitle1">
                            <strong>4</strong> Hold
                          </Typography>
                        </Stack>
                      </Grid>
                    </Grid>
                  }
                  content={
                    <>
                      {loading ? (
                        <Skeleton
                          width={'100%'}
                          height={600}
                        />
                      ) : (
                        <Stack alignItems={'center'} width={'100%'}>
                          <DashboardScatterChart />
                        </Stack>
                      )}
                    </>
                  }
                />
              </Grid>
            </Grid>
          </>
        )}
      </Stack>
    </>
  );
};

export default Dashboard;
