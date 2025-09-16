'use client';

import {
  Card,
  Stack,
  Skeleton,
  Typography,
  CardContent,
  Divider,
  Link,
  Box,
  ToggleButtonGroup,
  ToggleButton,
  Chip,
} from '@mui/material';
import React, { ElementRef, useEffect, useState } from 'react';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import { UiContextType } from 'src/contexts/ui';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import Grid from '@mui/material/Unstable_Grid2';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { RouterLink } from 'src/components/router-link';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { paths } from 'src/paths';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { blue, green, indigo, purple, success, info, warning, error } from 'src/theme/colors';
import { faArrowTrendUp, faArrowTrendDown } from '@fortawesome/pro-regular-svg-icons';
import { LocationProfitabilityChart } from 'src/sections/dashboard/dashboard-charts/location-profitability-chart';
import { LocationLeaseChart } from 'src/sections/dashboard/dashboard-charts/location-lease-chart';
import { LocationMaintenanceMonthlyChart } from 'src/sections/dashboard/dashboard-charts/location-maintenance-monthly-chart';
import { LocationEnergyChart } from 'src/sections/dashboard/dashboard-charts/location-energy-chart';
import { LocationTicketsChart } from 'src/sections/dashboard/dashboard-charts/location-tickets-chart';
import { LocationMetricsMonthlyChart } from 'src/sections/dashboard/dashboard-charts/location-metrics-monthly-chart';
import { LocationGeneratorMonthlyChart } from 'src/sections/dashboard/dashboard-charts/location-generator-monthly-chart';
import { LocationFadingChart } from 'src/sections/dashboard/dashboard-charts/location-fading-chart';
import { LocationOutagesChart } from 'src/sections/dashboard/dashboard-charts/location-outages-chart';
import { LocationFixedChart } from 'src/sections/dashboard/dashboard-charts/location-fixed-chart';
import { LocationVariableChart } from 'src/sections/dashboard/dashboard-charts/location-variable-chart';
import { LocationAvailabilityChart } from 'src/sections/dashboard/dashboard-charts/location-availability-chart';
import { Scrollbar } from 'src/components/scrollbar';
import { height } from '@mui/system';
import BarCharts from 'src/custom-components/apex-charts/bar-chart';
import { CustomChartCard } from 'src/custom-components/custom-card/charts-cards-component/custom-chart-card';

interface Leg {
  id: number;
  value: number;
  title: string;
}

const LegA: Leg[] = [
  { id: 0, value: 60, title: 'Vendor Name' },
  { id: 1, value: 55, title: 'Vendor Name' },
  { id: 2, value: 50, title: 'Vendor Name' },
  { id: 3, value: 45, title: 'Available' },
  { id: 4, value: 40, title: 'Available' },
  { id: 5, value: 35, title: 'Available' },
  { id: 6, value: 30, title: 'Available' },
];
const LegB = [
  { id: 0, value: 60, title: 'Vendor Name' },
  { id: 1, value: 55, title: 'Vendor Name' },
  { id: 2, value: 50, title: 'Vendor Name' },
  { id: 3, value: 45, title: 'Available' },
  { id: 4, value: 40, title: 'Available' },
  { id: 5, value: 35, title: 'Available' },
  { id: 6, value: 30, title: 'Available' },
];
const LegC = [
  { id: 0, value: 60, title: 'Vendor Name' },
  { id: 1, value: 55, title: 'Vendor Name' },
  { id: 2, value: 50, title: 'Vendor Name' },
  { id: 3, value: 45, title: 'Available' },
  { id: 4, value: 40, title: 'Available' },
  { id: 5, value: 35, title: 'Available' },
  { id: 6, value: 30, title: 'Available' },
];

const SpaceAvailabilityBars = () => {
  return (
    <>
      <Stack gap={0.5}>
        <Box sx={{ width: '70px', height: '90px', flexGrow: 1, backgroundColor: '#5AA9E6' }} />
        <Box sx={{ width: '70px', height: '90px', flexGrow: 1, backgroundColor: '#5AA9E6' }} />
        <Box sx={{ width: '70px', height: '90px', flexGrow: 1, backgroundColor: '#5AA9E6' }} />
        <Box
          sx={{
            width: '70px',
            height: '90px',
            flexGrow: 1,
            backgroundColor: (theme) =>
              theme.palette.mode === 'dark' ? 'neutral.600' : 'neutral.300',
          }}
        />
        <Box
          sx={{
            width: '70px',
            height: '90px',
            flexGrow: 1,
            backgroundColor: (theme) =>
              theme.palette.mode === 'dark' ? 'neutral.600' : 'neutral.300',
          }}
        />
        <Box
          sx={{
            width: '70px',
            height: '90px',
            flexGrow: 1,
            backgroundColor: (theme) =>
              theme.palette.mode === 'dark' ? 'neutral.600' : 'neutral.300',
          }}
        />
      </Stack>
    </>
  );
};

const Page = () => {
  const loading = useLoadingDelay(1000);
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const theme = useTheme();
  const isFeatureEnabled: boolean = localStorage.getItem('openDrawer') === 'true';
  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1367));
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const mobileSize = useMediaQuery(theme.breakpoints.down(431));
  const chartResponsive = useMediaQuery(theme.breakpoints.down(1740));
  const [isView, setView] = useState<number>(0);
  const [toggleButtonOption, setToggleButtonOption] = useState<string | null>('Statistics');

  const handleChange = (event: React.MouseEvent<HTMLElement>, newOption: string) => {
    setToggleButtonOption(newOption);
  };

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

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack
                direction="row"
                justifyItems="center"
                alignItems="center"
                gap={1}
              >
                <Breadcrumbs
                  maxItems={2}
                  separator={<NavigateNextIcon fontSize="small" />}
                >
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.locations.index}
                    variant="h2"
                  >
                    Locations
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    <Stack
                      direction="row"
                      justifyItems="center"
                      alignItems="center"
                      gap={2}
                    >
                      <Typography sx={{ fontWeight: 500, fontSize: '20px' }}>FL04A</Typography>
                    </Stack>
                  </Link>
                </Breadcrumbs>
                <FavIcon />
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
      <Stack>
        <Stack
          mt={2}
          pb={1}
          display="flex"
          alignItems="flex-end"
        >
          <ToggleButtonGroup
            color="primary"
            value={toggleButtonOption}
            exclusive
            onChange={handleChange}
            aria-label="Platform"
            sx={{ height: '42px' }}
          >
            <ToggleButton
              sx={{ textTransform: 'none' }}
              value="Statistics"
              onClick={() => {
                setView(0);
              }}
            >
              Statistics
            </ToggleButton>
            <ToggleButton
              sx={{ textTransform: 'none' }}
              value="Space Availability"
              onClick={() => {
                setView(1);
              }}
            >
              Space Availability
            </ToggleButton>
          </ToggleButtonGroup>
        </Stack>

        {isView === 0 && (
          <Scrollbar
            sx={{
              height: tabletSize ? 'calc(100vh - 200px)' : 'calc(100vh - 180px)',
              overflowX: 'hidden',
            }}
          >
            <Grid
              container
              spacing={2}
            >
              <Grid
                xs={6}
                md={6}
                lg={6}
                pt={2}
              >
                <CustomChartCard
                  title="Site Revenue"
                  showStatus={false}
                  showContent={true}
                  // contentPaddingY={0}
                  content={
                    <>
                      {loading ? (
                        <Skeleton
                          width={'100%'}
                          height={600}
                        />
                      ) : (
                        <Stack alignItems={'center'}>
                          <BarCharts
                            Categories={[
                              'Jul 23',
                              'Aug 23',
                              'Sep 23',
                              'Oct 23',
                              'Nov 23',
                              'Dec 23',
                              'Jan 24',
                              'Feb 24',
                              'Mar 24',
                              'Apr 24',
                              'May 24',
                              'Jun 24',
                            ]}
                            BarColors={['#1982C4', '#4CB140']}
                            StackedBars={true}
                            ShowBarNumber={true}
                            BarNumberPosition={'center'}
                            BarWidth={40}
                            BarRadius={4}
                            YaxisTitle={'USD'}
                            BarNumberColor={'white'}
                            YaxisMin={0}
                            YaxisMax={50000}
                            YaxisSteps={5000}
                            Width={
                              isFeatureEnabled
                                ? drawerOpenResponsiveHalfWidth
                                : drawerCloseResponsiveHalfWidth
                            }
                            Height={'auto'}
                            ResponsiveSize={[
                              {
                                breakpoint: 1930,
                                options: {
                                  chart: {
                                    width: isFeatureEnabled ? 750 : 870,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 40,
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
                                    width: isFeatureEnabled ? 620 : 730,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 40,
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
                                    width: isFeatureEnabled ? 540 : 640,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 40,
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
                                    width: isFeatureEnabled ? 500 : 610,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 40,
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
                                    width: 400,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 40,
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
                                name: 'Lease Revenue',
                                data: [
                                  35000, 35000, 35000, 35000, 35000, 35000, 35000, 35000, 35000,
                                  35000, 35000, 35000,
                                ],
                              },
                              {
                                name: 'Maintenance fees',
                                data: [
                                  9600, 9850, 9800, 8500, 8250, 8000, 7700, 7900, 8200, 8600, 9500,
                                  9800,
                                ],
                              },
                            ]}
                          />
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
                  title="Profitability Trend"
                  showStatus={false}
                  showContent={true}
                  // contentPaddingY={0}
                  content={
                    <>
                      {loading ? (
                        <Skeleton
                          width={'100%'}
                          height={600}
                        />
                      ) : (
                        <Stack alignItems={'center'}>
                          <LocationProfitabilityChart />
                        </Stack>
                      )}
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
                xs={12}
                md={12}
                lg={12}
                pt={2}
              >
                <CustomChartCard
                  title="Maintenance Cost"
                  showStatus={false}
                  showContent={true}
                  // contentPaddingY={0}
                  content={
                    <>
                      {loading ? (
                        <Skeleton
                          width={'100%'}
                          height={600}
                        />
                      ) : (
                        <Stack alignItems={'center'}>
                          {/* <LocationMaintenanceMonthlyChart /> */}

                          <BarCharts
                            Categories={[
                              'Jan 24',
                              'Feb 24',
                              'Mar 24',
                              'Apr 24',
                              'May 24',
                              'Jun 24',
                            ]}
                            BarColors={[
                              '#5B9BD5',
                              '#ED7D31',
                              '#A5A5A5',
                              '#FFC000',
                              '#4472C4',
                              '#70AD47',
                              '#F4C145',
                            ]}
                            StackedBars={true}
                            HorizantalBars={true}
                            ShowBarNumber={true}
                            BarNumberPosition={'center'}
                            BarWidth={30}
                            StrokeColors={['white']}
                            BarRadius={4}
                            Width={
                              isFeatureEnabled
                                ? drawerOpenResponsiveFullWidth
                                : drawerCloseResponsiveFullWidth
                            }
                            Height={450}
                            BarData={[
                              {
                                name: 'Routine Inspections',
                                data: [1200, 1420, 1210, 1230, 1500, 1650],
                              },
                              {
                                name: 'Cleaning & Lubrication',
                                data: [800, 720, 910, 950, 990, 980],
                              },
                              {
                                name: 'Repairs',
                                data: [800, 850, 860, 900, 1260, 1435],
                              },
                              {
                                name: 'Replacement Parts',
                                data: [700, 620, 820, 930, 990, 1025],
                              },
                              {
                                name: 'Fuel',
                                data: [2500, 2550, 2520, 2700, 2800, 2800],
                              },
                              {
                                name: 'Consumables',
                                data: [750, 770, 900, 940, 980, 950],
                              },
                              {
                                name: 'Ground Maintenance',
                                data: [950, 970, 980, 950, 980, 960],
                              },
                            ]}
                            YaxisTitle={'USD'}
                            ResponsiveSize={[
                              {
                                breakpoint: 1930,
                                options: {
                                  chart: {
                                    width: isFeatureEnabled ? 1570 : 1780,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 100,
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
                                breakpoint: 1610,
                                options: {
                                  chart: {
                                    width: isFeatureEnabled ? 1250 : 1470,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 60,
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
                                    width: isFeatureEnabled ? 1100 : 1300,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 60,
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
                                    width: isFeatureEnabled ? 1000 : 1240,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 60,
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
                                    width: 400,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 40,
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
                          />
                        </Stack>
                      )}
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
                pt={2}
              >
                <CustomChartCard
                  title="Energy Consumption"
                  showStatus={false}
                  showContent={true}
                  contentPaddingY={0}
                  content={
                    <>
                      {loading ? (
                        <Skeleton
                          width={'100%'}
                          height={600}
                        />
                      ) : (
                        <Stack alignItems={'center'}>
                          {/* <LocationEnergyChart /> */}

                          <BarCharts
                            Categories={[
                              'Jan 2024',
                              'Feb 2024',
                              'Mar 2024',
                              'Apr 2024',
                              'May 2024',
                              'Jun 2024',
                            ]}
                            BarColors={['#4CB140', '#1982C4', '#F4C145']}
                            StackedBars={true}
                            ShowBarNumber={true}
                            BarNumberPosition={'center'}
                            BarWidth={40}
                            BarRadius={4}
                            BarData={[
                              {
                                name: 'AT&T',
                                data: [1700, 2200, 2400, 3300, 1500, 1700],
                              },
                              {
                                name: 'Verizon',
                                data: [1150, 600, 800, 1200, 1900, 1100],
                              },
                              {
                                name: 'Dish',
                                data: [950, 600, 400, 600, 400, 1100],
                              },
                            ]}
                            ShowBarNumberFormat={function (val: any) {
                              return val / 1000 + 'K';
                            }}
                            Width={
                              isFeatureEnabled
                                ? drawerOpenResponsiveHalfWidth
                                : drawerCloseResponsiveHalfWidth
                            }
                            Height={'auto'}
                            YaxisTitle={'kWh'}
                            BarNumberColor={'white'}
                            YaxisMin={0}
                            YaxisMax={6000}
                            YaxisSteps={1000}
                            ResponsiveSize={[
                              {
                                breakpoint: 1930,
                                options: {
                                  chart: {
                                    width: isFeatureEnabled ? 750 : 870,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 45,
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
                                    width: isFeatureEnabled ? 620 : 730,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 45,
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
                                    width: isFeatureEnabled ? 540 : 640,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 45,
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
                                    width: isFeatureEnabled ? 500 : 610,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 45,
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
                                    width: 400,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 45,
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
                          />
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
                  title="Fixed vs Variable Cost"
                  showStatus={false}
                  showContent={true}
                  contentPaddingY={0}
                  content={
                    <>
                      {loading ? (
                        <Skeleton
                          width={'100%'}
                          height={600}
                        />
                      ) : (
                        <Stack>
                          <Box
                            pl={1}
                            pt={2}
                          >
                            <Typography variant="h6">Fixed Chart</Typography>
                          </Box>
                          <Stack alignItems={'center'}>
                            <LocationFixedChart />
                          </Stack>
                          <Stack
                            sx={{
                              backgroundColor: (theme) =>
                                theme.palette.mode === 'dark'
                                  ? theme.palette.neutral[800]
                                  : '#EFEFEF',
                              margin: '0 -16px',
                              height: macSize ? '106px' : '158px',
                              flexDirection: 'row',
                              justifyContent: 'center',
                              alignItems: 'center',
                            }}
                          >
                            <Stack pt={3}>
                              <Box sx={{ height: 'auto' }}>
                                <LocationVariableChart />
                              </Box>
                            </Stack>
                            <Stack sx={{ width: macSize ? '225px' : '225px' }}>
                              <Box>
                                <Typography variant="h6">Variable Cost</Typography>
                                <Typography
                                  variant="h6"
                                  mt={0.5}
                                >
                                  $3,550
                                </Typography>
                                <Typography
                                  variant="caption"
                                  color={green.main}
                                >
                                  <FontAwesomeIcon icon={faArrowTrendUp} />
                                  <Box
                                    component="span"
                                    ml={1}
                                  >
                                    1.2% from last month
                                  </Box>
                                </Typography>
                              </Box>
                            </Stack>
                          </Stack>
                        </Stack>
                      )}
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
                pt={2}
              >
                <CustomChartCard
                  title="Generator Running Hours"
                  showStatus={false}
                  showContent={true}
                  // contentPaddingY={0}
                  content={
                    <>
                      {loading ? (
                        <Skeleton
                          width={'100%'}
                          height={600}
                        />
                      ) : (
                        <Stack alignItems={'center'}>
                          <LocationGeneratorMonthlyChart />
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
                  title="Location Availability"
                  showStatus={false}
                  showContent={true}
                  // contentPaddingY={0}
                  content={
                    <>
                      {loading ? (
                        <Skeleton
                          width={'100%'}
                          height={600}
                        />
                      ) : (
                        <Stack
                          alignItems={'center'}
                          flexDirection={'row'}
                          justifyContent={'space-evenly'}
                          py={2}
                          sx={{
                            height:
                              macSize && !tabletSize && !laptopSize
                                ? '496px'
                                : tabletSize
                                ? '325px'
                                : laptopSize && !laptopSmallSize
                                ? '326px'
                                : laptopSmallSize
                                ? '326px'
                                : '496px',
                          }}
                        >
                          <Stack
                            alignItems={'center'}
                            width={300}
                          >
                            <Typography variant="h1">99.89%</Typography>
                            <Typography variant="body1">average location availability</Typography>
                            <Stack mt={2}>
                              <LocationAvailabilityChart />
                            </Stack>
                          </Stack>
                          <Stack>
                            <Divider
                              orientation="vertical"
                              variant="middle"
                              flexItem
                              sx={{
                                height: macSize ? 'calc(100vh - 606px)' : 'calc(100vh - 482px)',
                              }}
                            />
                          </Stack>
                          <Stack
                            alignItems={'center'}
                            width={300}
                            gap={2}
                          >
                            <Stack>
                              <Typography variant="body2">
                                <strong>99.52%</strong> in Jan 2024
                              </Typography>
                              <Typography
                                variant="caption"
                                color={green.main}
                              >
                                <FontAwesomeIcon icon={faArrowTrendUp} />
                                <Box
                                  component="span"
                                  ml={1}
                                >
                                  1.2% from last month
                                </Box>
                              </Typography>
                            </Stack>

                            <Stack>
                              <Typography variant="body2">
                                <strong>98.91%</strong> in Feb 2024
                              </Typography>
                              <Typography
                                variant="caption"
                                color={error.main}
                              >
                                <FontAwesomeIcon icon={faArrowTrendDown} />
                                <Box
                                  component="span"
                                  ml={1}
                                >
                                  1.2% from last month
                                </Box>
                              </Typography>
                            </Stack>

                            <Stack>
                              <Typography variant="body2">
                                <strong>99.32%</strong> in Mar 2024
                              </Typography>
                              <Typography
                                variant="caption"
                                color={green.main}
                              >
                                <FontAwesomeIcon icon={faArrowTrendUp} />
                                <Box
                                  component="span"
                                  ml={1}
                                >
                                  1.2% from last month
                                </Box>
                              </Typography>
                            </Stack>

                            <Stack>
                              <Typography variant="body2">
                                <strong>99.79%</strong> in Apr 2024
                              </Typography>
                              <Typography
                                variant="caption"
                                color={green.main}
                              >
                                <FontAwesomeIcon icon={faArrowTrendUp} />
                                <Box
                                  component="span"
                                  ml={1}
                                >
                                  1.2% from last month
                                </Box>
                              </Typography>
                            </Stack>
                          </Stack>
                        </Stack>
                      )}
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
                pt={2}
              >
                <CustomChartCard
                  title="Performance Metrics - Downtime (Hours)"
                  showStatus={false}
                  showContent={true}
                  // contentPaddingY={0}
                  content={
                    <>
                      {loading ? (
                        <Skeleton
                          width={'100%'}
                          height={600}
                        />
                      ) : (
                        <Stack alignItems={'center'}>
                          {/* <LocationMetricsMonthlyChart /> */}

                          <BarCharts
                            Categories={[
                              'Jan 24',
                              'Feb 24',
                              'Mar 24',
                              'Apr 24',
                              'May 24',
                              'Jun 24',
                            ]}
                            BarColors={['#4CB140']}
                            StackedBars={true}
                            ShowBarNumber={true}
                            BarNumberPosition={'center'}
                            BarWidth={40}
                            BarRadius={4}
                            BarData={[
                              {
                                name: 'Downtime',
                                data: [8, 15, 10, 14, 18, 10],
                              },
                            ]}
                            Width={
                              isFeatureEnabled
                                ? drawerOpenResponsiveHalfWidth
                                : drawerCloseResponsiveHalfWidth
                            }
                            Height={'auto'}
                            YaxisTitle={'Hours'}
                            BarNumberColor={'white'}
                            YaxisMin={0}
                            YaxisMax={20}
                            ResponsiveSize={[
                              {
                                breakpoint: 1930,
                                options: {
                                  chart: {
                                    width: isFeatureEnabled ? 750 : 870,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 45,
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
                                    width: isFeatureEnabled ? 620 : 730,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 45,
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
                                    width: isFeatureEnabled ? 540 : 640,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 45,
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
                                    width: isFeatureEnabled ? 500 : 610,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 45,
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
                                    width: 400,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 45,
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
                          />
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
                  title="Ticket Counts by Severity"
                  showStatus={false}
                  showContent={true}
                  // contentPaddingY={0}
                  content={
                    <>
                      {loading ? (
                        <Skeleton
                          width={'100%'}
                          height={600}
                        />
                      ) : (
                        <Stack alignItems={'center'}>
                          {/* <LocationTicketsChart /> */}

                          <BarCharts
                            Categories={[
                              'Jan 24',
                              'Feb 24',
                              'Mar 24',
                              'Apr 24',
                              'May 24',
                              'Jun 24',
                            ]}
                            BarColors={['#1982C4', '#EF476F', '#F77F00']}
                            StackedBars={true}
                            ShowBarNumber={true}
                            BarNumberPosition={'center'}
                            BarWidth={40}
                            BarRadius={4}
                            BarData={[
                              {
                                name: 'Critical',
                                data: [3, 1, 1, 1, 1, 2],
                              },
                              {
                                name: 'High',
                                data: [3, 2, 3, 3, 2, 3],
                              },
                              {
                                name: 'Medium',
                                data: [4, 5, 5, 3, 3, 4],
                              },
                            ]}
                            Width={
                              isFeatureEnabled
                                ? drawerOpenResponsiveHalfWidth
                                : drawerCloseResponsiveHalfWidth
                            }
                            Height={'auto'}
                            YaxisTitle={'Hours'}
                            BarNumberColor={'white'}
                            YaxisMin={0}
                            YaxisMax={12}
                            YaxisSteps={2}
                            ResponsiveSize={[
                              {
                                breakpoint: 1930,
                                options: {
                                  chart: {
                                    width: isFeatureEnabled ? 750 : 870,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 45,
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
                                    width: isFeatureEnabled ? 620 : 730,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 45,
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
                                    width: isFeatureEnabled ? 540 : 640,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 45,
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
                                    width: isFeatureEnabled ? 500 : 610,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 45,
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
                                    width: 400,
                                  },
                                  plotOptions: {
                                    bar: {
                                      borderRadius: 4,
                                      columnWidth: 45,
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
                          />
                        </Stack>
                      )}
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
                xs={12}
                md={12}
                lg={12}
                pt={2}
              >
                <CustomChartCard
                  title="Top 3 Repeated Outages"
                  showStatus={false}
                  showContent={true}
                  contentPaddingY={0}
                  content={
                    <>
                      {loading ? (
                        <Skeleton
                          width={'100%'}
                          height={600}
                        />
                      ) : (
                        <Stack alignItems={'center'}>
                          <LocationOutagesChart />
                        </Stack>
                      )}
                    </>
                  }
                />
              </Grid>
            </Grid>
          </Scrollbar>
        )}
        {isView === 1 && (
          <Grid
            container
            spacing={2}
          >
            <Grid
              xs={4}
              md={4}
              lg={4}
              pt={2}
            >
              <Stack sx={{ width: '100%' }}>
                <img
                  src="/assets/dashboard/location-analytics/Tower.svg"
                  alt="Tower"
                  style={{
                    // backgroundColor: 'lightCoral',
                    height: 'calc(100vh - 186px)',
                  }}
                />
              </Stack>
            </Grid>
            <Grid
              xs={8}
              md={8}
              lg={8}
              pt={2}
            >
              <Scrollbar
                sx={{
                  height: tabletSize ? 'calc(100vh - 200px)' : 'calc(100vh - 186px)',
                  overflowX: 'hidden',
                }}
              >
                <Stack
                  spacing={2}
                  sx={{ width: '100%' }}
                >
                  <CustomChartCard
                    title="Available Space on Tower"
                    showStatus={false}
                    showContent={true}
                    contentPaddingY={2}
                    content={
                      <>
                        <Grid
                          container
                          spacing={macSize ? 3 : 6}
                        >
                          <Grid
                            xs={4}
                            md={4}
                            lg={4}
                          >
                            {loading ? (
                              <Skeleton
                                width={'100%'}
                                height={600}
                              />
                            ) : (
                              <Stack
                                alignItems="center"
                                gap={2}
                              >
                                <Card
                                  sx={{
                                    height: '100%',
                                    width: '100%',
                                    padding: '0px !important',
                                    backgroundColor: (theme) =>
                                      theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.100',
                                  }}
                                >
                                  <CardContent sx={{ padding: '16px !important' }}>
                                    <Stack
                                      alignItems="center"
                                      sx={{ width: '100%' }}
                                    >
                                      <Grid
                                        container
                                        spacing={0}
                                        sx={{ width: '100%' }}
                                      >
                                        <Grid
                                          xs={macSize && !laptopSize ? 2 : laptopSize ? 1 : 2}
                                          md={macSize && !laptopSize ? 2 : laptopSize ? 1 : 2}
                                          lg={macSize && !laptopSize ? 2 : laptopSize ? 1 : 2}
                                        >
                                          <Stack
                                            mr={0.5}
                                            alignItems="flex-end"
                                            justifyContent="space-between"
                                            sx={{ height: '100%' }}
                                          >
                                            {LegA.map((item, index) => (
                                              <Stack key={index}>
                                                <Typography variant="caption">
                                                  {item.value}
                                                </Typography>
                                              </Stack>
                                            ))}
                                          </Stack>
                                        </Grid>
                                        <Grid
                                          xs={macSize && !laptopSize ? 5 : laptopSize ? 5 : 4}
                                          md={macSize && !laptopSize ? 5 : laptopSize ? 5 : 4}
                                          lg={macSize && !laptopSize ? 5 : laptopSize ? 5 : 4}
                                        >
                                          <Stack alignItems="center">
                                            <SpaceAvailabilityBars />
                                          </Stack>
                                        </Grid>
                                        <Grid
                                          xs={macSize && !laptopSize ? 5 : laptopSize ? 5 : 4.5}
                                          md={macSize && !laptopSize ? 5 : laptopSize ? 5 : 4.5}
                                          lg={macSize && !laptopSize ? 5 : laptopSize ? 5 : 4.5}
                                        >
                                          {' '}
                                          <Stack
                                            ml={0.5}
                                            justifyContent="space-between"
                                            sx={{ height: '100%', width: '100px' }}
                                          >
                                            {LegA.map((item, index) => (
                                              <Stack key={index}>
                                                <Typography variant="caption">
                                                  {item.title}
                                                </Typography>
                                              </Stack>
                                            ))}
                                          </Stack>
                                        </Grid>
                                      </Grid>
                                    </Stack>
                                  </CardContent>
                                </Card>
                                <Typography variant="h6">Leg A</Typography>
                              </Stack>
                            )}
                          </Grid>
                          <Grid
                            xs={4}
                            md={4}
                            lg={4}
                          >
                            {loading ? (
                              <Skeleton
                                width={'100%'}
                                height={600}
                              />
                            ) : (
                              <Stack
                                alignItems="center"
                                gap={2}
                              >
                                <Card
                                  sx={{
                                    height: '100%',
                                    width: '100%',
                                    padding: '0px !important',
                                    backgroundColor: (theme) =>
                                      theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.100',
                                  }}
                                >
                                  <CardContent sx={{ padding: '16px !important' }}>
                                    <Stack
                                      alignItems="center"
                                      sx={{ width: '100%' }}
                                    >
                                      <Grid
                                        container
                                        spacing={0}
                                        sx={{ width: '100%' }}
                                      >
                                        <Grid
                                          xs={macSize && !laptopSize ? 2 : laptopSize ? 1 : 2}
                                          md={macSize && !laptopSize ? 2 : laptopSize ? 1 : 2}
                                          lg={macSize && !laptopSize ? 2 : laptopSize ? 1 : 2}
                                        >
                                          <Stack
                                            mr={0.5}
                                            alignItems="flex-end"
                                            justifyContent="space-between"
                                            sx={{ height: '100%' }}
                                          >
                                            {LegB.map((item, index) => (
                                              <Stack key={index}>
                                                <Typography variant="caption">
                                                  {item.value}
                                                </Typography>
                                              </Stack>
                                            ))}
                                          </Stack>
                                        </Grid>
                                        <Grid
                                          xs={macSize && !laptopSize ? 5 : laptopSize ? 5 : 4}
                                          md={macSize && !laptopSize ? 5 : laptopSize ? 5 : 4}
                                          lg={macSize && !laptopSize ? 5 : laptopSize ? 5 : 4}
                                        >
                                          <Stack alignItems="center">
                                            <SpaceAvailabilityBars />
                                          </Stack>
                                        </Grid>
                                        <Grid
                                          xs={macSize && !laptopSize ? 5 : laptopSize ? 5 : 4.5}
                                          md={macSize && !laptopSize ? 5 : laptopSize ? 5 : 4.5}
                                          lg={macSize && !laptopSize ? 5 : laptopSize ? 5 : 4.5}
                                        >
                                          {' '}
                                          <Stack
                                            ml={0.5}
                                            justifyContent="space-between"
                                            sx={{ height: '100%', width: '100px' }}
                                          >
                                            {LegB.map((item, index) => (
                                              <Stack key={index}>
                                                <Typography variant="caption">
                                                  {item.title}
                                                </Typography>
                                              </Stack>
                                            ))}
                                          </Stack>
                                        </Grid>
                                      </Grid>
                                    </Stack>
                                  </CardContent>
                                </Card>
                                <Typography variant="h6">Leg B</Typography>
                              </Stack>
                            )}
                          </Grid>
                          <Grid
                            xs={4}
                            md={4}
                            lg={4}
                          >
                            {loading ? (
                              <Skeleton
                                width={'100%'}
                                height={600}
                              />
                            ) : (
                              <Stack
                                alignItems="center"
                                gap={2}
                              >
                                <Card
                                  sx={{
                                    height: '100%',
                                    width: '100%',
                                    padding: '0px !important',
                                    backgroundColor: (theme) =>
                                      theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.100',
                                  }}
                                >
                                  <CardContent sx={{ padding: '16px !important' }}>
                                    <Stack
                                      alignItems="center"
                                      sx={{ width: '100%' }}
                                    >
                                      <Grid
                                        container
                                        spacing={0}
                                        sx={{ width: '100%' }}
                                      >
                                        <Grid
                                          xs={macSize && !laptopSize ? 2 : laptopSize ? 1 : 2}
                                          md={macSize && !laptopSize ? 2 : laptopSize ? 1 : 2}
                                          lg={macSize && !laptopSize ? 2 : laptopSize ? 1 : 2}
                                        >
                                          <Stack
                                            mr={0.5}
                                            alignItems="flex-end"
                                            justifyContent="space-between"
                                            sx={{ height: '100%' }}
                                          >
                                            {LegC.map((item, index) => (
                                              <Stack key={index}>
                                                <Typography variant="caption">
                                                  {item.value}
                                                </Typography>
                                              </Stack>
                                            ))}
                                          </Stack>
                                        </Grid>
                                        <Grid
                                          xs={macSize && !laptopSize ? 5 : laptopSize ? 5 : 4}
                                          md={macSize && !laptopSize ? 5 : laptopSize ? 5 : 4}
                                          lg={macSize && !laptopSize ? 5 : laptopSize ? 5 : 4}
                                        >
                                          <Stack alignItems="center">
                                            <SpaceAvailabilityBars />
                                          </Stack>
                                        </Grid>
                                        <Grid
                                          xs={macSize && !laptopSize ? 5 : laptopSize ? 5 : 4.5}
                                          md={macSize && !laptopSize ? 5 : laptopSize ? 5 : 4.5}
                                          lg={macSize && !laptopSize ? 5 : laptopSize ? 5 : 4.5}
                                        >
                                          {' '}
                                          <Stack
                                            ml={0.5}
                                            justifyContent="space-between"
                                            sx={{ height: '100%', width: '100px' }}
                                          >
                                            {LegC.map((item, index) => (
                                              <Stack key={index}>
                                                <Typography variant="caption">
                                                  {item.title}
                                                </Typography>
                                              </Stack>
                                            ))}
                                          </Stack>
                                        </Grid>
                                      </Grid>
                                    </Stack>
                                  </CardContent>
                                </Card>
                                <Typography variant="h6">Leg C</Typography>
                              </Stack>
                            )}
                          </Grid>
                        </Grid>
                      </>
                    }
                  />
                  <CustomChartCard
                    title="Available Space on Ground"
                    showStatus={false}
                    showContent={true}
                    contentPaddingY={2}
                    content={
                      <>
                        <Grid
                          container
                          spacing={2}
                          px={2}
                        >
                          <Grid
                            xs={5.5}
                            md={5.5}
                            lg={5.5}
                          >
                            {loading ? (
                              <Skeleton
                                width={'100%'}
                                height={600}
                              />
                            ) : (
                              <Stack
                                p={2}
                                sx={{ width: '100%' }}
                                gap={0}
                              >
                                <Typography
                                  variant="overline"
                                  sx={{ fontWeight: 600, fontSize: '12px' }}
                                >
                                  OUTDOOR SPACE
                                </Typography>
                                <Typography
                                  variant="h5"
                                  sx={{ fontSize: '24px' }}
                                >
                                  250sq ft.
                                </Typography>
                              </Stack>
                            )}
                          </Grid>
                          <Divider
                            orientation="vertical"
                            variant="middle"
                            flexItem
                            sx={{ borderColor: 'neutral.200' }}
                          />
                          <Grid
                            xs={5.5}
                            md={5.5}
                            lg={5.5}
                          >
                            {loading ? (
                              <Skeleton
                                width={'100%'}
                                height={600}
                              />
                            ) : (
                              <Stack
                                p={2}
                                sx={{ width: '100%' }}
                                gap={0}
                              >
                                <Typography
                                  variant="overline"
                                  sx={{ fontWeight: 600, fontSize: '12px' }}
                                >
                                  INDOOR SPACE
                                </Typography>
                                <Typography
                                  variant="h5"
                                  sx={{ fontSize: '24px' }}
                                >
                                  40sq ft.
                                </Typography>
                              </Stack>
                            )}
                          </Grid>
                        </Grid>
                        <Divider
                          orientation="horizontal"
                          variant="middle"
                          flexItem
                          sx={{ borderColor: 'neutral.200' }}
                        />
                        <Grid
                          container
                          spacing={2}
                          px={2}
                        >
                          <Grid
                            xs={5.5}
                            md={5.5}
                            lg={5.5}
                          >
                            {loading ? (
                              <Skeleton
                                width={'100%'}
                                height={600}
                              />
                            ) : (
                              <Stack
                                p={2}
                                sx={{ width: '100%' }}
                                gap={0}
                              >
                                <Typography
                                  variant="overline"
                                  sx={{ fontWeight: 600, fontSize: '12px' }}
                                >
                                  GENSET
                                </Typography>
                                <Typography
                                  variant="h5"
                                  sx={{ fontSize: '24px' }}
                                >
                                  20kVA
                                </Typography>
                              </Stack>
                            )}
                          </Grid>
                          <Divider
                            variant="middle"
                            orientation="vertical"
                            flexItem
                            sx={{ borderColor: 'neutral.200' }}
                          />
                          <Grid
                            xs={5.5}
                            md={5.5}
                            lg={5.5}
                          >
                            {loading ? (
                              <Skeleton
                                width={'100%'}
                                height={600}
                              />
                            ) : (
                              <Stack
                                p={2}
                                sx={{ width: '100%' }}
                                gap={0}
                              >
                                <Typography
                                  variant="overline"
                                  sx={{ fontWeight: 600, fontSize: '12px' }}
                                >
                                  COMMERCIAL POWER
                                </Typography>
                                <Stack
                                  gap={1}
                                  direction="row"
                                  alignItems="center"
                                >
                                  <Typography
                                    variant="h5"
                                    sx={{ fontSize: '24px' }}
                                  >
                                    23kVA
                                  </Typography>
                                  <Chip
                                    label="3 Phase"
                                    size="small"
                                    color="primary"
                                  />
                                </Stack>
                              </Stack>
                            )}
                          </Grid>
                        </Grid>
                        <Divider
                          orientation="horizontal"
                          variant="middle"
                          flexItem
                          sx={{ borderColor: 'neutral.200' }}
                        />
                        <Grid
                          container
                          spacing={2}
                          px={2}
                        >
                          <Grid
                            xs={12}
                            md={12}
                            lg={12}
                          >
                            {loading ? (
                              <Skeleton
                                width={'100%'}
                                height={600}
                              />
                            ) : (
                              <Stack
                                p={2}
                                sx={{ width: '100%' }}
                                gap={0}
                              >
                                <Typography
                                  variant="overline"
                                  sx={{ fontWeight: 600, fontSize: '12px' }}
                                >
                                  BATTERY BACKUP
                                </Typography>
                                <Stack
                                  gap={1}
                                  direction="row"
                                  alignItems="center"
                                >
                                  <Typography
                                    variant="h5"
                                    sx={{ fontSize: '24px' }}
                                  >
                                    2558 Ah
                                  </Typography>
                                  <Chip
                                    label="No. of Batteries: 26"
                                    size="small"
                                    color="primary"
                                  />
                                  <Chip
                                    label="Battery Banks: 7"
                                    size="small"
                                    color="primary"
                                  />
                                </Stack>
                              </Stack>
                            )}
                          </Grid>
                          {/* <Divider
                            variant="middle"
                            orientation="vertical"
                            flexItem
                            sx={{ borderColor: 'neutral.200' }}
                          />
                          <Grid
                            xs={5.5}
                            md={5.5}
                            lg={5.5}
                          >
                            {loading ? (
                              <Skeleton
                                width={'100%'}
                                height={600}
                              />
                            ) : (
                              <Stack sx={{ width: '100%' }}></Stack>
                            )}
                          </Grid> */}
                        </Grid>
                      </>
                    }
                  />
                </Stack>
              </Scrollbar>
            </Grid>
          </Grid>
        )}
      </Stack>
    </>
  );
};

export default Page;
