'use client';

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
import React, { useEffect, ElementRef, useState, useCallback, useRef } from 'react';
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
import Dashboard from './Dashboard';
import TicketsApproval from './TicketsApproval';
import useEnableNotification from 'src/lib/hooks/use-enable-notification';
import { useAuth } from 'src/lib/hooks/use-auth';
import { useRouter } from 'src/lib/hooks/use-router';
import { paths } from 'src/paths';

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

{
  /* <Stack p={2}>
        <Grid
          container
          spacing={2}
          px={2}
        >
          <Grid
            xs={6}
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
              <Typography variant="h6">Dashboard</Typography>
            )}
          </Grid>
          <Grid
            xs={6}
            md={6}
            lg={6}
            display={'flex'}
            justifyContent={'flex-end'}
            alignItems={'center'}
            gap={2}
          >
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
                value={Plan[0].name}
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
          </Grid>
        </Grid>
        <Divider sx={{ my: 2, borderColor: 'neutral.200' }} />

        <Grid
          container
          spacing={2}
        >
          <Grid
            xs={2}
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
            xs={2}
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
            xs={2}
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
            xs={2}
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
            xs={4}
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
                    <img
                      src="/assets/charts/funnel-chart.svg"
                      alt="Task Progress"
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
                    <img
                      src="/assets/dashboard/chart-2.svg"
                      alt="Project Timeline"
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
            xs={6}
            md={6}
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
                      value={Assessments[0].name}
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
                      xs={4}
                    >
                      <Stack
                        flexDirection="row"
                        alignItems="center"
                      >
                        <Stack sx={{ height: '66px', marginTop: '-28px', marginLeft: '-15px' }}>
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
                      xs={4}
                    >
                      <Stack>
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
                      xs={4}
                    >
                      <Stack>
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
                    <Stack alignItems={'center'}>
                      <DashboardLineChart />
                    </Stack>
                  ),
                },
                {
                  label: 'Daily',
                  content: (
                    <Stack alignItems={'center'}>
                      <DashboardLineChartDaily />
                    </Stack>
                  ),
                },
              ]}
            />
          </Grid>
          <Grid
            xs={6}
            md={6}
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
                    xs={4}
                  >
                    <Stack
                      flexDirection="row"
                      alignItems="center"
                    >
                      <Stack sx={{ height: '66px', marginTop: '-28px', marginLeft: '-15px' }}>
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
                    xs={4}
                  >
                    <Stack>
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
                    xs={4}
                  >
                    <Stack>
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
                        <Stack alignItems={'center'}>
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
                            ResponsiveSize={[
                              {
                                breakpoint: 1600,
                                options: {
                                  chart: {
                                    width: 500,
                                    height: 270,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 6,
                                      columnWidth: 14,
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
                            Width={775}
                            Height={436}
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
                            ResponsiveSize={[
                              {
                                breakpoint: 1600,
                                options: {
                                  chart: {
                                    width: 500,
                                    height: 270,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 6,
                                      columnWidth: 14,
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
                            Width={775}
                            Height={436}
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
                        ResponsiveSize={[
                          {
                            breakpoint: 1600,
                            options: {
                              chart: {
                                width: 500,
                                height: 350,
                              },
                              plotOptions: {
                                bar: {
                                  borderRadius: 4,
                                  columnWidth: 30,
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
                        Width={775}
                        Height={515}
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
            xs={6}
            md={6}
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
                    xs={4}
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
                    xs={4}
                  >
                    <Stack>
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
                    xs={4}
                  >
                    <Stack>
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
            xs={6}
            md={6}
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
                    xs={4}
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
                    xs={4}
                  >
                    <Stack>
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
                    xs={4}
                  >
                    <Stack>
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
                    <Stack alignItems={'center'}>
                      <DashboardScatterChart />
                    </Stack>
                  )}
                </>
              }
            />
          </Grid>
        </Grid>
      </Stack> */
}
