import {
  Typography,
  Stack,
  CardContent,
  Card,
  Divider,
  Skeleton,
  AvatarGroup,
  Avatar,
  Tooltip,
  Box,
  Link,
} from '@mui/material';
import { CustomChartCard } from 'src/custom-components/custom-card/charts-cards-component/custom-chart-card';
import Grid from '@mui/material/Unstable_Grid2';
import { dataGridStylesSummaryView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  formatCustomCompleteDate,
  stringAvatar,
} from 'src/custom-components/reusable-functions/functions';
import {
  getColorByIndex,
  getLighterColorByIndex,
  AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import { GridColDef } from '@mui/x-data-grid-pro';
import React, { useEffect, useState } from 'react';
import BarCharts from 'src/custom-components/apex-charts/bar-chart';
import { DashboardDonutChart } from 'src/sections/dashboard/dashboard-charts/donut-chart';
import { useLoadingDelay, useDateTimeFormats } from '@/custom-hooks';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { AiProfitabilityChart } from 'src/sections/dashboard/dashboard-charts/ai-profitability-chart';

const Overdue = [
  {
    id: 1,
    Task: 'RAD Center Information',
    LocationID: 'GA104D',
    Assignee: [
      {
        name: 'Grace Russell',
      },
    ],
    Date: new Date('5/22/2024'),
  },
  {
    id: 2,
    Task: 'RFDS',
    LocationID: 'GA104D',
    Assignee: [
      {
        name: 'James Brooks',
      },
    ],
    Date: new Date('5/27/2024'),
  },
  {
    id: 3,
    Task: 'Colo App Submission',
    LocationID: 'MI101H',
    Assignee: [
      {
        name: 'Chloe Murphy',
      },
    ],
    Date: new Date('5/29/2024'),
  },
  {
    id: 4,
    Task: 'Structural Analysis',
    LocationID: 'GA104D',
    Assignee: [
      {
        name: 'Alice Spencer',
      },
    ],
    Date: new Date('5/2/2024'),
  },
  {
    id: 5,
    Task: 'Power Design',
    LocationID: 'SC100B',
    Assignee: [
      {
        name: 'Alice Spencer',
      },
    ],
    Date: new Date('6/5/2024'),
  },
  {
    id: 6,
    Task: 'Power Walk',
    LocationID: 'GA104D',
    Assignee: [
      {
        name: 'Mark Cooper',
      },
    ],
    Date: new Date('6/5/2024'),
  },
];

const AICharts = () => {
  const isFeatureEnabled: boolean = localStorage.getItem('openDrawer') === 'true';
  const loading = useLoadingDelay(1000);
  const theme = useTheme();
  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1367));
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const macSizeDown = useMediaQuery(theme.breakpoints.down(1601));
  const mobileSize = useMediaQuery(theme.breakpoints.down(431));
  const chartResponsive = useMediaQuery(theme.breakpoints.down(1740));
  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);
  const [rowSelectionModelUpcomingList, setRowSelectionModelUpcomingList] =
    React.useState<boolean>(false);

  const [rowSelectionModelOverdueList, setRowSelectionModelOverdueList] =
    React.useState<boolean>(false);

  const [rowSelectionModelCompletedList, setRowSelectionModelCompletedList] =
    React.useState<boolean>(false);

  const [rowSelectionModelTodo, setRowSelectionModelTodo] = React.useState<boolean>(false);

  const [rowSelectionModelReminder, setRowSelectionModelReminder] = React.useState<boolean>(false);
  const { dateFormat: storedDateFormat } = useDateTimeFormats();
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

  const columnsPendingApprovals: GridColDef[] = [
    {
      field: 'Task',
      headerName: 'Task',
      minWidth: 150,
      flex: 0.3,
      resizable: false,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={160}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                TASK
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={160}
            />
          ) : (
            <Box
              sx={{
                '& a': {
                  color: 'text.primary',
                  textDecoration: 'none',
                  fontWeight: '500',
                  '&:hover': {
                    textDecoration: 'underline',
                    cursor: 'pointer',
                  },
                },
              }}
            >
              <Link>{params.value}</Link>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'LocationID',
      headerName: 'Location ID',
      minWidth: 150,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={160}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                LOCATION ID
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={160}
            />
          ) : (
            params.value
          )}
        </>
      ),
    },
    {
      field: 'Assignee',
      headerName: 'Assignee(s)',
      minWidth: 180,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                {'ASSIGNEE(S)'}
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={150}
            />
          ) : (
            <>
              {params.value.length > 1 ? (
                <AvatarGroup
                  max={4}
                  sx={{
                    '& .MuiAvatarGroup-avatar': {
                      height: 25,
                      width: 25,
                    },
                  }}
                >
                  {params.value.map((user: any, index: number) => {
                    return (
                      <>
                        <Tooltip title={user.name}>
                          <Avatar
                            sx={{
                              width: '25px',
                              height: '25px',
                              fontSize: '12px',
                              backgroundColor:
                                avatarBackgroundColors.find((color) => color.id === index + 1)
                                  ?.color || '#FFFFFF',
                            }}
                            {...stringAvatar(user.name)}
                          />
                        </Tooltip>
                      </>
                    );
                  })}
                </AvatarGroup>
              ) : (
                params.value.map((user: any, index: number) => {
                  return (
                    <>
                      <Box>
                        <Stack
                          direction="row"
                          gap={1}
                          alignItems="center"
                        >
                          <Avatar
                            sx={{
                              width: '25px',
                              height: '25px',
                              fontSize: '12px',
                              backgroundColor:
                                avatarBackgroundColors.find((color) => color.id === params.row.id)
                                  ?.color || '#FFFFFF',
                            }}
                            {...stringAvatar(user.name)}
                          />
                          {user.name}
                        </Stack>
                      </Box>
                    </>
                  );
                })
              )}
            </>
          )}
        </>
      ),
    },
    {
      field: 'Date',
      type: 'string',
      headerName: 'Start(F)',
      minWidth: 120,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={120}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Start(F)
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={120}
            />
          ) : (
            <Box>
              <Stack
                direction="row"
                // justifyContent="center"
                // alignItems="center"
                gap={0.5}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'DateComplete',
      type: 'string',
      headerName: 'Complete (F)',
      minWidth: 150,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={120}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Complete (F)
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={120}
            />
          ) : (
            <Box>
              <Stack
                direction="row"
                // justifyContent="center"
                // alignItems="center"
                gap={0.5}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
  ];

  const columnsOverdue: GridColDef[] = [
    {
      field: 'Task',
      headerName: 'Task',
      minWidth: 150,
      flex: 0.3,
      resizable: false,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={160}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                TASK
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={160}
            />
          ) : (
            <Box
              sx={{
                '& a': {
                  color: 'text.primary',
                  textDecoration: 'none',
                  fontWeight: '500',
                  '&:hover': {
                    textDecoration: 'underline',
                    cursor: 'pointer',
                  },
                },
              }}
            >
              <Link>{params.value}</Link>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'LocationID',
      headerName: 'Location ID',
      minWidth: 150,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={160}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                LOCATION ID
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={160}
            />
          ) : (
            params.value
          )}
        </>
      ),
    },
    {
      field: 'Assignee',
      headerName: 'Assignee(s)',
      minWidth: 150,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                {'ASSIGNEE(S)'}
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={150}
            />
          ) : (
            <>
              {params.value.length > 1 ? (
                <AvatarGroup
                  max={4}
                  sx={{
                    '& .MuiAvatarGroup-avatar': {
                      height: 25,
                      width: 25,
                    },
                  }}
                >
                  {params.value.map((user: any, index: number) => {
                    return (
                      <>
                        <Tooltip title={user.name}>
                          <Avatar
                            sx={{
                              width: '25px',
                              height: '25px',
                              fontSize: '12px',
                              backgroundColor:
                                avatarBackgroundColors.find((color) => color.id === index + 1)
                                  ?.color || '#FFFFFF',
                            }}
                            {...stringAvatar(user.name)}
                          />
                        </Tooltip>
                      </>
                    );
                  })}
                </AvatarGroup>
              ) : (
                params.value.map((user: any, index: number) => {
                  return (
                    <>
                      <Box>
                        <Stack
                          direction="row"
                          gap={1}
                          alignItems="center"
                        >
                          <Avatar
                            sx={{
                              width: '25px',
                              height: '25px',
                              fontSize: '12px',
                              backgroundColor:
                                avatarBackgroundColors.find((color) => color.id === params.row.id)
                                  ?.color || '#FFFFFF',
                            }}
                            {...stringAvatar(user.name)}
                          />
                          {user.name}
                        </Stack>
                      </Box>
                    </>
                  );
                })
              )}
            </>
          )}
        </>
      ),
    },
    {
      field: 'Date',
      type: 'string',
      headerName: 'Start(F)',
      minWidth: 150,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={120}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Start(F)
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={120}
            />
          ) : (
            <Box>
              <Stack
                direction="row"
                // justifyContent="center"
                // alignItems="center"
                gap={0.5}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
  ];

  const [pendingApproval, setPendingApproval] = useState([
    {
      id: 1,
      Task: 'RAD Center Information',
      LocationID: 'GA104D',
      Assignee: [
        {
          name: 'Grace Russell',
        },
        {
          name: 'Eva Wilson',
        },
      ],
      Date: new Date('5/22/2024'),
      DateComplete: new Date('5/31/2024'),
    },
    {
      id: 2,
      Task: 'RFDS',
      LocationID: 'MI101H',
      Assignee: [
        {
          name: 'James Brooks',
        },
        {
          name: 'Shane Butler',
        },
      ],
      Date: new Date('6/7/2024'),
      DateComplete: new Date('6/14/2024'),
    },
    {
      id: 3,
      Task: 'Colo App Submission',
      LocationID: 'GA103D',
      Assignee: [
        {
          name: 'Chloe Murphy',
        },
        {
          name: 'Alice Spencer',
        },
      ],
      Date: new Date('6/27/2024'),
      DateComplete: new Date('6/28/2024'),
    },
    {
      id: 4,
      Task: 'Structural Analysis',
      LocationID: 'SC100B',
      Assignee: [
        {
          name: 'Alice Spencer',
        },
      ],
      Date: new Date('7/15/2024'),
      DateComplete: new Date('7/15/2024'),
    },
    {
      id: 5,
      Task: 'Power Design',
      LocationID: 'NJ01C',
      Assignee: [
        {
          name: 'Alice Spencer',
        },
      ],
      Date: new Date('8/4/2024'),
      DateComplete: new Date('8/4/2024'),
    },
    {
      id: 6,
      Task: 'Power Walk',
      LocationID: 'GA104D',
      Assignee: [
        {
          name: 'Nora Kennedy',
        },
        {
          name: 'Mark Cooper',
        },
      ],
      Date: new Date('8/21/2024'),
      DateComplete: new Date('8/21/2024'),
    },
  ]);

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
    const initialColors = pendingApproval.map((task, index) => ({
      id: task.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
  }, [pendingApproval]);
  return (
    <>
      <Stack
        gap={2}
        direction={'row'}
        mb={1}
      >
        <Card sx={{ width: '100%' }}>
          <CardContent sx={{ p: '18px 24px !important' }}>
            <Typography
              variant="body1"
              sx={{ fontSize: '12px', textTransform: 'uppercase', fontWeight: '600' }}
              color={'text.secondary'}
            >
              Total Assets
            </Typography>
            <Typography
              variant="h6"
              sx={{ fontSize: '24px', fontWeight: '600', my: 0.5 }}
            >
              18,416
            </Typography>
            <Divider color={'grey.300'} />
            <Typography
              variant="body2"
              sx={{ fontSize: '12px', mt: 1 }}
            >
              Total number of assets in the company’s inventory
            </Typography>
          </CardContent>
        </Card>
        <Card sx={{ width: '100%' }}>
          <CardContent sx={{ p: '18px 24px !important' }}>
            <Typography
              variant="body1"
              sx={{ fontSize: '12px', textTransform: 'uppercase', fontWeight: '600' }}
              color={'text.secondary'}
            >
              Average Asset Age
            </Typography>
            <Typography
              variant="h6"
              sx={{ fontSize: '24px', fontWeight: '600', my: 0.5 }}
            >
              3.3 years
            </Typography>
            <Divider color={'grey.300'} />
            <Typography
              variant="body2"
              sx={{ fontSize: '12px', mt: 1 }}
            >
              Mean age of assets across the inventory
            </Typography>
          </CardContent>
        </Card>
        <Card sx={{ width: '100%' }}>
          <CardContent sx={{ p: '18px 24px !important' }}>
            <Typography
              variant="body1"
              sx={{ fontSize: '12px', textTransform: 'uppercase', fontWeight: '600' }}
              color={'text.secondary'}
            >
              Serialized Assets
            </Typography>
            <Typography
              variant="h6"
              sx={{ fontSize: '24px', fontWeight: '600', my: 0.5 }}
            >
              429
            </Typography>
            <Divider color={'grey.300'} />
            <Typography
              variant="body2"
              sx={{ fontSize: '12px', mt: 1 }}
            >
              Number of serialized assets currently tracked
            </Typography>
          </CardContent>
        </Card>
      </Stack>
      <Grid
        container
        spacing={2}
      >
        <Grid
          xs={12}
          md={6}
          lg={6}
          pt={2}
        >
          <CustomChartCard
            title="Milestones Progress"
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
                  <>
                    <BarCharts
                      Categories={[
                        'Site & Structural',
                        'Power',
                        'Regulatory',
                        'Leasing',
                        'Zoning & Permits',
                        'Equipment',
                        'NTP',
                        'Construction',
                      ]}
                      BarColors={['#6366F1']}
                      BarHeight={16}
                      ShowBarNumber={true}
                      BarWidth={20}
                      BarRadius={8}
                      BarData={[{ name: '', data: [100, 90, 78, 64, 46, 37, 29, 18] }]}
                      Width={
                        isFeatureEnabled
                          ? drawerOpenResponsiveHalfWidth
                          : drawerCloseResponsiveHalfWidth
                      }
                      Height={'auto'}
                      BarNumberOffsetX={30}
                      XaxisTitle={'Percentage'}
                      YaxisTitle={'Milestone'}
                      HorizantalBars={true}
                      ShowGrid={false}
                      XaxisMin={0}
                      XaxisMax={110}
                      ResponsiveSize={[
                        {
                          breakpoint: 1930,
                          options: {
                            chart: {
                              width: isFeatureEnabled ? 580 : 700,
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
                              width: isFeatureEnabled ? 450 : 520,
                              height: 470,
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
                              width: isFeatureEnabled ? 540 : 620,
                              height: 440,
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
                    />
                  </>
                )}
              </>
            }
          />
        </Grid>
        <Grid
          xs={12}
          md={6}
          lg={6}
          pt={2}
        >
          <CustomChartCard
            title="Tasks Progress"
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
                  <DashboardDonutChart />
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
                    <AiProfitabilityChart />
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
                      Height={'540px'}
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
                              width: isFeatureEnabled ? 650 : 700,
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
                              width: isFeatureEnabled ? 520 : 570,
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
          md={6}
          lg={6}
          pt={2}
        >
          <Card
            sx={{
              height: 'auto',
              width: '100%',
              position: 'relative',
              /* borderTopLeftRadius: 0,
              borderTopRightRadius: 0, */
            }}
          >
            <CardContent
              sx={{
                '&.MuiCardContent-root': {
                  padding: '0px',
                },
              }}
            >
              <Grid container>
                <Grid
                  xl={12}
                  lg={12}
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    p={3}
                  >
                    <Typography variant="h6">
                      {loading ? (
                        <Skeleton
                          width={100}
                          height={30}
                        />
                      ) : (
                        'Overdue Tasks'
                      )}
                    </Typography>
                  </Stack>

                  <div style={{ height: '400px' }}>
                    <StyledDataGrid
                      rows={pendingApproval}
                      columns={columnsPendingApprovals}
                      sx={dataGridStylesSummaryView}
                      density="standard"
                      pagination={false}
                      disableVirtualization
                      getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
                      checkboxSelection
                      hideFooterRowCount
                      hideFooter
                      hideFooterSelectedRowCount
                      disableRowSelectionOnClick
                      disableAggregation
                      disableRowGrouping
                      disableColumnMenu
                      slots={{
                        noRowsOverlay: CustomNoRowsOverlay,
                        noResultsOverlay: CustomNoResultOverlay,
                      }}
                      slotProps={{
                        columnsPanel: {
                          sx: {
                            [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                              {
                                display: 'none',
                              },
                          },
                        },
                      }}
                      onRowSelectionModelChange={(newRowSelectionModel: any) => {
                        {
                          newRowSelectionModel.length > 0
                            ? setRowSelectionModelUpcomingList(true)
                            : setRowSelectionModelUpcomingList(false);
                        }
                      }}
                    />
                  </div>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        <Grid
          xs={12}
          md={6}
          lg={6}
          pt={2}
        >
          <Card
            sx={{
              height: 'auto',
              width: '100%',
              position: 'relative',
              /* borderTopLeftRadius: 0,
              borderTopRightRadius: 0, */
            }}
          >
            <CardContent
              sx={{
                '&.MuiCardContent-root': {
                  padding: '0px',
                },
              }}
            >
              <Grid container>
                <Grid
                  xl={12}
                  lg={12}
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    p={3}
                  >
                    <Typography variant="h6">
                      {loading ? (
                        <Skeleton
                          width={100}
                          height={30}
                        />
                      ) : (
                        'Upcoming Tasks'
                      )}
                    </Typography>
                  </Stack>

                  <div style={{ height: '400px' }}>
                    <StyledDataGrid
                      rows={Overdue}
                      columns={columnsOverdue}
                      sx={dataGridStylesSummaryView}
                      density="standard"
                      pagination={false}
                      disableVirtualization
                      getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
                      checkboxSelection
                      hideFooterRowCount
                      hideFooter
                      hideFooterSelectedRowCount
                      disableRowSelectionOnClick
                      disableAggregation
                      disableRowGrouping
                      disableColumnMenu
                      slots={{
                        noRowsOverlay: CustomNoRowsOverlay,
                        noResultsOverlay: CustomNoResultOverlay,
                      }}
                      slotProps={{
                        columnsPanel: {
                          sx: {
                            [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                              {
                                display: 'none',
                              },
                          },
                        },
                      }}
                      onRowSelectionModelChange={(newRowSelectionModel: any) => {
                        {
                          newRowSelectionModel.length > 0
                            ? setRowSelectionModelTodo(true)
                            : setRowSelectionModelTodo(false);
                        }
                      }}
                    />
                  </div>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </>
  );
};

export default AICharts;
