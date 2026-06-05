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
  Autocomplete,
  TextField,
  Button,
  Tooltip,
  IconButton,
} from '@mui/material';
import CustomChecklistButton, {
  CustomChecklistButtonProps,
} from 'src/custom-components/custom-checklist-button/custom-checklist-button';
import React, { ElementRef, useEffect, useState } from 'react';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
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
import {
  faTruckFast,
  faWineGlassCrack,
  faWarehouseFull,
  faCheckToSlot,
} from '@fortawesome/pro-regular-svg-icons';
import { faHouse } from '@fortawesome/pro-solid-svg-icons';
import {
  faBarsFilter,
  faListCheck,
  faClock,
  faFileCircleQuestion,
  faCircleCheck,
  faCirclePlus,
  faCircleMinus,
  faHand,
  faMagnifyingGlassPlus,
  faBars,
} from '@fortawesome/pro-light-svg-icons';
import { Scrollbar } from 'src/components/scrollbar';
import BarCharts from 'src/custom-components/apex-charts/bar-chart';
import { CustomChartCard } from 'src/custom-components/custom-card/charts-cards-component/custom-chart-card';
import { TicketsFixedChart } from 'src/sections/dashboard/tickets-charts/tickets-fixed-chart';
import { TicketsDashboardPieChart } from 'src/sections/dashboard/tickets-charts/tickets-pie-chart';
import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import { height } from '@mui/system';

const timeline = [
  {
    id: 0,
    name: '30 days',
  },
  {
    id: 1,
    name: '15 days',
  },
  {
    id: 2,
    name: '7 days',
  },
];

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
  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1367));
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const mobileSize = useMediaQuery(theme.breakpoints.down(431));
  const chartResponsive = useMediaQuery(theme.breakpoints.down(1740));
  const [isView, setView] = useState<number>(0);
  const [toggleButtonOption, setToggleButtonOption] = useState<string | null>('Statistics');
  const [selectedTimeline, setSelectedTimeline] = useState<string[]>([]);

  const isFeatureEnabled: boolean = localStorage.getItem('openDrawer') === 'true';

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
          title="Assets"
          showProjectInfo={false}
          subTitle="Efficiently manage and monitor all ticket data within a centralized system"
        />
      );
    }
  }, [isMounted, setComponent]);

  return (
    <>
      <Stack>
        <Stack
          pb={1.5}
          display="flex"
        >
          <Card>
            <CardContent
              sx={{
                width: '100%',
                height: 'auto',
                paddingX: '24px !important',
                paddingY: '16px !important',
              }}
            >
              <Stack
                direction="row"
                gap={2}
                alignItems="center"
              >
                <Autocomplete
                  id="timeline"
                  sx={{
                    width: '200px',
                    height: 'auto',
                  }}
                  options={timeline.map((type) => type.name)}
                  value={selectedTimeline[0]}
                  onChange={(_, newValue) => setSelectedTimeline([(newValue ?? '') as string])}
                  filterSelectedOptions
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      fullWidth
                      name="time"
                      label="Time Range"
                      helperText=""
                      variant="outlined"
                    />
                  )}
                />
                <CustomChecklistButton
                  buttonText="Ticket Type"
                  startIcon={faBarsFilter}
                  buttonColor={'inherit'}
                  buttonVariant={'text'}
                  menuItems={[
                    {
                      title: 'Site Access',
                      // onClick: () => handleFilterChange('Maintenance'),
                      onClick: () => console.log('All tickets type'),
                    },
                    {
                      title: 'Asset Decommissioning',
                      // onClick: () => handleFilterChange('Operations'),
                      onClick: () => console.log('All tickets type'),
                    },
                    {
                      title: 'Asset Audit',
                      // onClick: () => handleFilterChange('Assets'),
                      onClick: () => console.log('All tickets type'),
                    },
                    {
                      title: 'Preventive Maintenance',
                      // onClick: () => handleFilterChange('Deployment'),
                      onClick: () => console.log('All tickets type'),
                    },
                    {
                      title: 'Travel Expense',
                      // onClick: () => handleFilterChange('Inspection'),
                      onClick: () => console.log('All tickets type'),
                    },
                  ]}
                />
                {/* <Button
                  className="toolbar-filter-button"
                  variant="text"
                  color="inherit"
                  size="medium"
                  startIcon={
                    <FontAwesomeIcon
                      style={{ fontSize: '18px' }}
                      icon={faBarsFilter}
                    />
                  }
                >
                  Filter
                </Button> */}
              </Stack>
            </CardContent>
          </Card>
        </Stack>
        {/* <Scrollbar
          sx={{
            height: tabletSize ? 'calc(100dvh - 200px)' : 'calc(100dvh - 228px)',
            overflowX: 'hidden',
          }}
        > */}
        <Grid
          container
          columnSpacing={2}
          rowSpacing={0}
          mb={1}
        >
          <Grid
            xs={12}
            md={6}
            lg={3}
            xl={3}
            mb={{ xs: 2, sm: 2, md: 2, lg: 0 }}
            sx={{ flex: '0 0 auto' }}
          >
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showTitleAndValue={true}
              showAmount={true}
              title="Warehouse"
              amount="08"
              avatarIcon={faWarehouseFull}
              showAvatarLeft={true}
              cardHeight="88px"
              avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              showCardContent={false}
            />
          </Grid>

          <Grid
            xs={12}
            md={6}
            lg={3}
            xl={3}
            mb={{ xs: 2, sm: 2, md: 2, lg: 0 }}
            sx={{ flex: '0 0 auto' }}
          >
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIcon={faWineGlassCrack}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              showTitleAndValue={true}
              showCardContent={false}
              title="Damaged"
              showAmount={true}
              amount="11"
              cardHeight="88px"
            />
          </Grid>

          <Grid
            xs={12}
            md={6}
            lg={3}
            xl={3}
            mb={{ xs: 2, sm: 2, md: 0 }}
            sx={{ flex: '0 0 auto' }}
          >
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIcon={faTruckFast}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              showTitleAndValue={true}
              showCardContent={false}
              title="Assets in Transit"
              showAmount={true}
              amount="10"
              cardHeight="88px"
            />
          </Grid>

          <Grid
            xs={12}
            md={6}
            lg={3}
            xl={3}
            mb={{ sm: 0, md: 0 }}
            sx={{ flex: '0 0 auto' }}
          >
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIcon={faCheckToSlot}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              showTitleAndValue={true}
              showCardContent={false}
              title="Deployed"
              showAmount={true}
              amount="12"
              cardHeight="88px"
            />
          </Grid>
        </Grid>
        <Grid
          container
          spacing={2}
        >
          <Grid
            sm={12}
            md={6}
            lg={6}
            pt={2}
            mb={1}
          >
            <CustomChartCard
              title="Type Based Status Overview"
              showStatus={false}
              showContent={true}
              contentPaddingY={0}
              showHeaderContent={false}
              headerContent={
                <>
                  <Stack
                    direction="row"
                    gap={0}
                    alignItems="center"
                    justifyContent="center"
                    sx={{ height: '100%' }}
                  >
                    <Tooltip title="Zoom In">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faCirclePlus}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Zoom Out">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faCircleMinus}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Selection Zoom">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faMagnifyingGlassPlus}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Panning">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faHand}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Reset Zoom">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faHouse}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Menu">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px', marginBottom: '-4px' }}
                          icon={faBars}
                        />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </>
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
                      <BarCharts
                        Categories={['To Do', 'In Progress', 'Pending Review', 'Closed']}
                        BarColors={['#DC6E4B', '#41CB91', '#EBB426', '#4D84F0']}
                        StackedBars={true}
                        ShowBarNumber={true}
                        BarNumberPosition={'center'}
                        BarWidth={100}
                        BarRadius={4}
                        BarData={[
                          {
                            name: 'Site Access',
                            data: [7, 4, 3, 5],
                          },
                          {
                            name: 'Travel Expense',
                            data: [8, 5, 3, 3],
                          },
                          {
                            name: 'Asset Decommissioning',
                            data: [4, 6, 5, 3],
                          },
                          {
                            name: 'Preventive Maintenance',
                            data: [3, 5, 5, 3],
                          },
                        ]}
                        Width={
                          isFeatureEnabled
                            ? drawerCloseResponsiveHalfWidth
                            : drawerOpenResponsiveHalfWidth
                        }
                        Height={'auto'}
                        YaxisTitle={'Tickets Count'}
                        BarNumberColor={'white'}
                        YaxisMin={0}
                        YaxisMax={25}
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
                                width: isFeatureEnabled ? 620 : 730,
                              },
                              plotOptions: {
                                bar: {
                                  borderRadius: 4,
                                  columnWidth: 90,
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
                                  columnWidth: 80,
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
          <Grid
            sm={12}
            md={6}
            lg={6}
            pt={{ xs: 0, sm: 0, md: 2 }}
            mb={1}
          >
            <CustomChartCard
              title="Tickets by Priority"
              showStatus={false}
              showContent={true}
              showHeaderContent={false}
              headerContent={
                <>
                  <Stack
                    direction="row"
                    gap={0}
                    alignItems="center"
                    justifyContent="center"
                    sx={{ height: '100%' }}
                  >
                    <Tooltip title="Menu">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px', marginBottom: '-4px' }}
                          icon={faBars}
                        />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </>
              }
              content={
                <>
                  {loading ? (
                    <Skeleton
                      width={'100%'}
                      height={600}
                    />
                  ) : (
                    <Stack>
                      <TicketsFixedChart />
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
            sm={12}
            md={6}
            lg={6}
            pt={2}
            mb={1}
          >
            <CustomChartCard
              title="Average Resolution Time"
              showStatus={false}
              showContent={true}
              contentPaddingY={0}
              showHeaderContent={false}
              headerContent={
                <>
                  <Stack
                    direction="row"
                    gap={0}
                    alignItems="center"
                    justifyContent="center"
                    sx={{ height: '100%' }}
                  >
                    <Tooltip title="Zoom In">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faCirclePlus}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Zoom Out">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faCircleMinus}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Selection Zoom">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faMagnifyingGlassPlus}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Panning">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faHand}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Reset Zoom">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faHouse}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Menu">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px', marginBottom: '-4px' }}
                          icon={faBars}
                        />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </>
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
                      <BarCharts
                        Categories={[
                          'Travel Expense',
                          'Preventive Maintenance',
                          'Site Access',
                          'Asset Decommissioning',
                        ]}
                        BarColors={['#DC6E4B', '#41CB91', '#EBB426', '#4D84F0']}
                        StackedBars={true}
                        ShowBarNumber={true}
                        BarNumberPosition={'center'}
                        BarWidth={100}
                        BarRadius={4}
                        ShowLegend={false}
                        distributedValue={true}
                        BarData={[
                          {
                            name: 'Hours',
                            data: [14, 13, 11, 7],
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
                        YaxisMax={18}
                        YaxisSteps={3}
                        ResponsiveSize={[
                          {
                            breakpoint: 1930,
                            options: {
                              chart: {
                                width: isFeatureEnabled ? 770 : 870,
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
                                width: isFeatureEnabled ? 620 : 730,
                              },
                              plotOptions: {
                                bar: {
                                  borderRadius: 4,
                                  columnWidth: 90,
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
                                  columnWidth: 80,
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
          <Grid
            sm={12}
            md={6}
            lg={6}
            pt={{ xs: 0, sm: 0, md: 2 }}
            mb={1}
          >
            <CustomChartCard
              title="Reopened Tickets"
              showStatus={false}
              showContent={true}
              contentPaddingY={0}
              showHeaderContent={false}
              headerContent={
                <>
                  <Stack
                    direction="row"
                    gap={0}
                    alignItems="center"
                    justifyContent="center"
                    sx={{ height: '100%' }}
                  >
                    <Tooltip title="Zoom In">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faCirclePlus}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Zoom Out">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faCircleMinus}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Selection Zoom">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faMagnifyingGlassPlus}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Panning">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faHand}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Reset Zoom">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faHouse}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Menu">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px', marginBottom: '-4px' }}
                          icon={faBars}
                        />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </>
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
                      <BarCharts
                        Categories={[
                          'Travel Expense',
                          'Site Access',
                          'Preventive Maintenance',
                          'Asset Decommissioning',
                        ]}
                        BarColors={['#41CB91', '#DC6E4B', '#4D84F0', '#EBB426']}
                        StackedBars={true}
                        ShowBarNumber={true}
                        BarNumberPosition={'center'}
                        BarWidth={100}
                        BarRadius={4}
                        ShowLegend={false}
                        distributedValue={true}
                        BarData={[
                          {
                            name: '',
                            data: [130, 90, 60, 40],
                          },
                        ]}
                        Width={
                          isFeatureEnabled
                            ? drawerOpenResponsiveHalfWidth
                            : drawerCloseResponsiveHalfWidth
                        }
                        Height={'auto'}
                        YaxisTitle={'Tickets Count'}
                        BarNumberColor={'white'}
                        YaxisMin={0}
                        YaxisMax={180}
                        YaxisSteps={30}
                        ResponsiveSize={[
                          {
                            breakpoint: 1930,
                            options: {
                              chart: {
                                width: isFeatureEnabled ? 770 : 870,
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
                                width: isFeatureEnabled ? 620 : 730,
                              },
                              plotOptions: {
                                bar: {
                                  borderRadius: 4,
                                  columnWidth: 90,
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
                                  columnWidth: 80,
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
            sm={12}
            md={6}
            lg={6}
            pt={2}
            mb={1}
          >
            <CustomChartCard
              title="Average First Response Time"
              showStatus={false}
              showContent={true}
              contentPaddingY={0}
              showHeaderContent={false}
              headerContent={
                <>
                  <Stack
                    direction="row"
                    gap={0}
                    alignItems="center"
                    justifyContent="center"
                    sx={{ height: '100%' }}
                  >
                    <Tooltip title="Zoom In">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faCirclePlus}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Zoom Out">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faCircleMinus}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Selection Zoom">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faMagnifyingGlassPlus}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Panning">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faHand}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Reset Zoom">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faHouse}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Menu">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px', marginBottom: '-4px' }}
                          icon={faBars}
                        />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </>
              }
              content={
                <>
                  {loading ? (
                    <Skeleton
                      width={'100%'}
                      height={600}
                    />
                  ) : (
                    <Stack alignItems="center">
                      <BarCharts
                        Categories={[
                          'Travel Expense',
                          'Site Access',
                          'Preventive Maintenance',
                          'Asset Decommissioning',
                        ]}
                        BarColors={['#41CB91', '#DC6E4B', '#4D84F0', '#EBB426']}
                        StackedBars={false}
                        ShowBarNumber={true}
                        BarNumberPosition={'center'}
                        BarWidth={100}
                        BarRadius={4}
                        ShowLegend={false}
                        distributedValue={true}
                        BarData={[
                          {
                            name: 'Mins',
                            data: [14, 13, 11, 7],
                          },
                        ]}
                        Width={
                          isFeatureEnabled
                            ? drawerOpenResponsiveHalfWidth
                            : drawerCloseResponsiveHalfWidth
                        }
                        Height={'auto'}
                        YaxisTitle={'Minutes'}
                        BarNumberColor={'white'}
                        YaxisMax={25}
                        YaxisMin={0}
                        YaxisSteps={5}
                        ResponsiveSize={[
                          {
                            breakpoint: 1930,
                            options: {
                              chart: {
                                width: isFeatureEnabled ? 770 : 870,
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
                                width: isFeatureEnabled ? 620 : 730,
                              },
                              plotOptions: {
                                bar: {
                                  borderRadius: 4,
                                  columnWidth: 90,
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
                                  columnWidth: 80,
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
          <Grid
            sm={12}
            md={6}
            lg={6}
            pt={{ xs: 0, sm: 0, md: 2 }}
            mb={1}
          >
            <CustomChartCard
              title="Pending Approvals"
              showStatus={false}
              showContent={true}
              showHeaderContent={false}
              headerContent={
                <>
                  <Stack
                    direction="row"
                    gap={2}
                    alignItems="center"
                    justifyContent="center"
                    sx={{ height: '100%' }}
                  >
                    <Tooltip title="Menu">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px', marginBottom: '-4px' }}
                          icon={faBars}
                        />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </>
              }
              content={
                <>
                  {loading ? (
                    <Skeleton
                      width={'100%'}
                      height={600}
                    />
                  ) : (
                    <Stack>
                      <TicketsDashboardPieChart />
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
            sm={12}
            md={12}
            lg={12}
            mb={1}
            pt={2}
          >
            <CustomChartCard
              title="Ticket Aging (In-Progress to Completed)"
              showStatus={false}
              showContent={true}
              contentPaddingY={0}
              showHeaderContent={false}
              headerContent={
                <>
                  <Stack
                    direction="row"
                    gap={0}
                    alignItems="center"
                    justifyContent="center"
                    sx={{ height: '100%' }}
                  >
                    <Tooltip title="Zoom In">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faCirclePlus}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Zoom Out">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faCircleMinus}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Selection Zoom">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faMagnifyingGlassPlus}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Panning">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faHand}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Reset Zoom">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faHouse}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Menu">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px', marginBottom: '-4px' }}
                          icon={faBars}
                        />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </>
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
                      <BarCharts
                        Categories={[
                          '0 - 1  Days',
                          '2 - 3  Days',
                          '3 - 4  Days',
                          '5 - 6  Days',
                          '6 - 7  Days',
                          '7 - 8  Days',
                          '8 - 9  Days',
                          '9 - 10  Days',
                          '> 10  Days',
                        ]}
                        BarColors={['#DC6E4B', '#41CB91', '#EBB426', '#4D84F0']}
                        StackedBars={true}
                        ShowBarNumber={true}
                        BarNumberPosition={'center'}
                        YaxisTitle={'Tickets Count'}
                        BarWidth={100}
                        BarRadius={4}
                        BarData={[
                          {
                            name: 'Site Access',
                            data: [11, 10, 9, 8, 7, 6, 5, 4, 3],
                          },
                          {
                            name: 'Travel Expense',
                            data: [10, 9, 8, 7, 6, 5, 4, 3, 2],
                          },
                          {
                            name: 'Asset Decommissioning',
                            data: [9, 8, 7, 6, 5, 4, 3, 3, 2],
                          },
                          {
                            name: 'Preventive Maintenance',
                            data: [8, 7, 6, 5, 4, 3, 2, 2, 2],
                          },
                        ]}
                        Width={
                          isFeatureEnabled
                            ? drawerOpenResponsiveFullWidth
                            : drawerCloseResponsiveFullWidth
                        }
                        Height={450}
                        BarNumberColor={'white'}
                        YaxisMin={0}
                        YaxisMax={40}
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
          {/* <Grid
            sm={12}
            md={6}
            lg={6}
            mb={1}
            pt={{ xs: 0, sm: 0, md: 2 }}
          >
            <CustomChartCard
              title="Ticket Aging (In Progress to Completed)"
              showStatus={false}
              showContent={true}
              contentPaddingY={0}
              showHeaderContent={false}
              headerContent={
                <>
                  <Stack
                    direction="row"
                    gap={0}
                    alignItems="center"
                    justifyContent="center"
                    sx={{ height: '100%' }}
                  >
                    <Tooltip title="Zoom In">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faCirclePlus}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Zoom Out">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faCircleMinus}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Selection Zoom">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faMagnifyingGlassPlus}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Panning">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faHand}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Reset Zoom">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px' }}
                          icon={faHouse}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Menu">
                      <IconButton>
                        <FontAwesomeIcon
                          style={{ fontSize: '18px', marginBottom: '-4px' }}
                          icon={faBars}
                        />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </>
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
                      <BarCharts
                        Categories={[
                          'To Do',
                          'In Progress',
                          'Pending Review',
                          'Closed',
                          'Status 1',
                          'Status 2',
                          'Status 3',
                          'Status 4',
                        ]}
                        BarColors={['#DC6E4B', '#41CB91', '#EBB426', '#4D84F0']}
                        StackedBars={true}
                        ShowBarNumber={true}
                        BarNumberPosition={'center'}
                        YaxisTitle={'Tickets Count'}
                        BarWidth={50}
                        BarRadius={4}
                        BarData={[
                          {
                            name: 'Site Access',
                            data: [7, 4, 3, 5, 8, 5, 3, 3],
                          },
                          {
                            name: 'Travel Expense',
                            data: [8, 5, 3, 3, 7, 4, 3, 5],
                          },
                          {
                            name: 'Asset Decommissioning',
                            data: [4, 6, 5, 3, 3, 5, 5, 3],
                          },
                          {
                            name: 'Preventive Maintenance',
                            data: [3, 5, 5, 3, 4, 6, 5, 3],
                          },
                          {
                            name: 'Duplicate 1',
                            data: [8, 5, 3, 3, 4, 6, 5, 3],
                          },
                          {
                            name: 'Duplicate 2',
                            data: [7, 4, 3, 5, 3, 5, 5, 3],
                          },
                          {
                            name: 'Duplicate 3',
                            data: [3, 5, 5, 3, 8, 5, 3, 3],
                          },
                          {
                            name: 'Duplicate 4',
                            data: [7, 4, 3, 5, 4, 6, 5, 3],
                          },
                        ]}
                        Width={775}
                        Height={'auto'}
                        BarNumberColor={'white'}
                        YaxisMin={0}
                        YaxisMax={50}
                        // YaxisSteps={6}
                        ResponsiveSize={[
                          {
                            breakpoint: 1600,
                            options: {
                              chart: {
                                width: 600,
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
                                width: 540,
                              },
                              plotOptions: {
                                bar: {
                                  borderRadius: 4,
                                  columnWidth: 30,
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
                                width: 478,
                              },
                              plotOptions: {
                                bar: {
                                  borderRadius: 4,
                                  columnWidth: 30,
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
                                  columnWidth: 30,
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
          </Grid> */}
        </Grid>

        {/* <Grid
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
              title="Average First Response Time"
              showStatus={false}
              showContent={true}
              contentPaddingY={0}
              showHeaderContent={false}
              headerContent={
                <>
                  <Stack
                    direction="row"
                    gap={2}
                    alignItems="center"
                    justifyContent="center"
                    sx={{ height: '100%' }}
                  >
                    <FontAwesomeIcon
                      style={{ fontSize: '18px', marginBottom: '-4px' }}
                      icon={faBars}
                    />
                  </Stack>
                </>
              }
              content={
                <>
                  {loading ? (
                    <Skeleton
                      width={'100%'}
                      height={600}
                    />
                  ) : (
                    <Stack alignItems="center">
                      <BarCharts
                        Categories={[
                          'Site Access',
                          'Travel Expense',
                          'Asset Decommissioning',
                          'Preventive Maintenance',
                        ]}
                        BarColors={['#DC6E4B', '#41CB91', '#EBB426', '#4D84F0']}
                        StackedBars={false}
                        ShowBarNumber={true}
                        BarNumberPosition={'center'}
                        BarWidth={200}
                        BarRadius={4}
                        ShowLegend={false}
                        distributedValue={true}
                        BarData={[
                          {
                            name: '',
                            data: [11, 14, 7, 13],
                          },
                        ]}
                        Width={1600}
                        Height={450}
                        YaxisTitle={'Hours'}
                        BarNumberColor={'white'}
                        YaxisMax={18}
                        YaxisMin={0}
                        YaxisSteps={3}
                        ResponsiveSize={[
                          {
                            breakpoint: 1600,
                            options: {
                              chart: {
                                width: 1250,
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
                            breakpoint: 1450,
                            options: {
                              chart: {
                                width: 1070,
                              },
                              plotOptions: {
                                bar: {
                                  borderRadius: 4,
                                  columnWidth: 100,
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
        </Grid> */}
        {/* </Scrollbar> */}
      </Stack>
    </>
  );
};

export default Page;
