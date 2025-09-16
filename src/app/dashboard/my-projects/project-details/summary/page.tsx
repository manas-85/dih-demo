'use client';

import React, { ElementRef, useEffect, useState } from 'react';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import { useDialog } from 'src/hooks/use-dialog';
import { RouterLink } from 'src/components/router-link';
import { UiContextType } from 'src/contexts/ui';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { paths } from 'src/paths';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { PieChart } from '@mui/x-charts/PieChart';
import CircleIcon from '@mui/icons-material/Circle';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { Chart } from 'src/components/chart';
import { AnalyticsDonutChart } from 'src/sections/dashboard/analytics/analytics-donut-chart';
import { ProjectProgress } from 'src/app/dashboard/my-projects/charts/project-progress';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon-project';
import {
  Avatar,
  AvatarGroup,
  Tooltip,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  Link,
  Skeleton,
  Stack,
  SvgIcon,
  Typography,
  Divider,
  Checkbox,
  TextField,
  FormGroup,
  FormControlLabel,
  Autocomplete,
} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import { faCalendar, faMagnifyingGlass, faLocationDot } from '@fortawesome/pro-light-svg-icons';
// import { faLocationDot } from '@fortawesome/pro-regular-svg-icons';
import { TaskDetailsDrawer } from 'src/sections/dashboard/locations/task-details-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import {
  getColorByIndex,
  getLighterColorByIndex,
  AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  formatCustomCompleteDate,
  stringAvatar,
} from 'src/custom-components/reusable-functions/functions';
import { dataGridStylesSummaryView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { GridColDef } from '@mui/x-data-grid-pro';
import ProjectCompletion from '../../create-project/use-template/project-completion/project-completion';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { DashboardHorizantalBarChart } from 'src/sections/dashboard/dashboard-charts/horizantal-bar-chart';
import { DashboardDonutChart } from 'src/sections/dashboard/dashboard-charts/donut-chart';
import { ProjectForcastChart } from 'src/sections/dashboard/dashboard-charts/project-forcast-chart';
import BarCharts from 'src/custom-components/apex-charts/bar-chart';
import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import { CustomChartCard } from 'src/custom-components/custom-card/charts-cards-component/custom-chart-card';

interface TaskTabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

interface TodoTabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TaskTabPanel(props: TaskTabPanelProps) {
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
        <Box sx={{ py: 1 }}>
          <div>{children}</div>
        </Box>
      )}
    </div>
  );
}

function TaskTabProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

function TodoTabPanel(props: TodoTabPanelProps) {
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
        <Box sx={{ py: 1 }}>
          <div>{children}</div>
        </Box>
      )}
    </div>
  );
}

function TodoTabProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

const Page = () => {
  const [pendingApproval, setPendingApproval] = React.useState([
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

  const DueThisWeek = [
    {
      id: 1,
      Task: 'RAD Center Information',
      LocationID: 'ALU159',
      Assignee: [
        {
          name: 'Matt David',
        },
      ],
      Date: new Date('4/4/2024'),
    },
    {
      id: 2,
      Task: 'RFDS',
      LocationID: 'ALU159',
      Assignee: [
        {
          name: 'Sarah Paul',
        },
        {
          name: 'Matt David',
        },
      ],
      Date: new Date('5/2/2024'),
    },
    {
      id: 3,
      Task: 'Power Closeout',
      LocationID: 'ALU169',
      Assignee: [
        {
          name: 'Tim Matthews',
        },
        {
          name: 'Ross Doug',
        },
        {
          name: 'Laura Scott',
        },
      ],
      Date: new Date('5/2/2024'),
    },
  ];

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

  const ThisWeek = [
    {
      id: 1,
      Task: 'RAD Center Information',
      LocationID: 'ALU159',
      Assignee: [
        {
          name: 'Matt David',
        },
      ],
      Date: new Date('4/4/2024'),
    },
    {
      id: 2,
      Task: 'RFDS',
      LocationID: 'ALU159',
      Assignee: [
        {
          name: 'Sarah Paul',
        },
        {
          name: 'Matt David',
        },
      ],
      Date: new Date('5/2/2024'),
    },
    {
      id: 3,
      Task: 'Power Closeout',
      LocationID: 'ALU169',
      Assignee: [
        {
          name: 'Tim Matthews',
        },
        {
          name: 'Ross Doug',
        },
        {
          name: 'Laura Scott',
        },
      ],
      Date: new Date('5/2/2024'),
    },
    {
      id: 4,
      Task: 'Power Design',
      LocationID: 'EDM188',
      Assignee: [
        {
          name: 'Sarah Paul',
        },
        {
          name: 'Matt David',
        },
      ],
      Date: new Date('5/2/2024'),
    },
    {
      id: 5,
      Task: 'Power Walk',
      LocationID: 'ALU169',
      Assignee: [
        {
          name: 'Tim Matthews',
        },
        {
          name: 'Ross Doug',
        },
        {
          name: 'Laura Scott',
        },
      ],
      Date: new Date('5/2/2024'),
    },
    {
      id: 6,
      Task: 'Power Installation',
      LocationID: 'ALU159',
      Assignee: [
        {
          name: 'Sarah Paul',
        },
        {
          name: 'Matt David',
        },
      ],
      Date: new Date('5/2/2024'),
    },
    {
      id: 7,
      Task: 'Power Design',
      LocationID: 'ALU169',
      Assignee: [
        {
          name: 'Tim Matthews',
        },
        {
          name: 'Ross Doug',
        },
        {
          name: 'Laura Scott',
        },
      ],
      Date: new Date('5/2/2024'),
    },
  ];

  const Reminder = [
    {
      id: 1,
      title: 'Check server uptime and performance metrics',
      dueDate: 'Tomorrow',
      pastHrs: '',
    },
    {
      id: 2,
      title: 'Review customer feedback and support tickets',
      dueDate: 'Tomorrow',
      pastHrs: '',
    },
    {
      id: 3,
      title: 'Test new feature releases',
      dueDate: 'Friday',
      pastHrs: '',
    },
    {
      id: 4,
      title: 'Conduct usability testing to identify areas for user experience enhancements',
      dueDate: 'Feb 5',
      pastHrs: '',
    },
    {
      id: 5,
      title: 'Collaborate with the development team to prioritize and address bugs',
      dueDate: 'Jan 12',
      pastHrs: '3d',
    },
    {
      id: 6,
      title: 'Draft an agenda for the next departmental meeting',
      dueDate: 'Jan 7',
      pastHrs: '5d',
    },
  ];

  const ProjectInformation = [
    {
      id: 0,
      title: 'Project Name',
      credential: '5G RAN Deployment',
    },
    {
      id: 1,
      title: 'Type',
      credential: 'Deployment',
    },
    {
      id: 2,
      title: 'Project Plan',
      credential: '5G Deployment',
    },
    {
      id: 3,
      title: 'Project Owner',
      credential: 'Olivia Diley',
    },
    {
      id: 4,
      title: 'Start Date',
      credential: 'February 1, 2024',
    },
    {
      id: 5,
      title: 'End Date',
      credential: 'December 6, 2024',
    },
    {
      id: 6,
      title: 'Technology',
      credential: '5G',
    },
    {
      id: 7,
      title: 'Status',
      credential: 'In Progress',
    },
    {
      id: 8,
      title: 'Description',
      credential:
        'Seamlessly deploy 5G Radio Access Network infrastructure with comprehensive project management solution',
    },
  ];

  const theme = useTheme();
  const isFeatureEnabled: boolean = localStorage.getItem('openDrawer') === 'true';
  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1367));
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const macSizeDown = useMediaQuery(theme.breakpoints.down(1601));
  const mobileSize = useMediaQuery(theme.breakpoints.down(431));
  const chartResponsive = useMediaQuery(theme.breakpoints.down(1740));
  const loading = useLoadingDelay(1000);
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const TaskDetailsDialog = useDialog();
  const { showSnackbar } = useUI();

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

  const [taskValue, settaskValue] = React.useState(0);
  const [todoValue, settodoValue] = React.useState(0);

  const [anchorTaskMenu, setAnchorTaskMenu] = React.useState<null | HTMLElement>(null);
  const openTaskMenu = Boolean(anchorTaskMenu);

  const [anchorActionMenu, setAnchorActionMenu] = React.useState<null | HTMLElement>(null);
  const openActionMenu = Boolean(anchorActionMenu);

  const [isSwitch, setSwitch] = useState<boolean>(localStorage.getItem('Switch') === 'true');
  const [isSummary, setSummary] = useState<boolean>(isSwitch ? true : false);
  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)';

  const [rowSelectionModelUpcomingList, setRowSelectionModelUpcomingList] =
    React.useState<boolean>(false);

  const [rowSelectionModelOverdueList, setRowSelectionModelOverdueList] =
    React.useState<boolean>(false);

  const [rowSelectionModelCompletedList, setRowSelectionModelCompletedList] =
    React.useState<boolean>(false);

  const [rowSelectionModelTodo, setRowSelectionModelTodo] = React.useState<boolean>(false);

  const [rowSelectionModelReminder, setRowSelectionModelReminder] = React.useState<boolean>(false);

  const [anchorEditBtn, setAnchorEditBtn] = React.useState<null | HTMLElement>(null);
  const openEditMenu = Boolean(anchorEditBtn);
  const handleEditClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEditBtn(event.currentTarget);
  };

  const TodoTabChange = (event: React.SyntheticEvent, todoValue: number) => {
    settodoValue(todoValue);
  };

  const handleTaskBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorTaskMenu(event.currentTarget);
  };

  const TaskTabChange = (event: React.SyntheticEvent, tabValue: number) => {
    settaskValue(tabValue);
  };

  const handleActionBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorActionMenu(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorTaskMenu(null);
    setAnchorActionMenu(null);
    setAnchorEditBtn(null);
  };

  const [taskTitle, settaskTitle] = React.useState<boolean>(false);

  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);

  //Recently Checkbox

  const [selected, setSelected] = React.useState<readonly number[]>([]);

  const isSelected = (id: number) => selected.indexOf(id) !== -1;

  const handleSelectAllClick = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const newSelected = pendingApproval.map((n) => n.id);
      setSelected(newSelected);
      return;
    }
    setSelected([]);
  };

  const handleClick = (event: React.MouseEvent<unknown>, id: number) => {
    const selectedIndex = selected.indexOf(id);
    let newSelected: readonly number[] = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1)
      );
    }
    setSelected(newSelected);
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
              <Link onClick={TaskDetailsDialog.handleOpen}>{params.value}</Link>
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
    {
      field: 'DateComplete',
      type: 'string',
      headerName: 'Complete (F)',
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

  const columnsDueThisWeek: GridColDef[] = [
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
              <Link onClick={TaskDetailsDialog.handleOpen}>{params.value}</Link>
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
      headerName: 'Start Date',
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
                START DATE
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
              <Link onClick={TaskDetailsDialog.handleOpen}>{params.value}</Link>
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

  const columnsThisWeek: GridColDef[] = [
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
              <Link onClick={TaskDetailsDialog.handleOpen}>{params.value}</Link>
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
      headerName: 'Due Date',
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
                DUE DATE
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

  //Todo Checkbox

  const [selectedToDo, setSelectedToDo] = React.useState<readonly number[]>([]);

  const isSelectedToDo = (id: number) => selectedToDo.indexOf(id) !== -1;

  const handleTodoSelectAllClick = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const newSelected = ThisWeek.map((n) => n.id);
      setSelectedToDo(newSelected);
      return;
    }
    setSelectedToDo([]);
  };

  const handleTodoClick = (event: React.MouseEvent<unknown>, id: number) => {
    const selectedIndex = selectedToDo.indexOf(id);
    let newSelected: readonly number[] = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selectedToDo, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selectedToDo.slice(1));
    } else if (selectedIndex === selectedToDo.length - 1) {
      newSelected = newSelected.concat(selectedToDo.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selectedToDo.slice(0, selectedIndex),
        selectedToDo.slice(selectedIndex + 1)
      );
    }
    setSelectedToDo(newSelected);
  };

  const [openWidgetDrawer, setOpenWidgetDrawer] = React.useState(false);

  const widgetDrawerOpen = () => {
    setOpenWidgetDrawer(true);
  };
  const widgetDrawerClose = () => {
    setOpenWidgetDrawer(false);
  };

  const users = [
    { id: 1, name: 'David Taylor', avatar: 'https://example.com/avatar1.jpg' },
    { id: 2, name: 'John Clark', avatar: 'https://example.com/avatar2.jpg' },
    { id: 3, name: 'Alice Johnson', avatar: 'https://example.com/avatar3.jpg' },
    // Add more users as needed
  ];

  const [assigneeCount, setAssigneeCount] = React.useState<any | null>([users[0]]);

  const renderOption = ({ key, ...props }: any, option: any) => (
    <li
      key={key}
      {...props}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
      >
        <Avatar
          sx={{
            width: 24,
            height: 24,
            backgroundColor:
              avatarBackgroundColors.find((color) => color.id === option.id)?.color || '#FFFFFF',
          }}
        >
          {generateAvatarInitials(option.name)}
        </Avatar>
        <Typography>{option.name}</Typography>
      </Stack>
    </li>
  );

  // Function to generate avatar initials
  const generateAvatarInitials = (name: any) => {
    const nameParts = name.split(' ');
    return nameParts
      .map((part: any) => {
        if (part.trim()) {
          return part[0].toUpperCase();
        }
        return '';
      })
      .join('');
  };

  useEffect(() => {
    const initialColors = pendingApproval.map((task, index) => ({
      id: task.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
    const handleStorageChange = () => {
      const newSwitchState = localStorage.getItem('Switch') === 'true';
      setSwitch(newSwitchState);
    };
    window.addEventListener('storage', handleStorageChange);
    // return () => window.removeEventListener('storage', handleStorageChange);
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
                <FavIcon snackBarText="Project" />
              </Stack>
            </>
          }
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent, setSwitch, isSwitch, pendingApproval]);

  return (
    <>
      <Stack pb={2}>
        <Grid
          container
          columnSpacing={2}
          rowSpacing={0}
          sx={{
            flexWrap: 'nowrap',
          }}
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
              showTitle={true}
              title="Project Progress"
              showAmount={false}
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
            xs={12}
            md={6}
            lg={3}
            xl={3}
            sx={{ mb: 0, flex: '0 0 auto' }}
          >
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIcon={faCalendar}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              showTitleAndValue={true}
              showCardContent={false}
              title="PROJECTED COMPLETION"
              showAmount={true}
              amount="Dec 31, 2024"
            />
          </Grid>
          <Grid
            xs={12}
            md={6}
            lg={3}
            xl={3}
            sx={{ mb: 0, flex: '0 0 auto' }}
          >
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIcon={faLocationDot}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              showTitleAndValue={true}
              showCardContent={false}
              title="Total Locations"
              showAmount={true}
              amount="15"
            />
          </Grid>
        </Grid>
      </Stack>

      <Grid
        container
        spacing={2}
      >
        <Grid
          xs={12}
          md={12}
          lg={12}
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
                              width: isFeatureEnabled ? 620 : 690,
                              height:470,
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
                              height:440,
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

      {!mobileSize && (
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
              title="Tasks – Forecast vs. Actual Duration"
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
                      {/* <ProjectForcastChart /> */}
                      <BarCharts
                        Categories={[
                          'RAD Center Information',
                          'RFDS',
                          'Colo App Submission',
                          'Colo App Acceptance',
                          'Mod Design',
                          'Stampted/Final CD',
                          'Power Design',
                          'Power Walk',
                          'Power Installation',
                          'Legal Review',
                        ]}
                        BarColors={['#53B1FD', '#FD853A']}
                        YaxisMin={0}
                        YaxisMax={12}
                        YaxisSteps={1}
                        ShowBarNumber={false}
                        YaxisTitle={'Week(s)'}
                        BarWidth={40}
                        BarRadius={4}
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
                                  columnWidth: 50,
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
                                width: isFeatureEnabled ? 1100 : 1300,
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
                                width: isFeatureEnabled ? 1000 : 1240,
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
                        BarData={[
                          {
                            name: 'Forecast Start Date',
                            data: [1, 2, 3, 4, 5, 6, 7, 7, 9, 10],
                          },
                          {
                            name: 'Actual Start Date',
                            data: [2, 3, 2, 5, 6, 8, 6, 8, 10, 11],
                          },
                        ]}
                        Width={
                          isFeatureEnabled
                            ? drawerOpenResponsiveFullWidth
                            : drawerCloseResponsiveFullWidth
                        }
                        Height={450}
                      />
                    </>
                  )}
                </>
              }
            />
          </Grid>
        </Grid>
      )}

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
          <Card
            sx={{
              height: 'auto',
              width: '100%',
              position: 'relative',
              borderBottomLeftRadius: 0,
              borderBottomRightRadius: 0,
            }}
          >
            <CardContent
              sx={{
                '&.MuiCardContent-root': {
                  padding: '0px',
                },
              }}
            >
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="flex-end"
                p={2}
              >
                <Button
                  variant="contained"
                  onClick={widgetDrawerOpen}
                >
                  Create Widget
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid> */}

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
                      getRowClassName={(params) => `super-app-theme--${params.row.status}`}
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
                      onRowSelectionModelChange={(newRowSelectionModel) => {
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
                      getRowClassName={(params) => `super-app-theme--${params.row.status}`}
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
                      onRowSelectionModelChange={(newRowSelectionModel) => {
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

      <CustomDrawer
        isOpen={openWidgetDrawer}
        onClose={widgetDrawerClose}
        title={'Project'}
        subTitle={'Create Widget'}
        drawerWidth={600}
        actionButton={
          <>
            <Button
              onClick={widgetDrawerClose}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                widgetDrawerClose();
                showSnackbar('success', 'Widget created Successfully');
              }}
              variant="contained"
            >
              Save
            </Button>
          </>
        }
        content={
          <Box
            component="form"
            sx={{ flexGrow: 1, height: 'auto' }}
          >
            <Typography
              variant="subtitle1"
              mb={1}
            >
              Widget Name
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              mb={1.5}
            >
              Type a name to create a new widget
            </Typography>
            <TextField
              fullWidth
              label="Widget Name"
              name="wname"
              required
              sx={{
                mb: 3,
              }}
            />
            <Typography
              variant="subtitle1"
              mb={1}
            >
              Select Task Status
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              mb={1.5}
            >
              Lorem ipsum dolor sit amet, consectetur adipiscing elit
            </Typography>
            <FormGroup sx={{ flexDirection: 'row', justifyContent: 'space-between', mb: 2 }}>
              <FormControlLabel
                control={<Checkbox />}
                label="Overdue"
              />
              <FormControlLabel
                control={<Checkbox defaultChecked />}
                label="Upcoming"
              />
              <FormControlLabel
                control={<Checkbox defaultChecked />}
                label="Planned for today"
              />
            </FormGroup>
            <Typography
              variant="subtitle1"
              mb={1}
            >
              Select Priority
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              mb={1.5}
            >
              Lorem ipsum dolor sit amet, consectetur adipiscing elit
            </Typography>
            <FormGroup sx={{ flexDirection: 'row', justifyContent: 'space-between', mb: 2 }}>
              <FormControlLabel
                control={<Checkbox />}
                label="High"
              />
              <FormControlLabel
                control={<Checkbox defaultChecked />}
                label="Medium"
              />
              <FormControlLabel
                control={<Checkbox />}
                label="Low"
              />
              <FormControlLabel
                control={<Checkbox />}
                label="None"
              />
            </FormGroup>
            <Typography
              variant="subtitle1"
              mb={1}
            >
              Select Assignee
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              mb={1.5}
            >
              Lorem ipsum dolor sit amet, consectetur adipiscing elit
            </Typography>
            <Typography variant="caption">
              <Autocomplete
                className="selectAssigneeAutocomplete"
                multiple
                /* popupIcon={
                  <FontAwesomeIcon
                    icon={faMagnifyingGlass}
                    size={'10px'}
                  />
                } */
                options={users}
                sx={{ width: '100%' }}
                getOptionLabel={(user) => user.name}
                value={assigneeCount}
                onChange={(event: any, newValue: any | null) => {
                  setAssigneeCount(newValue);
                }}
                //defaultValue={[users[1], users[2]]}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                renderOption={renderOption}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    placeholder={assigneeCount.length === 0 ? 'Select Assignee' : ''}
                  />
                )}
                renderTags={(value, getTagProps) => (
                  <div
                    style={{ display: 'flex', alignItems: 'center' }}
                    className="avatarContainer"
                  >
                    {assigneeCount.length > 1 ? (
                      <AvatarGroup max={3}>
                        {value.map((user, index) => (
                          <Tooltip
                            title={user.name}
                            key={index}
                          >
                            <Avatar
                              key={index}
                              sx={{
                                width: 24,
                                height: 24,
                                marginRight: '0 !important',
                                backgroundColor:
                                  avatarBackgroundColors.find((color) => color.id === user.id)
                                    ?.color || '#FFFFFF',
                              }}
                            >
                              {generateAvatarInitials(user.name)}
                            </Avatar>
                          </Tooltip>
                        ))}
                      </AvatarGroup>
                    ) : (
                      value.map((user, index) => (
                        <>
                          <Avatar
                            key={index}
                            sx={{
                              width: 24,
                              height: 24,
                              backgroundColor:
                                avatarBackgroundColors.find((color) => color.id === user.id)
                                  ?.color || '#FFFFFF',
                            }}
                          >
                            {generateAvatarInitials(user.name)}
                          </Avatar>
                          {user.name}
                        </>
                      ))
                    )}
                  </div>
                )}
              />
            </Typography>
          </Box>
        }
      />

      <TaskDetailsDrawer
        onClose={TaskDetailsDialog.handleClose}
        open={TaskDetailsDialog.open}
      />
    </>
  );
};

export default Page;
