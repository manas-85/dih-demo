'use client';

import React, { useEffect, useState } from 'react';
import {
  Autocomplete,
  Box,
  Breadcrumbs,
  LinearProgress,
  Link,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  faFile,
  faCheck,
  faClock,
  faListCheck,
  faCalendar,
} from '@fortawesome/pro-regular-svg-icons';
import { RouterLink } from 'src/components/router-link';
import { paths } from 'src/paths';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import Grid from '@mui/material/Unstable_Grid2';

import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { ProjectProgress } from 'src/app/dashboard/my-projects/charts/project-progress';
import { AnalyticsDonutChart } from 'src/sections/dashboard/analytics/analytics-donut-chart';
import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import { CustomChartCard } from 'src/custom-components/custom-card/charts-cards-component/custom-chart-card';
import BarCharts from 'src/custom-components/apex-charts/bar-chart';
import { DashboardLineChartDaily } from 'src/sections/dashboard/dashboard-charts/line-chart-daily';
import { DashboardScatterChart } from 'src/sections/dashboard/dashboard-charts/scatter-chart';
import { DashboardLineChart } from 'src/sections/dashboard/dashboard-charts/line-chart';
import { DashboardPieChart } from 'src/sections/dashboard/dashboard-charts/pie-chart';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';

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

const Events = [
  { label: 'Mid-Atlantic', year: 1994 },
  { label: 'Southeast', year: 1972 },
  { label: 'Great Lakes', year: 1974 },
  { label: 'Northeast', year: 1975 },
];

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const theme = useTheme();
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1367));
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const mobileSize = useMediaQuery(theme.breakpoints.down(431));
  const loading = useLoadingDelay(1000);
  const [selectedAssesment, setSelectedAssesment] = useState<string[]>([]);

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
                    href={paths.dashboard.myprojects.index}
                    variant="h2"
                  >
                    Projects
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    5G RAN Deployment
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
        my={2}
        sx={{ borderTop: '1px solid black' }}
      />
      <Grid
        container
        spacing={2}
      >
        <Grid
          xs={6}
          md={6}
          lg={3}
          xl={3}
          sx={{ mb: 0, flex: '0 0 auto' }}
        >
          <CustomWidgetCard
            widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
            avatarColor="#37B7D9"
            avatarIcon={faClock}
            showTitle={true}
            title="Project Progress"
            showAmount={false}
            amount="5"
            showCardContent={true}
            cardContent={
              <>
                <Stack
                  sx={{
                    height: '130px',
                    mt: '-12px',
                  }}
                >
                  <ProjectProgress
                    label={
                      macSize && !laptopSize
                        ? 'Progress Completed'
                        : laptopSize
                        ? 'Progress Completed'
                        : 'Completed'
                    }
                  />
                </Stack>
              </>
            }
          />
        </Grid>
        <Grid
          xs={6}
          md={6}
          lg={3}
          xl={3}
          sx={{ mb: 0, flex: '0 0 auto' }}
        >
          <CustomWidgetCard
            widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
            avatarColor="#37B7D9"
            avatarIcon={faClock}
            showTitleAndValue={false}
            showTitle={true}
            title="Total Tasks"
            showAmount={true}
            amount="40"
            showCardContent={true}
            cardContent={
              <>
                <Stack
                  alignItems="center"
                  justifyContent="center"
                  direction="row"
                  height="118px"
                  mx={'auto'}
                >
                  <AnalyticsDonutChart
                    showResponsiveValue={laptopSize && !macSize ? true : macSize ? true : false}
                    responsiveValue="40 Tasks"
                    chartSeries={[25, 5, 10]}
                    labels={['Pending', 'Overdue', 'Completed']}
                    size={120}
                  />
                </Stack>
              </>
            }
          />
        </Grid>
        <Grid
          xs={6}
          md={6}
          lg={3}
          xl={3}
          sx={{ mb: 0, flex: '0 0 auto' }}
        >
          <CustomWidgetCard
            widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
            showAvatarRight={true}
            avatarColor="#37B7D9"
            avatarIcon={faCalendar}
            showTitleAndValue={true}
            // showTitle={true}
            showCardContent={false}
            title="PROJECTED COMPLETION"
            showAmount={true}
            amount="Dec 31, 2024"
          />
        </Grid>
        <Grid
          xs={6}
          md={6}
          lg={3}
          xl={3}
          sx={{ mb: 0, flex: '0 0 auto' }}
        >
          <CustomWidgetCard
            widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
            showAvatarLeft={true}
            avatarColor="#37B7D9"
            avatarIcon={faCalendar}
            showTitleAndValue={true}
            // showTitle={true}
            showCardContent={false}
            title="PROJECTED COMPLETION"
            showAmount={true}
            amount="Dec 31, 2024"
          />
        </Grid>
        <Grid
          xs={6}
          md={6}
          lg={4}
          xl={4}
          sx={{ mb: 0, flex: '0 0 auto' }}
        >
          <CustomWidgetCard
            showOnlyContent={true}
            content={
              <>
                <Stack
                  padding={2}
                  justifyContent={'center'}
                  sx={{ height: '118px', width: '100%' }}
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
          />
        </Grid>
      </Grid>
      <Grid
        container
        spacing={2}
      >
        <Grid
          xs={6}
          md={6}
          lg={6}
          xl={6}
          sx={{ mb: 0, flex: '0 0 auto' }}
        >
          <CustomChartCard
            title="Tickets"
            showStatus={true}
            showHeaderContent={true}
            headerContent={
              <>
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
          xl={6}
          sx={{ mb: 0, flex: '0 0 auto' }}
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
                          Categories={['May 2024', 'Jun 2024', 'Jul 2024', 'Aug 2024', 'Sep 2024']}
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
        <Grid
          xs={6}
          md={6}
          lg={6}
          xl={6}
          sx={{ mb: 0, flex: '0 0 auto' }}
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
          xl={6}
          sx={{ mb: 0, flex: '0 0 auto' }}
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
                        Categories={['Due Payments', 'Expired Leases', 'Awaiting Approval', 'Hold']}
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
    </>
  );
};

export default Page;
